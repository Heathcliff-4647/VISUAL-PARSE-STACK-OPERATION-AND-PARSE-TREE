from typing import Dict, List, Set, Any, Tuple
from parser.grammar_processor import Grammar, Production
from parser.first_follow import compute_first_sets, compute_follow_sets, first_of_sequence
from parser.parse_tree_builder import ParseTreeNode, reset_node_counter

class LL1Parser:
    def __init__(self, grammar: Grammar):
        self.grammar = grammar
        self.first_sets = compute_first_sets(grammar)
        self.follow_sets = compute_follow_sets(grammar, self.first_sets)
        self.parsing_table: Dict[Tuple[str, str], List[Production]] = {}
        self.conflicts: List[Dict[str, Any]] = []
        self.build_table()

    def build_table(self):
        """
        Builds the LL(1) predictive parsing table M[A, a].
        """
        self.parsing_table = {}
        self.conflicts = []

        all_terminals = sorted(list(self.grammar.terminals)) + ['$']

        for prod in self.grammar.productions:
            lhs = prod.lhs
            rhs = prod.rhs

            # Compute FIRST(rhs)
            rhs_first = first_of_sequence(rhs, self.first_sets)

            # Rule 1: For each terminal a in FIRST(rhs), add A -> rhs to M[A, a]
            for term in rhs_first:
                if term != 'ε':
                    key = (lhs, term)
                    self.parsing_table.setdefault(key, []).append(prod)

            # Rule 2: If ε in FIRST(rhs), for each terminal b in FOLLOW(lhs), add A -> rhs to M[A, b]
            if 'ε' in rhs_first:
                for b in self.follow_sets.get(lhs, set()):
                    key = (lhs, b)
                    if prod not in self.parsing_table.get(key, []):
                        self.parsing_table.setdefault(key, []).append(prod)

        # Detect conflicts (multiple productions in a single cell)
        for (nt, term), prods in self.parsing_table.items():
            if len(prods) > 1:
                self.conflicts.append({
                    'non_terminal': nt,
                    'terminal': term,
                    'productions': [str(p) for p in prods]
                })

    def get_table_matrix(self) -> Dict[str, Any]:
        """Formats the table for JSON response."""
        columns = sorted(list(self.grammar.terminals)) + ['$']
        rows = list(self.grammar.non_terminals)

        matrix = {}
        for r in rows:
            matrix[r] = {}
            for c in columns:
                prods = self.parsing_table.get((r, c), [])
                if not prods:
                    matrix[r][c] = ''
                elif len(prods) == 1:
                    matrix[r][c] = str(prods[0])
                else:
                    # Conflict
                    matrix[r][c] = " | ".join(str(p) for p in prods) + " (CONFLICT)"

        return {
            'columns': columns,
            'rows': rows,
            'matrix': matrix,
            'has_conflicts': len(self.conflicts) > 0,
            'conflicts': self.conflicts
        }

    def parse(self, input_expr: str) -> Dict[str, Any]:
        """
        Executes LL(1) predictive parsing.
        """
        reset_node_counter()
        tokens = self.grammar.tokenize_input(input_expr)
        tokens_with_end = tokens + ['$']

        # Trace steps list
        steps = []
        step_num = 1

        # Tree root
        root_node = ParseTreeNode(label=self.grammar.start_symbol, is_terminal=False, step_number=step_num)

        # Stack holds (symbol, tree_node_ref)
        stack: List[Tuple[str, Optional[ParseTreeNode]]] = [('$', None), (self.grammar.start_symbol, root_node)]
        ip = 0  # input pointer

        accepted = False
        error_msg = None

        max_steps = 1000  # safety threshold against infinite loop on invalid/conflicted tables

        while len(stack) > 0 and step_num <= max_steps:
            top_sym, top_node = stack[-1]
            curr_token = tokens_with_end[ip] if ip < len(tokens_with_end) else '$'

            stack_display = [s for s, _ in stack]
            remaining_input = ' '.join(tokens_with_end[ip:])

            # Step 1: Check Acceptance
            if top_sym == '$' and curr_token == '$':
                stack.pop()
                steps.append({
                    'step_number': step_num,
                    'stack': stack_display,
                    'remaining_input': remaining_input,
                    'action': 'Accept: Parsing completed successfully',
                    'production_rule': '',
                    'state_data': {'top': '$', 'current_token': '$', 'matched': True}
                })
                accepted = True
                break

            # Step 2: Top is Terminal (or '$')
            if top_sym not in self.grammar.non_terminals:
                if top_sym == curr_token:
                    stack.pop()
                    if top_node:
                        top_node.step_number = step_num
                    steps.append({
                        'step_number': step_num,
                        'stack': stack_display,
                        'remaining_input': remaining_input,
                        'action': f"Match terminal '{curr_token}'",
                        'production_rule': '',
                        'state_data': {'top': top_sym, 'current_token': curr_token, 'matched': True}
                    })
                    ip += 1
                    step_num += 1
                else:
                    error_msg = f"Syntax Error at step {step_num}: Expected terminal '{top_sym}', but found '{curr_token}'"
                    steps.append({
                        'step_number': step_num,
                        'stack': stack_display,
                        'remaining_input': remaining_input,
                        'action': f"Error: {error_msg}",
                        'production_rule': '',
                        'state_data': {'error': True, 'expected': top_sym, 'found': curr_token}
                    })
                    break

            # Step 3: Top is Non-Terminal
            else:
                prods = self.parsing_table.get((top_sym, curr_token), [])
                if not prods:
                    error_msg = f"Syntax Error at step {step_num}: No table entry M[{top_sym}, {curr_token}]"
                    steps.append({
                        'step_number': step_num,
                        'stack': stack_display,
                        'remaining_input': remaining_input,
                        'action': f"Error: No rule to expand {top_sym} on lookahead '{curr_token}'",
                        'production_rule': '',
                        'state_data': {'error': True, 'non_terminal': top_sym, 'token': curr_token}
                    })
                    break

                prod = prods[0] # use first rule (and highlight conflict if multiple)
                rule_str = str(prod)
                stack.pop() # pop non-terminal

                # Expand non-terminal in tree
                child_nodes = []
                if prod.is_epsilon:
                    eps_child = ParseTreeNode(label='ε', is_terminal=True, step_number=step_num)
                    top_node.add_child(eps_child)
                    top_node.rule = rule_str
                else:
                    for sym in prod.rhs:
                        is_term = sym not in self.grammar.non_terminals
                        c_node = ParseTreeNode(label=sym, is_terminal=is_term, step_number=step_num)
                        child_nodes.append((sym, c_node))
                        top_node.add_child(c_node)
                    top_node.rule = rule_str

                    # Push symbols onto stack in reverse order
                    for sym, c_node in reversed(child_nodes):
                        stack.append((sym, c_node))

                action_desc = f"Expand {rule_str}"
                if len(prods) > 1:
                    action_desc += f" [CONFLICT: {len(prods)} rules available]"

                steps.append({
                    'step_number': step_num,
                    'stack': stack_display,
                    'remaining_input': remaining_input,
                    'action': action_desc,
                    'production_rule': rule_str,
                    'state_data': {'expanded_lhs': top_sym, 'rhs': list(prod.rhs), 'lookahead': curr_token}
                })
                step_num += 1

        if step_num > max_steps and not accepted:
            error_msg = "Execution stopped: maximum parsing steps limit reached (possible infinite derivation loop due to grammar recursion)."

        return {
            'algorithm': 'LL(1) Predictive Parser',
            'accepted': accepted,
            'error_message': error_msg,
            'total_steps': len(steps),
            'steps': steps,
            'parsing_table': self.get_table_matrix(),
            'first_sets': {k: sorted(list(v)) for k, v in self.first_sets.items() if k in self.grammar.non_terminals},
            'follow_sets': {k: sorted(list(v)) for k, v in self.follow_sets.items()},
            'parse_tree': root_node.to_dict() if (accepted or len(steps) > 1) else None
        }
