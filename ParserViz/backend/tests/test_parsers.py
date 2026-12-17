import sys
import os

# Add backend directory to sys.path
backend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from parser.grammar_processor import Grammar
from parser.grammar_validator import GrammarValidator
from parser.grammar_transformer import GrammarTransformer
from parser.first_follow import compute_first_sets, compute_follow_sets
from parser.ll1_parser import LL1Parser
from parser.lr0_parser import LR0Parser
from parser.slr1_parser import SLR1Parser
from parser.lr1_parser import LR1Parser
from parser.lalr_parser import LALRParser
from parser.operator_precedence_parser import OperatorPrecedenceParser
from parser.shift_reduce_parser import ShiftReduceParser

def run_all_tests():
    print("========================================")
    print("PARSERVIZ ALGORITHM TEST SUITE")
    print("========================================")

    # 1. Grammar Processing & Validation
    ll1_grammar_text = """
    E -> T E'
    E' -> + T E' | ε
    T -> F T'
    T' -> * F T' | ε
    F -> ( E ) | id
    """
    g1 = Grammar(ll1_grammar_text)
    assert len(g1.non_terminals) == 5, f"Expected 5 NTs, got {len(g1.non_terminals)}"
    assert 'id' in g1.terminals and '+' in g1.terminals
    print("[PASS] Grammar processor parsed non-terminals and terminals correctly.")

    validator = GrammarValidator(g1)
    analysis = validator.analyze()
    assert not analysis['left_recursion']['is_left_recursive'], "Grammar 1 should not be left-recursive"
    print("[PASS] Grammar validator analysis successful.")

    # 2. Left Recursion Elimination
    rec_grammar_text = """
    E -> E + T | T
    T -> T * F | F
    F -> ( E ) | id
    """
    g_rec = Grammar(rec_grammar_text)
    transformer = GrammarTransformer(g_rec)
    elim_res = transformer.eliminate_left_recursion()
    assert elim_res['changes_made'] is True, "Expected changes for left recursion"
    print("[PASS] Grammar transformer left-recursion elimination passed.")

    # 3. LL(1) Parser Test
    ll1 = LL1Parser(g1)
    res_ll1 = ll1.parse("id + id * id")
    assert res_ll1['accepted'] is True, f"LL(1) valid parse failed: {res_ll1.get('error_message')}"
    assert res_ll1['parse_tree'] is not None, "LL(1) parse tree missing"
    print(f"[PASS] LL(1) Parser: Expression accepted in {res_ll1['total_steps']} steps.")

    res_ll1_invalid = ll1.parse("id + * id")
    assert res_ll1_invalid['accepted'] is False, "LL(1) invalid expression should be rejected"
    print("[PASS] LL(1) Parser correctly rejected invalid syntax.")

    # 4. LR(0) Parser Test
    lr0_grammar_text = """
    S -> a A | b B
    A -> c
    B -> c
    """
    g_lr0 = Grammar(lr0_grammar_text)
    lr0 = LR0Parser(g_lr0)
    res_lr0 = lr0.parse("a c")
    assert res_lr0['accepted'] is True, f"LR(0) parse failed: {res_lr0.get('error_message')}"
    print(f"[PASS] LR(0) Parser: Accepted in {res_lr0['total_steps']} steps with {len(lr0.states)} states.")

    # 5. SLR(1) Parser Test
    slr_grammar_text = """
    E -> E + T | T
    T -> T * F | F
    F -> ( E ) | id
    """
    g_slr = Grammar(slr_grammar_text)
    slr = SLR1Parser(g_slr)
    res_slr = slr.parse("id + id * id")
    assert res_slr['accepted'] is True, f"SLR(1) parse failed: {res_slr.get('error_message')}"
    print(f"[PASS] SLR(1) Parser: Accepted in {res_slr['total_steps']} steps.")

    # 6. Canonical LR(1) Parser Test
    lr1_grammar_text = """
    S -> C C
    C -> c C | d
    """
    g_lr1 = Grammar(lr1_grammar_text)
    lr1 = LR1Parser(g_lr1)
    res_lr1 = lr1.parse("c d d")
    assert res_lr1['accepted'] is True, f"LR(1) parse failed: {res_lr1.get('error_message')}"
    print(f"[PASS] Canonical LR(1) Parser: Accepted in {res_lr1['total_steps']} steps with {len(lr1.states)} states.")

    # 7. LALR(1) Parser Test
    lalr = LALRParser(g_lr1)
    res_lalr = lalr.parse("c d d")
    assert res_lalr['accepted'] is True, f"LALR(1) parse failed: {res_lalr.get('error_message')}"
    assert res_lalr['merged_states_count'] <= res_lalr['original_lr1_states_count']
    print(f"[PASS] LALR(1) Parser: Accepted in {res_lalr['total_steps']} steps (Merged {res_lalr['original_lr1_states_count']} LR(1) states to {res_lalr['merged_states_count']} states).")

    # 8. Operator Precedence Parser Test
    op_grammar_text = """
    E -> E + E | E * E | id
    """
    g_op = Grammar(op_grammar_text)
    op_parser = OperatorPrecedenceParser(g_op)
    assert op_parser.is_valid_op_grammar is True
    res_op = op_parser.parse("id + id * id")
    assert res_op['accepted'] is True, f"Operator Precedence parse failed: {res_op.get('error_message')}"
    print(f"[PASS] Operator Precedence Parser: Accepted in {res_op['total_steps']} steps.")

    # 9. Shift-Reduce Parser Test
    sr_grammar_text = """
    E -> E + T | T
    T -> T * F | F
    F -> id
    """
    g_sr = Grammar(sr_grammar_text)
    sr_parser = ShiftReduceParser(g_sr)
    res_sr = sr_parser.parse("id + id * id")
    assert res_sr['accepted'] is True, f"Shift-Reduce parse failed: {res_sr.get('error_message')}"
    print(f"[PASS] Shift-Reduce Parser: Accepted in {res_sr['total_steps']} steps.")

    print("========================================")
    print("ALL 7 PARSING ALGORITHMS VERIFIED SUCCESSFULLY!")
    print("========================================")

if __name__ == '__main__':
    run_all_tests()
