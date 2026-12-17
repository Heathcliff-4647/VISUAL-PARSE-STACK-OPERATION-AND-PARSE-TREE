from typing import Dict, List, Set, Any, Tuple, Optional
from parser.grammar_processor import Grammar, Production
from parser.first_follow import compute_first_sets, compute_follow_sets
from parser.parse_tree_builder import ParseTreeNode, reset_node_counter

class ShiftReduceParser:
    def __init__(self, grammar: Grammar):
        self.grammar = grammar
        self.first_sets = compute_first_sets(grammar)
        self.follow_sets = compute_follow_sets(grammar, self.first_sets)

    def find_handles(self, stack_symbols: List[str]) -> List[Tuple[Production, int]]:
        """
        Finds all productions whose RHS matches a suffix of stack_symbols.
        Returns list of (production, length_of_rhs).
        """
        matches = []
        for prod in self.grammar.productions:
            if prod.is_epsilon:
                continue

            rhs = list(prod.rhs)
            rhs_len = len(rhs)
            if len(stack_symbols) >= rhs_len:
                if stack_symbols[-rhs_len:] == rhs:
                    matches.append((prod, rhs_len))

        # Sort matches by longest RHS first (greedy reduction)
        matches.sort(key=lambda x: x[1], reverse=True)
        return matches

    def parse(self, input_expr: str) -> Dict[str, Any]:
        """
        Executes Shift-Reduce parsing step-by-step with conflict detection.
        """
        reset_node_counter()
        tokens = self.grammar.tokenize_input(input_expr)
        tokens_with_end = tokens + ['$']

        steps = []
        step_num = 1

        # Stack holds tuples of (symbol_string, parse_tree_node)
        stack: List[Tuple[str, Optional[ParseTreeNode]]] = []
        ip = 0

        accepted = False
        error_msg = None
        max_steps = 1000
        conflicts_encountered = []

        while step_num <= max_steps:
            stack_symbols = [s for s, _ in stack]
            curr_token = tokens_with_end[ip] if ip < len(tokens_with_end) else '$'

            stack_display = list(stack_symbols) if stack_symbols else ['$']
            remaining_input = ' '.join(tokens_with_end[ip:])

            # Acceptance check:
            # Stack contains only start_symbol, and current token is '$'
            if len(stack_symbols) == 1 and stack_symbols[0] == self.grammar.start_symbol and curr_token == '$':
                accepted = True
                steps.append({
                    'step_number': step_num,
                    'stack': stack_display,
                    'remaining_input': remaining_input,
                    'action': 'Accept: Expression successfully parsed into Start Symbol',
                    'production_rule': '',
                    'state_data': {'accepted': True}
                })
                break

            can_shift = (ip < len(tokens))

            # Find handles on stack
            candidate_handles = self.find_handles(stack_symbols)

            # Filter candidate reductions whose LHS can legitimately be followed by curr_token
            compatible_reductions = []
            for prod, rhs_len in candidate_handles:
                follow_lhs = self.follow_sets.get(prod.lhs, set())
                if curr_token in follow_lhs or curr_token == '$':
                    compatible_reductions.append((prod, rhs_len))

            # Detect potential shifts that can extend the stack to match another production
            potential_shifts = []
            if can_shift:
                for prod in self.grammar.productions:
                    rhs = list(prod.rhs)
                    for k in range(1, min(len(stack_symbols), len(rhs)) + 1):
                        prefix = stack_symbols[-k:] + [curr_token]
                        if rhs[:len(prefix)] == prefix:
                            potential_shifts.append((prod, prefix))

            # Shift vs Reduce resolution:
            should_reduce = False
            chosen_handle = None

            if compatible_reductions:
                if potential_shifts and can_shift:
                    # Shift/Reduce conflict: shifting extends a valid production
                    conflicts_encountered.append({
                        'step': step_num,
                        'type': 'Shift/Reduce Conflict',
                        'shift_symbol': curr_token,
                        'extends_rule': str(potential_shifts[0][0]),
                        'reduce_candidate': str(compatible_reductions[0][0])
                    })
                    # Prefer shift to build compound production (standard operator continuation)
                    should_reduce = False
                else:
                    should_reduce = True
                    chosen_handle = compatible_reductions[0]
            elif candidate_handles and not can_shift:
                should_reduce = True
                chosen_handle = candidate_handles[0]

            if should_reduce and chosen_handle:
                if len(candidate_handles) > 1:
                    conflicts_encountered.append({
                        'step': step_num,
                        'type': 'Reduce/Reduce Conflict',
                        'candidates': [str(p[0]) for p in candidate_handles]
                    })

                prod, rhs_len = chosen_handle
                rule_str = str(prod)

                # Pop handle from stack
                popped_children = []
                for _ in range(rhs_len):
                    popped_elem = stack.pop()
                    if popped_elem[1]:
                        popped_children.append(popped_elem[1])
                popped_children.reverse()

                # Build parse tree node
                parent_node = ParseTreeNode(label=prod.lhs, is_terminal=False, step_number=step_num, rule=rule_str)
                for c in popped_children:
                    parent_node.add_child(c)

                # Push reduced LHS
                stack.append((prod.lhs, parent_node))

                action_desc = f"Reduce handle '{' '.join(prod.rhs)}' -> {prod.lhs}"
                if len(candidate_handles) > 1:
                    action_desc += f" (Resolved conflict among {len(candidate_handles)} rules)"

                steps.append({
                    'step_number': step_num,
                    'stack': stack_display,
                    'remaining_input': remaining_input,
                    'action': action_desc,
                    'production_rule': rule_str,
                    'state_data': {'type': 'reduce', 'rule': rule_str, 'handle': list(prod.rhs), 'lhs': prod.lhs}
                })
                step_num += 1

            elif can_shift:
                # Shift token
                term_node = ParseTreeNode(label=curr_token, is_terminal=True, step_number=step_num)
                stack.append((curr_token, term_node))
                ip += 1

                steps.append({
                    'step_number': step_num,
                    'stack': stack_display,
                    'remaining_input': remaining_input,
                    'action': f"Shift '{curr_token}' onto stack",
                    'production_rule': '',
                    'state_data': {'type': 'shift', 'symbol': curr_token}
                })
                step_num += 1

            else:
                # Neither reduce nor shift is possible: syntax error
                error_msg = f"Syntax Error at step {step_num}: Cannot shift or reduce on stack [{', '.join(stack_symbols)}] with input token '{curr_token}'"
                steps.append({
                    'step_number': step_num,
                    'stack': stack_display,
                    'remaining_input': remaining_input,
                    'action': f"Error: {error_msg}",
                    'production_rule': '',
                    'state_data': {'error': True, 'stack': stack_symbols, 'token': curr_token}
                })
                break

        if step_num > max_steps and not accepted:
            error_msg = "Execution stopped: maximum parsing steps limit reached."

        final_tree = None
        for _, node in reversed(stack):
            if node and node.label == self.grammar.start_symbol:
                final_tree = node.to_dict()
                break

        return {
            'algorithm': 'Shift-Reduce Parser',
            'accepted': accepted,
            'error_message': error_msg,
            'total_steps': len(steps),
            'steps': steps,
            'conflicts_encountered': conflicts_encountered,
            'strategy_notes': 'Eager longest-match reduction strategy with FOLLOW-set lookahead compatibility checks. Ambiguities detected and logged.',
            'parse_tree': final_tree
        }
