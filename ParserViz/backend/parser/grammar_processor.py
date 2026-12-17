import re
from typing import List, Dict, Set, Tuple

EPSILON_SYMBOLS = {'ε', 'eps', 'epsilon', 'e', 'λ', 'lambda', '^', 'EMPTY'}

class Production:
    def __init__(self, lhs: str, rhs: Tuple[str, ...], rule_number: int = 0):
        self.lhs = lhs
        self.rhs = rhs  # tuple of symbol strings, or () for epsilon
        self.rule_number = rule_number

    @property
    def is_epsilon(self) -> bool:
        return len(self.rhs) == 0 or (len(self.rhs) == 1 and self.rhs[0] in EPSILON_SYMBOLS)

    def rhs_str(self) -> str:
        if self.is_epsilon:
            return 'ε'
        return ' '.join(self.rhs)

    def __str__(self) -> str:
        return f"{self.lhs} -> {self.rhs_str()}"

    def __repr__(self) -> str:
        return f"Production({self.rule_number}: {self.lhs} -> {' '.join(self.rhs) if self.rhs else 'ε'})"

    def __eq__(self, other):
        if not isinstance(other, Production):
            return False
        return self.lhs == other.lhs and self.rhs == other.rhs

    def __hash__(self):
        return hash((self.lhs, self.rhs))


class Grammar:
    def __init__(self, raw_text: str, start_symbol: str = None):
        self.raw_text = raw_text
        self.start_symbol = start_symbol
        self.non_terminals: List[str] = []
        self.terminals: List[str] = []
        self.productions: List[Production] = []
        self.parse_grammar()

    def parse_grammar(self):
        lines = [line.strip() for line in self.raw_text.strip().splitlines() if line.strip() and not line.strip().startswith('#')]
        if not lines:
            raise ValueError("Grammar input is empty.")

        raw_rules = []
        defined_lhs = []

        for line in lines:
            # Handle arrows: -> or ::= or =>
            arrow_match = re.search(r'\s*(->|::=|=>)\s*', line)
            if not arrow_match:
                continue
            lhs = line[:arrow_match.start()].strip()
            rhs_full = line[arrow_match.end():].strip()

            if not lhs:
                continue

            if lhs not in defined_lhs:
                defined_lhs.append(lhs)

            # Split alternative productions by |
            alternatives = [alt.strip() for alt in rhs_full.split('|')]
            for alt in alternatives:
                raw_rules.append((lhs, alt))

        if not defined_lhs:
            raise ValueError("No valid grammar rules found. Use 'A -> B C | d' format.")

        self.non_terminals = list(defined_lhs)
        if not self.start_symbol or self.start_symbol not in self.non_terminals:
            self.start_symbol = self.non_terminals[0]

        # First pass to collect raw symbols to determine terminals
        rule_num = 1
        parsed_rules = []
        rhs_symbols_seen = set()

        for lhs, alt in raw_rules:
            # Tokenize RHS
            tokens = []
            if alt in EPSILON_SYMBOLS or alt == '':
                tokens = []
            else:
                # Tokenize by spaces, or if no spaces, split intelligently
                parts = alt.split()
                if len(parts) > 1:
                    tokens = parts
                else:
                    # Single token or no spaces: check if it's epsilon or needs splitting
                    val = parts[0] if parts else ''
                    if val in EPSILON_SYMBOLS:
                        tokens = []
                    elif val in self.non_terminals:
                        tokens = [val]
                    else:
                        tokens = [val]

            # Normalize tokens: if a token matches epsilon
            cleaned_tokens = []
            for t in tokens:
                if t in EPSILON_SYMBOLS:
                    continue
                cleaned_tokens.append(t)
                rhs_symbols_seen.add(t)

            prod = Production(lhs, tuple(cleaned_tokens), rule_num)
            parsed_rules.append(prod)
            rule_num += 1

        self.productions = parsed_rules

        # Collect terminals: any symbol in RHS that is not in non_terminals and not epsilon
        terminals_set = set()
        for prod in self.productions:
            for sym in prod.rhs:
                if sym not in self.non_terminals and sym not in EPSILON_SYMBOLS:
                    terminals_set.add(sym)

        # Sort terminals deterministically
        self.terminals = sorted(list(terminals_set))

    def get_productions_for(self, non_terminal: str) -> List[Production]:
        return [p for p in self.productions if p.lhs == non_terminal]

    def tokenize_input(self, expr: str) -> List[str]:
        """
        Tokenizes an input expression according to grammar terminals.
        Sorts terminals by length descending (greedy match, e.g. 'id' before 'i').
        """
        expr = expr.strip()
        if not expr:
            return []

        # Sort terminals by length descending
        sorted_terms = sorted(self.terminals, key=lambda x: len(x), reverse=True)
        tokens = []
        i = 0
        n = len(expr)

        while i < n:
            # Skip whitespace
            if expr[i].isspace():
                i += 1
                continue

            matched = False
            for term in sorted_terms:
                if expr.startswith(term, i):
                    tokens.append(term)
                    i += len(term)
                    matched = True
                    break

            if not matched:
                # Single character terminal or fallback symbol
                ch = expr[i]
                tokens.append(ch)
                i += 1

        return tokens

    def to_dict(self):
        return {
            'start_symbol': self.start_symbol,
            'non_terminals': self.non_terminals,
            'terminals': self.terminals,
            'productions': [
                {
                    'rule_number': p.rule_number,
                    'lhs': p.lhs,
                    'rhs': list(p.rhs),
                    'rhs_str': p.rhs_str(),
                    'is_epsilon': p.is_epsilon
                }
                for p in self.productions
            ]
        }
