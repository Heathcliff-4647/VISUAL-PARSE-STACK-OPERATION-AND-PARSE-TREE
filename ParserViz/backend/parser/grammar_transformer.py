from typing import List, Dict, Any, Tuple
from parser.grammar_processor import Grammar, Production

class GrammarTransformer:
    def __init__(self, grammar: Grammar):
        self.grammar = grammar

    def eliminate_left_recursion(self) -> Dict[str, Any]:
        """
        Eliminates immediate left recursion from grammar.
        Returns:
            original_grammar: str
            transformed_grammar: str
            reason: str
            changes_made: bool
        """
        original_text = self.grammar.raw_text
        prods_by_nt: Dict[str, List[Production]] = {}
        for nt in self.grammar.non_terminals:
            prods_by_nt[nt] = self.grammar.get_productions_for(nt)

        new_grammar_lines = []
        changes = []

        for nt in self.grammar.non_terminals:
            prods = prods_by_nt[nt]
            alphas = [] # recursive suffixes: A -> A alpha
            betas = []  # non-recursive alternatives: A -> beta

            for p in prods:
                if not p.is_epsilon and len(p.rhs) > 0 and p.rhs[0] == nt:
                    alphas.append(p.rhs[1:])
                else:
                    betas.append(p.rhs)

            if alphas:
                # Immediate left recursion present
                prime_nt = f"{nt}'"
                # Check prime_nt uniqueness
                while prime_nt in self.grammar.non_terminals:
                    prime_nt += "'"

                # A -> beta1 A' | beta2 A' ...
                if not betas:
                    # If no betas, use A -> A'
                    betas = [()]

                a_rules = []
                for beta in betas:
                    if not beta or (len(beta) == 1 and beta[0] in ('ε', 'eps')):
                        a_rules.append(prime_nt)
                    else:
                        a_rules.append(f"{' '.join(beta)} {prime_nt}")

                new_grammar_lines.append(f"{nt} -> {' | '.join(a_rules)}")

                # A' -> alpha1 A' | alpha2 A' | ... | ε
                prime_rules = []
                for alpha in alphas:
                    prime_rules.append(f"{' '.join(alpha)} {prime_nt}".strip())
                prime_rules.append("ε")

                new_grammar_lines.append(f"{prime_nt} -> {' | '.join(prime_rules)}")
                changes.append(f"Eliminated left recursion for non-terminal '{nt}' introducing helper '{prime_nt}'")
            else:
                # No left recursion for this NT, retain rules
                rhs_strs = []
                for p in prods:
                    rhs_strs.append(p.rhs_str())
                new_grammar_lines.append(f"{nt} -> {' | '.join(rhs_strs)}")

        transformed_text = "\n".join(new_grammar_lines)
        return {
            'original_grammar': original_text,
            'transformed_grammar': transformed_text,
            'reason': 'Left recursion prevents LL(1) top-down predictive parsers from terminating, causing infinite loops.' if changes else 'No left recursion detected.',
            'changes_made': len(changes) > 0,
            'details': changes
        }

    def left_factor(self) -> Dict[str, Any]:
        """
        Performs left factoring on productions with common prefixes.
        """
        original_text = self.grammar.raw_text
        new_grammar_lines = []
        changes = []

        for nt in self.grammar.non_terminals:
            prods = self.grammar.get_productions_for(nt)
            if len(prods) <= 1:
                rhs_strs = [p.rhs_str() for p in prods]
                new_grammar_lines.append(f"{nt} -> {' | '.join(rhs_strs)}")
                continue

            # Group by first symbol
            grouped: Dict[str, List[Tuple[str, ...]]] = {}
            for p in prods:
                lead = p.rhs[0] if (not p.is_epsilon and len(p.rhs) > 0) else 'ε'
                grouped.setdefault(lead, []).append(p.rhs)

            prime_rules_to_add = []
            factored_nt_rules = []

            for lead, rhss in grouped.items():
                if len(rhss) > 1 and lead != 'ε':
                    prime_nt = f"{nt}_prime"
                    while prime_nt in self.grammar.non_terminals:
                        prime_nt += "_"

                    factored_nt_rules.append(f"{lead} {prime_nt}")

                    prime_alts = []
                    for rhs in rhss:
                        rem = rhs[1:]
                        if not rem:
                            prime_alts.append("ε")
                        else:
                            prime_alts.append(" ".join(rem))

                    prime_rules_to_add.append(f"{prime_nt} -> {' | '.join(prime_alts)}")
                    changes.append(f"Left-factored common prefix '{lead}' for non-terminal '{nt}'")
                else:
                    for rhs in rhss:
                        factored_nt_rules.append(" ".join(rhs) if rhs else "ε")

            new_grammar_lines.append(f"{nt} -> {' | '.join(factored_nt_rules)}")
            for pr in prime_rules_to_add:
                new_grammar_lines.append(pr)

        transformed_text = "\n".join(new_grammar_lines)
        return {
            'original_grammar': original_text,
            'transformed_grammar': transformed_text,
            'reason': 'Left factoring resolves FIRST-FIRST conflicts in predictive LL(1) parsing when multiple rules share a prefix.' if changes else 'No left factoring needed.',
            'changes_made': len(changes) > 0,
            'details': changes
        }
