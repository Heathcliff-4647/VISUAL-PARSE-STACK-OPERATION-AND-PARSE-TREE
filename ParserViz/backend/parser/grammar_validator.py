from typing import Dict, List, Set, Any, Tuple
from parser.grammar_processor import Grammar, Production
from parser.first_follow import compute_first_sets, compute_follow_sets, first_of_sequence

class GrammarValidator:
    def __init__(self, grammar: Grammar):
        self.grammar = grammar

    def analyze(self) -> Dict[str, Any]:
        """
        Runs comprehensive analysis on grammar.
        """
        undefined_symbols = self.detect_undefined_non_terminals()
        unreachable_symbols = self.detect_unreachable_symbols()
        immediate_lr, indirect_lr = self.detect_left_recursion()
        left_factoring_needed = self.detect_left_factoring()
        is_operator_grammar, op_grammar_issues = self.check_operator_grammar()
        epsilon_productions = [str(p) for p in self.grammar.productions if p.is_epsilon]

        first_sets = compute_first_sets(self.grammar)
        follow_sets = compute_follow_sets(self.grammar, first_sets)

        # Compatibility checks
        ll1_compatible, ll1_reasons = self.check_ll1_compatibility(first_sets, follow_sets)

        return {
            'start_symbol': self.grammar.start_symbol,
            'non_terminals': self.grammar.non_terminals,
            'terminals': self.grammar.terminals,
            'production_count': len(self.grammar.productions),
            'undefined_non_terminals': undefined_symbols,
            'unreachable_symbols': unreachable_symbols,
            'has_epsilon_productions': len(epsilon_productions) > 0,
            'epsilon_productions': epsilon_productions,
            'left_recursion': {
                'has_immediate': len(immediate_lr) > 0,
                'immediate': immediate_lr,
                'has_indirect': len(indirect_lr) > 0,
                'indirect': indirect_lr,
                'is_left_recursive': len(immediate_lr) > 0 or len(indirect_lr) > 0
            },
            'left_factoring': {
                'needed': len(left_factoring_needed) > 0,
                'candidates': left_factoring_needed
            },
            'operator_grammar': {
                'is_valid': is_operator_grammar,
                'issues': op_grammar_issues
            },
            'algorithm_compatibility': {
                'll1': {
                    'compatible': ll1_compatible,
                    'reasons': ll1_reasons
                },
                'operator_precedence': {
                    'compatible': is_operator_grammar,
                    'reasons': op_grammar_issues if not is_operator_grammar else ['Grammar conforms to operator grammar constraints.']
                }
            }
        }

    def detect_undefined_non_terminals(self) -> List[str]:
        """Finds symbols that look like non-terminals or were intended but not defined."""
        # Non-terminals are defined as the LHS of at least one production.
        # Check if any symbol in RHS is in non_terminals but has no productions.
        undefined = []
        for nt in self.grammar.non_terminals:
            prods = self.grammar.get_productions_for(nt)
            if not prods:
                undefined.append(nt)
        return undefined

    def detect_unreachable_symbols(self) -> List[str]:
        """Detects non-terminals unreachable from start symbol."""
        reachable = set([self.grammar.start_symbol])
        queue = [self.grammar.start_symbol]

        while queue:
            curr = queue.pop(0)
            for prod in self.grammar.get_productions_for(curr):
                for sym in prod.rhs:
                    if sym in self.grammar.non_terminals and sym not in reachable:
                        reachable.add(sym)
                        queue.append(sym)

        unreachable = [nt for nt in self.grammar.non_terminals if nt not in reachable]
        return unreachable

    def detect_left_recursion(self):
        """
        Detects immediate left recursion (A -> A α)
        and indirect left recursion (A -> B α -> ... -> A β).
        """
        immediate = []
        for prod in self.grammar.productions:
            if not prod.is_epsilon and len(prod.rhs) > 0:
                if prod.rhs[0] == prod.lhs:
                    immediate.append(f"{prod.lhs} -> {' '.join(prod.rhs)}")

        # Indirect recursion check using DFS
        indirect = []
        for nt in self.grammar.non_terminals:
            visited = set()
            stack = [(nt, [nt])]
            while stack:
                curr, path = stack.pop()
                for prod in self.grammar.get_productions_for(curr):
                    if not prod.is_epsilon and len(prod.rhs) > 0:
                        first_sym = prod.rhs[0]
                        if first_sym in self.grammar.non_terminals:
                            if first_sym == nt and len(path) > 1:
                                cycle_str = " -> ".join(path + [nt])
                                if cycle_str not in indirect:
                                    indirect.append(cycle_str)
                            elif first_sym not in visited:
                                visited.add(first_sym)
                                stack.append((first_sym, path + [first_sym]))

        return immediate, indirect

    def detect_left_factoring(self) -> List[Dict[str, Any]]:
        """
        Detects if any non-terminal has multiple productions sharing a common prefix.
        """
        results = []
        for nt in self.grammar.non_terminals:
            prods = self.grammar.get_productions_for(nt)
            if len(prods) < 2:
                continue

            prefixes = {}
            for p in prods:
                if not p.is_epsilon and len(p.rhs) > 0:
                    lead = p.rhs[0]
                    prefixes.setdefault(lead, []).append(p)

            for lead, matches in prefixes.items():
                if len(matches) > 1:
                    results.append({
                        'non_terminal': nt,
                        'common_prefix': lead,
                        'conflicting_productions': [str(p) for p in matches]
                    })
        return results

    def check_operator_grammar(self) -> Tuple[bool, List[str]]:
        """
        Operator grammar constraints:
        1. No epsilon productions (A -> ε).
        2. No two adjacent non-terminals on RHS (A -> ... B C ...).
        """
        issues = []
        # Check epsilon
        for prod in self.grammar.productions:
            if prod.is_epsilon:
                issues.append(f"Contains epsilon production: {prod.lhs} -> ε")

        # Check adjacent non-terminals
        for prod in self.grammar.productions:
            for i in range(len(prod.rhs) - 1):
                sym1 = prod.rhs[i]
                sym2 = prod.rhs[i + 1]
                if sym1 in self.grammar.non_terminals and sym2 in self.grammar.non_terminals:
                    issues.append(f"Adjacent non-terminals in rule {prod.lhs} -> {prod.rhs_str()} ('{sym1}' followed by '{sym2}')")

        return len(issues) == 0, issues

    def check_ll1_compatibility(self, first_sets: Dict[str, Set[str]], follow_sets: Dict[str, Set[str]]) -> Tuple[bool, List[str]]:
        """
        Checks LL(1) grammar conditions:
        1. If A -> α | β, FIRST(α) ∩ FIRST(β) == ∅
        2. At most one alternative can derive ε
        3. If β =>* ε, then FIRST(α) ∩ FOLLOW(A) == ∅
        """
        reasons = []

        # Check left recursion
        imm, ind = self.detect_left_recursion()
        if imm or ind:
            reasons.append("Grammar contains left recursion (LL(1) cannot handle left-recursive grammars).")

        for nt in self.grammar.non_terminals:
            prods = self.grammar.get_productions_for(nt)
            if len(prods) <= 1:
                continue

            for i in range(len(prods)):
                for j in range(i + 1, len(prods)):
                    p1 = prods[i]
                    p2 = prods[j]

                    f1 = first_of_sequence(p1.rhs, first_sets)
                    f2 = first_of_sequence(p2.rhs, first_sets)

                    # Condition 1: FIRST intersection
                    intersection = (f1 - {'ε'}) & (f2 - {'ε'})
                    if intersection:
                        reasons.append(f"FIRST-FIRST conflict on {nt}: {p1} and {p2} both yield {intersection}")

                    # Condition 2 & 3: epsilon overlap
                    if 'ε' in f1 and 'ε' in f2:
                        reasons.append(f"Multiple alternatives for {nt} can derive ε.")

                    if 'ε' in f1:
                        overlap = (f2 - {'ε'}) & follow_sets[nt]
                        if overlap:
                            reasons.append(f"FIRST-FOLLOW conflict on {nt}: FIRST({p2.rhs_str()}) overlaps with FOLLOW({nt}) on {overlap}")

                    if 'ε' in f2:
                        overlap = (f1 - {'ε'}) & follow_sets[nt]
                        if overlap:
                            reasons.append(f"FIRST-FOLLOW conflict on {nt}: FIRST({p1.rhs_str()}) overlaps with FOLLOW({nt}) on {overlap}")

        return len(reasons) == 0, reasons
