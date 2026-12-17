from typing import Dict, Set, List, Tuple
from parser.grammar_processor import Grammar, Production

def compute_first_sets(grammar: Grammar) -> Dict[str, Set[str]]:
    """
    Computes FIRST sets for all terminals and non-terminals.
    Special marker 'ε' indicates deriving empty string.
    """
    first: Dict[str, Set[str]] = {}

    # FIRST of a terminal is {terminal}
    for t in grammar.terminals:
        first[t] = {t}

    # Initialize FIRST for non-terminals
    for nt in grammar.non_terminals:
        first[nt] = set()

    changed = True
    while changed:
        changed = False

        for prod in grammar.productions:
            lhs = prod.lhs
            rhs = prod.rhs
            before_size = len(first[lhs])

            # If prod is epsilon: A -> ε
            if prod.is_epsilon or len(rhs) == 0:
                first[lhs].add('ε')
            else:
                # A -> Y1 Y2 ... Yk
                all_have_epsilon = True
                for symbol in rhs:
                    if symbol not in first:
                        # Unknown symbol, treat as terminal
                        first[symbol] = {symbol}

                    sym_first = first[symbol]
                    # Add all non-epsilon symbols to FIRST(A)
                    first[lhs].update(sym_first - {'ε'})

                    if 'ε' not in sym_first:
                        all_have_epsilon = False
                        break

                if all_have_epsilon:
                    first[lhs].add('ε')

            if len(first[lhs]) > before_size:
                changed = True

    return first


def first_of_sequence(sequence: Tuple[str, ...], first_sets: Dict[str, Set[str]]) -> Set[str]:
    """
    Computes FIRST of a sequence of symbols Y1 Y2 ... Yk.
    """
    if not sequence:
        return {'ε'}

    result = set()
    all_have_epsilon = True

    for symbol in sequence:
        sym_first = first_sets.get(symbol, {symbol})
        result.update(sym_first - {'ε'})

        if 'ε' not in sym_first:
            all_have_epsilon = False
            break

    if all_have_epsilon:
        result.add('ε')

    return result


def compute_follow_sets(grammar: Grammar, first_sets: Dict[str, Set[str]]) -> Dict[str, Set[str]]:
    """
    Computes FOLLOW sets for all non-terminals.
    '$' denotes end of input.
    """
    follow: Dict[str, Set[str]] = {nt: set() for nt in grammar.non_terminals}

    # Rule 1: Put $ in FOLLOW(Start)
    if grammar.start_symbol in follow:
        follow[grammar.start_symbol].add('$')

    changed = True
    while changed:
        changed = False

        for prod in grammar.productions:
            lhs = prod.lhs
            rhs = prod.rhs

            for i, symbol in enumerate(rhs):
                if symbol in grammar.non_terminals:
                    before_size = len(follow[symbol])

                    # Rule 2: If A -> α B β, everything in FIRST(β) except ε is in FOLLOW(B)
                    beta = rhs[i + 1:]
                    beta_first = first_of_sequence(beta, first_sets)

                    follow[symbol].update(beta_first - {'ε'})

                    # Rule 3: If A -> α B or A -> α B β where FIRST(β) contains ε,
                    # everything in FOLLOW(A) is in FOLLOW(B)
                    if 'ε' in beta_first:
                        follow[symbol].update(follow[lhs])

                    if len(follow[symbol]) > before_size:
                        changed = True

    return follow


def get_first_follow_formatted(grammar: Grammar):
    first_sets = compute_first_sets(grammar)
    follow_sets = compute_follow_sets(grammar, first_sets)

    return {
        'first': {k: sorted(list(v)) for k, v in first_sets.items() if k in grammar.non_terminals},
        'follow': {k: sorted(list(v)) for k, v in follow_sets.items()}
    }
