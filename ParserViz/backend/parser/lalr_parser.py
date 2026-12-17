from typing import Dict, List, Set, Any, Tuple, Optional
from parser.grammar_processor import Grammar, Production
from parser.lr1_parser import LR1Parser, LR1Item
from parser.parse_tree_builder import ParseTreeNode, reset_node_counter

class LALRParser:
    def __init__(self, grammar: Grammar):
        self.grammar = grammar
        self.lr1_engine = LR1Parser(grammar)
        self.all_productions = self.lr1_engine.all_productions

        self.merged_states: List[Dict[str, Any]] = []
        self.transitions: Dict[Tuple[int, str], int] = {}
        self.action_table: Dict[Tuple[int, str], List[Tuple[str, Any]]] = {}
        self.goto_table: Dict[Tuple[int, str], int] = {}
        self.conflicts: List[Dict[str, Any]] = []
        self.merge_mapping: Dict[int, int] = {} # original LR(1) state_id -> merged state_id

        self.build_lalr_states()
        self.build_tables()

    def build_lalr_states(self):
        """
        Groups LR(1) states by their LR(0) core and merges lookahead sets.
        """
        lr1_states = self.lr1_engine.states

        # Extract core for each LR(1) state: frozenset of (rule_num, dot)
        core_to_lr1_states: Dict[frozenset, List[int]] = {}
        for idx, state in enumerate(lr1_states):
            core = frozenset(item.core for item in state)
            core_to_lr1_states.setdefault(core, []).append(idx)

        # Create merged states
        self.merged_states = []
        self.merge_mapping = {}

        for merged_id, (core, state_indices) in enumerate(core_to_lr1_states.items()):
            # Combine items across the states in this group
            combined_items_by_core: Dict[Tuple[int, int], Set[str]] = {}
            for original_idx in state_indices:
                self.merge_mapping[original_idx] = merged_id
                for item in lr1_states[original_idx]:
                    combined_items_by_core.setdefault(item.core, set()).add(item.lookahead)

            merged_items = []
            for (r_num, dot), lookaheads in combined_items_by_core.items():
                p = next(pr for pr in self.all_productions if pr.rule_number == r_num)
                merged_items.append({
                    'prod': p,
                    'dot': dot,
                    'lookaheads': sorted(list(lookaheads)),
                    'is_reduction': dot >= len(p.rhs) or p.is_epsilon,
                    'next_symbol': p.rhs[dot] if dot < len(p.rhs) else None
                })

            self.merged_states.append({
                'id': merged_id,
                'original_lr1_states': state_indices,
                'state_label': "I" + "_".join(str(s) for s in state_indices) if len(state_indices) > 1 else f"I{state_indices[0]}",
                'items': merged_items
            })

        # Remap transitions
        self.transitions = {}
        for (from_st, sym), to_st in self.lr1_engine.transitions.items():
            merged_from = self.merge_mapping[from_st]
            merged_to = self.merge_mapping[to_st]
            self.transitions[(merged_from, sym)] = merged_to

    def build_tables(self):
        self.action_table = {}
        self.goto_table = {}
        self.conflicts = []

        for m_st in self.merged_states:
            i = m_st['id']

            for item in m_st['items']:
                # Shift
                a = item['next_symbol']
                if a and a in self.grammar.terminals:
                    j = self.transitions.get((i, a))
                    if j is not None:
                        entry = ('shift', j)
                        entries = self.action_table.setdefault((i, a), [])
                        if entry not in entries:
                            entries.append(entry)

                # Accept
                if item['prod'].rule_number == 0 and item['is_reduction'] and '$' in item['lookaheads']:
                    entry = ('accept', 0)
                    entries = self.action_table.setdefault((i, '$'), [])
                    if entry not in entries:
                        entries.append(entry)

                # Reduce
                elif item['prod'].rule_number != 0 and item['is_reduction']:
                    entry = ('reduce', item['prod'].rule_number)
                    for la in item['lookaheads']:
                        entries = self.action_table.setdefault((i, la), [])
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
        for st in range(len(self.merged_states)):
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
            'rows': list(range(len(self.merged_states))),
            'row_labels': [s['state_label'] for s in self.merged_states],
            'matrix': matrix,
            'has_conflicts': len(self.conflicts) > 0,
            'conflicts': self.conflicts
        }

    def get_states_info(self) -> List[Dict[str, Any]]:
        info = []
        for m_st in self.merged_states:
            i = m_st['id']
            items_str = []
            for item in m_st['items']:
                p = item['prod']
                dot = item['dot']
                rhs_symbols = list(p.rhs)
                if p.is_epsilon:
                    rhs_display = ["."]
                else:
                    rhs_display = list(rhs_symbols)
                    rhs_display.insert(dot, ".")
                lk_str = ", ".join(item['lookaheads'])
                items_str.append(f"[{p.lhs} -> {' '.join(rhs_display)}, {{ {lk_str} }}]")

            transitions_out = [
                {'symbol': sym, 'to_state': to_st}
                for (from_st, sym), to_st in self.transitions.items()
                if from_st == i
            ]
            info.append({
                'state_id': i,
                'state_label': m_st['state_label'],
                'merged_from': m_st['original_lr1_states'],
                'items': sorted(items_str),
                'transitions': transitions_out
            })
        return info

    def parse(self, input_expr: str) -> Dict[str, Any]:
        """
        Executes LALR(1) parsing.
        """
        reset_node_counter()
        tokens = self.grammar.tokenize_input(input_expr)
        tokens_with_end = tokens + ['$']

        steps = []
        step_num = 1
        # Start state is merged state corresponding to LR(1) state 0
        start_merged_state = self.merge_mapping[0]
        stack: List[Tuple[int, str, Optional[ParseTreeNode]]] = [(start_merged_state, '$', None)]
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
                error_msg = f"Syntax Error at step {step_num}: No valid ACTION for LALR State {current_state} on terminal '{current_token}'"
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
            'algorithm': 'LALR(1) Parser',
            'accepted': accepted,
            'error_message': error_msg,
            'total_steps': len(steps),
            'steps': steps,
            'merged_states_count': len(self.merged_states),
            'original_lr1_states_count': len(self.lr1_engine.states),
            'states': self.get_states_info(),
            'parsing_table': self.get_table_matrix(),
            'parse_tree': final_tree
        }
