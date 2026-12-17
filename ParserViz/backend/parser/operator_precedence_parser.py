from typing import Dict, List, Set, Any, Tuple, Optional
from parser.grammar_processor import Grammar, Production
from parser.parse_tree_builder import ParseTreeNode, reset_node_counter

class OperatorPrecedenceParser:
    def __init__(self, grammar: Grammar):
        self.grammar = grammar
        self.firstvt: Dict[str, Set[str]] = {}
        self.lastvt: Dict[str, Set[str]] = {}
        self.relations: Dict[Tuple[str, str], str] = {} # (t1, t2) -> '<' | '=' | '>'
        self.conflicts: List[Dict[str, Any]] = []
        self.is_valid_op_grammar = True
        self.op_grammar_issues: List[str] = []

        self.validate_operator_grammar()
        if self.is_valid_op_grammar:
            self.compute_firstvt()
            self.compute_lastvt()
            self.compute_precedence_relations()

    def validate_operator_grammar(self):
        self.op_grammar_issues = []
        # 1. No epsilon productions
        for prod in self.grammar.productions:
            if prod.is_epsilon:
                self.op_grammar_issues.append(f"Contains epsilon production: {prod}")

        # 2. No two adjacent non-terminals
        for prod in self.grammar.productions:
            for i in range(len(prod.rhs) - 1):
                s1 = prod.rhs[i]
                s2 = prod.rhs[i + 1]
                if s1 in self.grammar.non_terminals and s2 in self.grammar.non_terminals:
                    self.op_grammar_issues.append(f"Adjacent non-terminals in rule {prod}: '{s1}' next to '{s2}'")

        if self.op_grammar_issues:
            self.is_valid_op_grammar = False

    def compute_firstvt(self):
        self.firstvt = {nt: set() for nt in self.grammar.non_terminals}

        # Base insertions
        for prod in self.grammar.productions:
            lhs = prod.lhs
            rhs = prod.rhs
            if not rhs:
                continue

            # If A -> a ...
            if rhs[0] in self.grammar.terminals:
                self.firstvt[lhs].add(rhs[0])
            # If A -> B a ...
            elif len(rhs) > 1 and rhs[0] in self.grammar.non_terminals and rhs[1] in self.grammar.terminals:
                self.firstvt[lhs].add(rhs[1])

        # Inductive step: If A -> B ..., FIRSTVT(B) <= FIRSTVT(A)
        changed = True
        while changed:
            changed = False
            for prod in self.grammar.productions:
                lhs = prod.lhs
                rhs = prod.rhs
                if rhs and rhs[0] in self.grammar.non_terminals:
                    B = rhs[0]
                    before_size = len(self.firstvt[lhs])
                    self.firstvt[lhs].update(self.firstvt[B])
                    if len(self.firstvt[lhs]) > before_size:
                        changed = True

    def compute_lastvt(self):
        self.lastvt = {nt: set() for nt in self.grammar.non_terminals}

        # Base insertions
        for prod in self.grammar.productions:
            lhs = prod.lhs
            rhs = prod.rhs
            if not rhs:
                continue

            # If A -> ... a
            if rhs[-1] in self.grammar.terminals:
                self.lastvt[lhs].add(rhs[-1])
            # If A -> ... a B
            elif len(rhs) > 1 and rhs[-1] in self.grammar.non_terminals and rhs[-2] in self.grammar.terminals:
                self.lastvt[lhs].add(rhs[-2])

        # Inductive step: If A -> ... B, LASTVT(B) <= LASTVT(A)
        changed = True
        while changed:
            changed = False
            for prod in self.grammar.productions:
                lhs = prod.lhs
                rhs = prod.rhs
                if rhs and rhs[-1] in self.grammar.non_terminals:
                    B = rhs[-1]
                    before_size = len(self.lastvt[lhs])
                    self.lastvt[lhs].update(self.lastvt[B])
                    if len(self.lastvt[lhs]) > before_size:
                        changed = True

    def add_relation(self, t1: str, t2: str, rel: str):
        key = (t1, t2)
        if key in self.relations and self.relations[key] != rel:
            self.conflicts.append({
                'terminal_1': t1,
                'terminal_2': t2,
                'existing_relation': self.relations[key],
                'new_relation': rel
            })
        self.relations[key] = rel

    def compute_precedence_relations(self):
        self.relations = {}
        self.conflicts = []

        for prod in self.grammar.productions:
            rhs = prod.rhs
            m = len(rhs)

            for i in range(m - 1):
                # 1. Equal precedence '=': A -> ... a b ...
                if rhs[i] in self.grammar.terminals and rhs[i + 1] in self.grammar.terminals:
                    self.add_relation(rhs[i], rhs[i + 1], '=')

                # Equal precedence '=': A -> ... a B b ...
                if i < m - 2:
                    if (rhs[i] in self.grammar.terminals and
                        rhs[i + 1] in self.grammar.non_terminals and
                        rhs[i + 2] in self.grammar.terminals):
                        self.add_relation(rhs[i], rhs[i + 2], '=')

                # 2. Less precedence '<': A -> ... a B ... and b in FIRSTVT(B)
                if rhs[i] in self.grammar.terminals and rhs[i + 1] in self.grammar.non_terminals:
                    a = rhs[i]
                    B = rhs[i + 1]
                    for b in self.firstvt.get(B, set()):
                        self.add_relation(a, b, '<')

                # 3. Greater precedence '>': A -> ... B b ... and a in LASTVT(B)
                if rhs[i] in self.grammar.non_terminals and rhs[i + 1] in self.grammar.terminals:
                    B = rhs[i]
                    b = rhs[i + 1]
                    for a in self.lastvt.get(B, set()):
                        self.add_relation(a, b, '>')

        # 4. Boundary with '$'
        start_nt = self.grammar.start_symbol
        for a in self.firstvt.get(start_nt, set()):
            self.add_relation('$', a, '<')
        for b in self.lastvt.get(start_nt, set()):
            self.add_relation(b, '$', '>')

    def get_table_matrix(self) -> Dict[str, Any]:
        terminals = sorted(list(self.grammar.terminals)) + ['$']
        matrix = {}
        for r in terminals:
            matrix[r] = {}
            for c in terminals:
                rel = self.relations.get((r, c), '')
                matrix[r][c] = rel

        return {
            'terminals': terminals,
            'matrix': matrix,
            'has_conflicts': len(self.conflicts) > 0,
            'conflicts': self.conflicts
        }

    def get_top_terminal(self, stack: List[Any]) -> Tuple[int, str]:
        """Finds the topmost terminal symbol in the stack and its index."""
        for idx in range(len(stack) - 1, -1, -1):
            elem = stack[idx]
            sym = elem if isinstance(elem, str) else elem[0]
            if sym in self.grammar.terminals or sym == '$':
                return idx, sym
        return -1, '$'

    def parse(self, input_expr: str) -> Dict[str, Any]:
        """
        Executes operator precedence parsing.
        """
        if not self.is_valid_op_grammar:
            return {
                'algorithm': 'Operator Precedence Parser',
                'accepted': False,
                'error_message': f"Cannot parse: Grammar is not an operator grammar. Issues: {'; '.join(self.op_grammar_issues)}",
                'total_steps': 0,
                'steps': [],
                'firstvt': {},
                'lastvt': {},
                'parsing_table': {'terminals': [], 'matrix': {}, 'has_conflicts': False, 'conflicts': []},
                'parse_tree': None
            }

        reset_node_counter()
        tokens = self.grammar.tokenize_input(input_expr)
        tokens_with_end = tokens + ['$']

        steps = []
        step_num = 1

        # Stack holds tuples of (symbol, parse_tree_node)
        stack: List[Tuple[str, Optional[ParseTreeNode]]] = [('$', None)]
        ip = 0

        accepted = False
        error_msg = None
        max_steps = 1000

        while step_num <= max_steps:
            top_term_idx, top_term = self.get_top_terminal(stack)
            curr_token = tokens_with_end[ip] if ip < len(tokens_with_end) else '$'

            stack_display = [elem[0] for elem in stack]
            remaining_input = ' '.join(tokens_with_end[ip:])

            # Accept condition: stack is ['$', Start_symbol] or ['$', 'N'] and curr_token is '$'
            if top_term == '$' and curr_token == '$':
                # Check if there is a reduced non-terminal on top of '$'
                if len(stack) == 2 and stack[1][0] in self.grammar.non_terminals:
                    accepted = True
                    steps.append({
                        'step_number': step_num,
                        'stack': stack_display,
                        'remaining_input': remaining_input,
                        'action': 'Accept: Expression successfully parsed',
                        'production_rule': '',
                        'state_data': {'accepted': True}
                    })
                    break
                elif len(stack) == 1:
                    # Empty input parsed or single accept
                    accepted = True
                    steps.append({
                        'step_number': step_num,
                        'stack': stack_display,
                        'remaining_input': remaining_input,
                        'action': 'Accept: Expression matched',
                        'production_rule': '',
                        'state_data': {'accepted': True}
                    })
                    break

            # Look up precedence relation
            rel = self.relations.get((top_term, curr_token))

            if not rel:
                error_msg = f"Syntax Error at step {step_num}: No precedence relation defined between '{top_term}' and '{curr_token}'"
                steps.append({
                    'step_number': step_num,
                    'stack': stack_display,
                    'remaining_input': remaining_input,
                    'action': f"Error: Undefined relation for '{top_term}' and '{curr_token}'",
                    'production_rule': '',
                    'state_data': {'error': True, 'terminal_1': top_term, 'terminal_2': curr_token}
                })
                break

            # Shift condition: '<' or '='
            if rel in ('<', '='):
                term_node = ParseTreeNode(label=curr_token, is_terminal=True, step_number=step_num)
                stack.append((curr_token, term_node))
                ip += 1

                steps.append({
                    'step_number': step_num,
                    'stack': stack_display,
                    'remaining_input': remaining_input,
                    'action': f"Shift '{curr_token}' (Relation: {top_term} {rel} {curr_token})",
                    'production_rule': '',
                    'state_data': {'type': 'shift', 'relation': rel, 'symbol': curr_token}
                })
                step_num += 1

            # Reduce condition: '>'
            elif rel == '>':
                # Search down stack to find handle: terminal a_i such that a_i < a_i+1
                handle_start_idx = -1
                prev_term_idx = top_term_idx

                # Find lower terminal
                for j in range(top_term_idx - 1, -1, -1):
                    sym_j = stack[j][0]
                    if sym_j in self.grammar.terminals or sym_j == '$':
                        # Check relation between sym_j and terminal at prev_term_idx
                        pair_rel = self.relations.get((sym_j, stack[prev_term_idx][0]))
                        if pair_rel == '<':
                            handle_start_idx = j + 1
                            break
                        prev_term_idx = j

                if handle_start_idx == -1:
                    handle_start_idx = top_term_idx

                # Extract handle
                handle_elements = stack[handle_start_idx:]
                handle_symbols = [elem[0] for elem in handle_elements]
                stack = stack[:handle_start_idx]

                # Match handle against grammar productions if possible
                matched_prod = None
                # Filter non-terminals out for pattern matching or match directly
                for prod in self.grammar.productions:
                    if list(prod.rhs) == handle_symbols:
                        matched_prod = prod
                        break

                if not matched_prod:
                    # Match ignoring non-terminals (operator equivalence)
                    for prod in self.grammar.productions:
                        p_terms = [s for s in prod.rhs if s in self.grammar.terminals]
                        h_terms = [s for s in handle_symbols if s in self.grammar.terminals]
                        if p_terms == h_terms and len(p_terms) > 0:
                            matched_prod = prod
                            break

                lhs_sym = matched_prod.lhs if matched_prod else self.grammar.start_symbol
                rule_str = str(matched_prod) if matched_prod else f"{lhs_sym} -> {' '.join(handle_symbols)}"

                # Build parse tree node
                parent_node = ParseTreeNode(label=lhs_sym, is_terminal=False, step_number=step_num, rule=rule_str)
                for _, child_node in handle_elements:
                    if child_node:
                        parent_node.add_child(child_node)

                # Push reduced non-terminal onto stack
                stack.append((lhs_sym, parent_node))

                steps.append({
                    'step_number': step_num,
                    'stack': stack_display,
                    'remaining_input': remaining_input,
                    'action': f"Reduce handle '{' '.join(handle_symbols)}' to {lhs_sym} (Relation: {top_term} > {curr_token})",
                    'production_rule': rule_str,
                    'state_data': {'type': 'reduce', 'handle': handle_symbols, 'lhs': lhs_sym}
                })
                step_num += 1

        if step_num > max_steps and not accepted:
            error_msg = "Execution stopped: maximum parsing steps limit reached."

        final_tree = None
        for _, node in reversed(stack):
            if node:
                final_tree = node.to_dict()
                break

        return {
            'algorithm': 'Operator Precedence Parser',
            'accepted': accepted,
            'error_message': error_msg,
            'total_steps': len(steps),
            'steps': steps,
            'firstvt': {k: sorted(list(v)) for k, v in self.firstvt.items()},
            'lastvt': {k: sorted(list(v)) for k, v in self.lastvt.items()},
            'parsing_table': self.get_table_matrix(),
            'parse_tree': final_tree
        }
