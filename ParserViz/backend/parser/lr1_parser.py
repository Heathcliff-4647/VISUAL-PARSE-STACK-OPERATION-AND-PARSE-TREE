from typing import Dict, List, Set, Any, Tuple, Optional
from parser.grammar_processor import Grammar, Production
from parser.first_follow import compute_first_sets, first_of_sequence
from parser.parse_tree_builder import ParseTreeNode, reset_node_counter

class LR1Item:
    def __init__(self, prod: Production, dot: int, lookahead: str):
        self.prod = prod
        self.dot = dot
        self.lookahead = lookahead

    @property
    def next_symbol(self) -> Optional[str]:
        if self.dot < len(self.prod.rhs):
            return self.prod.rhs[self.dot]
        return None

    @property
    def is_reduction(self) -> bool:
        return self.dot >= len(self.prod.rhs) or self.prod.is_epsilon

    def advance(self) -> 'LR1Item':
        return LR1Item(self.prod, self.dot + 1, self.lookahead)

    @property
    def core(self) -> Tuple[int, int]:
        return (self.prod.rule_number, self.dot)

    def __str__(self) -> str:
        rhs_symbols = list(self.prod.rhs)
        if self.prod.is_epsilon:
            rhs_display = ["."]
        else:
            rhs_display = list(rhs_symbols)
            rhs_display.insert(self.dot, ".")
        return f"[{self.prod.lhs} -> {' '.join(rhs_display)}, {self.lookahead}]"

    def __repr__(self) -> str:
        return str(self)

    def __eq__(self, other):
        if not isinstance(other, LR1Item):
            return False
        return (self.prod.rule_number == other.prod.rule_number and
                self.dot == other.dot and
                self.lookahead == other.lookahead)

    def __hash__(self):
        return hash((self.prod.rule_number, self.dot, self.lookahead))


class LR1Parser:
    def __init__(self, grammar: Grammar):
        self.grammar = grammar
        self.first_sets = compute_first_sets(grammar)

        self.augmented_start = f"{grammar.start_symbol}'"
        while self.augmented_start in grammar.non_terminals:
            self.augmented_start += "'"

        self.augmented_rule = Production(self.augmented_start, (grammar.start_symbol,), 0)
        self.all_productions = [self.augmented_rule] + list(grammar.productions)

        self.states: List[Set[LR1Item]] = []
        self.transitions: Dict[Tuple[int, str], int] = {}
        self.action_table: Dict[Tuple[int, str], List[Tuple[str, Any]]] = {}
        self.goto_table: Dict[Tuple[int, str], int] = {}
        self.conflicts: List[Dict[str, Any]] = []

        self.build_canonical_collection()
        self.build_tables()

    def closure(self, items: Set[LR1Item]) -> Set[LR1Item]:
        closure_set = set(items)
        changed = True

        while changed:
            changed = False
            new_items = set()

            for item in closure_set:
                B = item.next_symbol
                if B and B in self.grammar.non_terminals:
                    # beta is sequence following B
                    beta = item.prod.rhs[item.dot + 1:]
                    # lookaheads for new item come from FIRST(beta a)
                    beta_a = tuple(list(beta) + [item.lookahead])
                    lookaheads = first_of_sequence(beta_a, self.first_sets) - {'ε'}

                    for prod in self.all_productions:
                        if prod.lhs == B:
                            for b in lookaheads:
                                new_item = LR1Item(prod, 0, b)
                                if new_item not in closure_set and new_item not in new_items:
                                    new_items.add(new_item)

            if new_items:
                closure_set.update(new_items)
                changed = True

        return closure_set

    def goto(self, items: Set[LR1Item], symbol: str) -> Set[LR1Item]:
        moved = set()
        for item in items:
            if item.next_symbol == symbol:
                moved.add(item.advance())
        return self.closure(moved)

    def build_canonical_collection(self):
        initial_item = LR1Item(self.augmented_rule, 0, '$')
        I0 = self.closure({initial_item})
        self.states = [I0]
        self.transitions = {}

        queue = [0]
        all_symbols = sorted(list(self.grammar.terminals)) + list(self.grammar.non_terminals)

        while queue:
            i = queue.pop(0)
            current_state = self.states[i]

            for X in all_symbols:
                next_state = self.goto(current_state, X)
                if not next_state:
                    continue

                existing_idx = None
                for idx, s in enumerate(self.states):
                    if s == next_state:
                        existing_idx = idx
                        break

                if existing_idx is None:
                    existing_idx = len(self.states)
                    self.states.append(next_state)
                    queue.append(existing_idx)

                self.transitions[(i, X)] = existing_idx

    def build_tables(self):
        self.action_table = {}
        self.goto_table = {}
        self.conflicts = []

        for i, state in enumerate(self.states):
            for item in state:
                # Shift
                a = item.next_symbol
                if a and a in self.grammar.terminals:
                    j = self.transitions.get((i, a))
                    if j is not None:
                        entry = ('shift', j)
                        entries = self.action_table.setdefault((i, a), [])
                        if entry not in entries:
                            entries.append(entry)

                # Accept
                if item.prod.rule_number == 0 and item.is_reduction and item.lookahead == '$':
                    entry = ('accept', 0)
                    entries = self.action_table.setdefault((i, '$'), [])
                    if entry not in entries:
                        entries.append(entry)

                # Reduce on lookahead symbol
                elif item.prod.rule_number != 0 and item.is_reduction:
                    entry = ('reduce', item.prod.rule_number)
                    entries = self.action_table.setdefault((i, item.lookahead), [])
                    if entry not in entries:
                        entries.append(entry)

            # GOTO
            for nt in self.grammar.non_terminals:
                j = self.transitions.get((i, nt))
                if j is not None:
                    self.goto_table[(i, nt)] = j

        # Check conflicts
        for (st, sym), actions in self.action_table.items():
            if len(actions) > 1:
                has_shift = any(act[0] == 'shift' for act in actions)
                has_reduce = any(act[0] == 'reduce' for act in actions)
                c_type = "Shift/Reduce" if (has_shift and has_reduce) else "Reduce/Reduce"
                self.conflicts.append({
                    'state': st,
                    'symbol': sym,
                    'type': c_type,
                    'actions': [f"{a[0]} {a[1]}" for a in actions]
                })

    def get_table_matrix(self) -> Dict[str, Any]:
        terminals = sorted(list(self.grammar.terminals)) + ['$']
        non_terminals = list(self.grammar.non_terminals)

        matrix = {}
        for st in range(len(self.states)):
            matrix[st] = {}
            for t in terminals:
                actions = self.action_table.get((st, t), [])
                if not actions:
                    matrix[st][t] = ''
                elif len(actions) == 1:
                    act, val = actions[0]
                    matrix[st][t] = f"s{val}" if act == 'shift' else (f"r{val}" if act == 'reduce' else 'acc')
                else:
                    strs = [f"s{val}" if act == 'shift' else (f"r{val}" if act == 'reduce' else 'acc') for act, val in actions]
                    matrix[st][t] = "/".join(strs) + " (CONFLICT)"

            for nt in non_terminals:
                j = self.goto_table.get((st, nt))
                matrix[st][nt] = str(j) if j is not None else ''

        return {
            'action_columns': terminals,
            'goto_columns': non_terminals,
            'rows': list(range(len(self.states))),
            'matrix': matrix,
            'has_conflicts': len(self.conflicts) > 0,
            'conflicts': self.conflicts
        }

    def get_states_info(self) -> List[Dict[str, Any]]:
        info = []
        for i, state in enumerate(self.states):
            # Group items by core (prod, dot) to present lookaheads cleanly
            grouped: Dict[Tuple[int, int], List[str]] = {}
            for item in state:
                grouped.setdefault((item.prod.rule_number, item.dot), []).append(item.lookahead)

            items_str = []
            for (r_num, dot), lk_list in grouped.items():
                p = next(pr for pr in self.all_productions if pr.rule_number == r_num)
                rhs_symbols = list(p.rhs)
                if p.is_epsilon:
                    rhs_display = ["."]
                else:
                    rhs_display = list(rhs_symbols)
                    rhs_display.insert(dot, ".")
                lk_str = ", ".join(sorted(lk_list))
                items_str.append(f"[{p.lhs} -> {' '.join(rhs_display)}, {{ {lk_str} }}]")

            transitions_out = [
                {'symbol': sym, 'to_state': to_st}
                for (from_st, sym), to_st in self.transitions.items()
                if from_st == i
            ]
            info.append({
                'state_id': i,
                'items': sorted(items_str),
                'transitions': transitions_out
            })
        return info

    def parse(self, input_expr: str) -> Dict[str, Any]:
        """
        Executes Canonical LR(1) parsing.
        """
        reset_node_counter()
        tokens = self.grammar.tokenize_input(input_expr)
        tokens_with_end = tokens + ['$']

        steps = []
        step_num = 1
        stack: List[Tuple[int, str, Optional[ParseTreeNode]]] = [(0, '$', None)]
        ip = 0

        accepted = False
        error_msg = None
        max_steps = 1000

        while step_num <= max_steps:
            current_state = stack[-1][0]
            current_token = tokens_with_end[ip] if ip < len(tokens_with_end) else '$'

            stack_display = []
            for st, sym, _ in stack:
                if sym == '$':
                    stack_display.append(f"{st}")
                else:
                    stack_display.append(f"{sym}")
                    stack_display.append(f"{st}")

            remaining_input = ' '.join(tokens_with_end[ip:])

            actions = self.action_table.get((current_state, current_token), [])
            if not actions:
                error_msg = f"Syntax Error at step {step_num}: No valid ACTION for State {current_state} on terminal '{current_token}'"
                steps.append({
                    'step_number': step_num,
                    'stack': stack_display,
                    'remaining_input': remaining_input,
                    'action': f"Error: {error_msg}",
                    'production_rule': '',
                    'state_data': {'state': current_state, 'token': current_token, 'error': True}
                })
                break

            action, val = actions[0]

            if action == 'shift':
                next_state = val
                term_node = ParseTreeNode(label=current_token, is_terminal=True, step_number=step_num)
                stack.append((next_state, current_token, term_node))
                ip += 1

                steps.append({
                    'step_number': step_num,
                    'stack': stack_display,
                    'remaining_input': remaining_input,
                    'action': f"Shift '{current_token}' to State {next_state}",
                    'production_rule': '',
                    'state_data': {'type': 'shift', 'state': next_state, 'symbol': current_token}
                })
                step_num += 1

            elif action == 'reduce':
                rule_idx = val
                prod = next((p for p in self.all_productions if p.rule_number == rule_idx), None)
                if not prod:
                    error_msg = f"Parser Error: Production #{rule_idx} not found."
                    break

                rule_str = str(prod)
                parent_node = ParseTreeNode(label=prod.lhs, is_terminal=False, step_number=step_num, rule=rule_str)

                rhs_len = 0 if prod.is_epsilon else len(prod.rhs)
                popped_children = []

                if rhs_len > 0:
                    for _ in range(rhs_len):
                        popped_elem = stack.pop()
                        if popped_elem[2]:
                            popped_children.append(popped_elem[2])
                    popped_children.reverse()
                    for child in popped_children:
                        parent_node.add_child(child)
                else:
                    eps_child = ParseTreeNode(label='ε', is_terminal=True, step_number=step_num)
                    parent_node.add_child(eps_child)

                top_state = stack[-1][0]
                goto_state = self.goto_table.get((top_state, prod.lhs))
                if goto_state is None:
                    error_msg = f"Parser Error at step {step_num}: No GOTO entry for State {top_state} on non-terminal '{prod.lhs}'"
                    steps.append({
                        'step_number': step_num,
                        'stack': stack_display,
                        'remaining_input': remaining_input,
                        'action': f"Error: {error_msg}",
                        'production_rule': rule_str,
                        'state_data': {'error': True, 'state': top_state, 'non_terminal': prod.lhs}
                    })
                    break

                stack.append((goto_state, prod.lhs, parent_node))

                action_desc = f"Reduce by {rule_str} (GOTO State {goto_state})"
                if len(actions) > 1:
                    action_desc += f" [CONFLICT: {len(actions)} actions]"

                steps.append({
                    'step_number': step_num,
                    'stack': stack_display,
                    'remaining_input': remaining_input,
                    'action': action_desc,
                    'production_rule': rule_str,
                    'state_data': {'type': 'reduce', 'rule': rule_str, 'goto_state': goto_state, 'lookahead': current_token}
                })
                step_num += 1

            elif action == 'accept':
                accepted = True
                steps.append({
                    'step_number': step_num,
                    'stack': stack_display,
                    'remaining_input': remaining_input,
                    'action': 'Accept: Parsing completed successfully',
                    'production_rule': '',
                    'state_data': {'accepted': True}
                })
                break

        if step_num > max_steps and not accepted:
            error_msg = "Execution stopped: maximum parsing steps limit reached."

        final_tree = None
        for _, sym, node in reversed(stack):
            if sym == self.grammar.start_symbol and node:
                final_tree = node.to_dict()
                break

        return {
            'algorithm': 'Canonical LR(1) Parser',
            'accepted': accepted,
            'error_message': error_msg,
            'total_steps': len(steps),
            'steps': steps,
            'states': self.get_states_info(),
            'parsing_table': self.get_table_matrix(),
            'parse_tree': final_tree
        }
