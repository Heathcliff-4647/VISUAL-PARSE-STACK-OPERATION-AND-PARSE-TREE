from flask import Blueprint, request, jsonify
from parser.grammar_processor import Grammar
from parser.ll1_parser import LL1Parser
from parser.lr0_parser import LR0Parser
from parser.lr1_parser import LR1Parser
from parser.slr1_parser import SLR1Parser
from parser.lalr_parser import LALRParser
from parser.operator_precedence_parser import OperatorPrecedenceParser
from parser.shift_reduce_parser import ShiftReduceParser
from routes.auth_routes import optional_token
from services.history_service import HistoryService

parser_bp = Blueprint('parser', __name__, url_prefix='/api/parser')

def run_parser_for_algorithm(algorithm: str, grammar_text: str, input_expr: str, start_symbol: str = None):
    g = Grammar(grammar_text, start_symbol)

    if algorithm in ('ll1', 'LL(1) Predictive Parser'):
        parser = LL1Parser(g)
        result = parser.parse(input_expr)
        result['table'] = parser.get_table_matrix()
        return result, g

    elif algorithm in ('lr0', 'LR(0) Parser'):
        parser = LR0Parser(g)
        result = parser.parse(input_expr)
        return result, g

    elif algorithm in ('lr1', 'Canonical LR(1) Parser'):
        parser = LR1Parser(g)
        result = parser.parse(input_expr)
        return result, g

    elif algorithm in ('slr1', 'SLR(1) Parser'):
        parser = SLR1Parser(g)
        result = parser.parse(input_expr)
        return result, g

    elif algorithm in ('lalr', 'LALR(1) Parser'):
        parser = LALRParser(g)
        result = parser.parse(input_expr)
        return result, g

    elif algorithm in ('operator-precedence', 'Operator Precedence Parser'):
        parser = OperatorPrecedenceParser(g)
        result = parser.parse(input_expr)
        return result, g

    elif algorithm in ('shift-reduce', 'Shift-Reduce Parser'):
        parser = ShiftReduceParser(g)
        result = parser.parse(input_expr)
        return result, g

    else:
        raise ValueError(f"Unknown parsing algorithm '{algorithm}'")


@parser_bp.route('/execute', methods=['POST'])
@optional_token
def execute_parsing(current_student):
    data = request.get_json() or {}
    algorithm = data.get('algorithm', 'll1').strip()
    grammar_text = data.get('grammar', '').strip()
    input_expr = data.get('input', '').strip()
    start_symbol = data.get('start_symbol', '').strip() or None

    if not grammar_text:
        return jsonify({'error': 'Grammar production rules are required.'}), 400
    if not input_expr:
        return jsonify({'error': 'Input string is required.'}), 400

    try:
        result, g = run_parser_for_algorithm(algorithm, grammar_text, input_expr, start_symbol)

        # If student is logged in, automatically persist to history!
        history_id = None
        if current_student:
            history_entry = HistoryService.save_session(
                student_id=current_student.id,
                input_expr=input_expr,
                grammar_text=grammar_text,
                algorithm=result.get('algorithm', algorithm),
                start_symbol=g.start_symbol,
                parse_result=result
            )
            history_id = history_entry.id

        result['history_id'] = history_id
        result['grammar_info'] = g.to_dict()
        return jsonify({
            'success': True,
            'result': result
        }), 200

    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 400


@parser_bp.route('/ll1', methods=['POST'])
@optional_token
def run_ll1(current_student):
    data = request.get_json() or {}
    data['algorithm'] = 'll1'
    return execute_parsing(current_student)

@parser_bp.route('/lr0', methods=['POST'])
@optional_token
def run_lr0(current_student):
    data = request.get_json() or {}
    data['algorithm'] = 'lr0'
    return execute_parsing(current_student)

@parser_bp.route('/lr1', methods=['POST'])
@optional_token
def run_lr1(current_student):
    data = request.get_json() or {}
    data['algorithm'] = 'lr1'
    return execute_parsing(current_student)

@parser_bp.route('/slr1', methods=['POST'])
@optional_token
def run_slr1(current_student):
    data = request.get_json() or {}
    data['algorithm'] = 'slr1'
    return execute_parsing(current_student)

@parser_bp.route('/lalr', methods=['POST'])
@optional_token
def run_lalr(current_student):
    data = request.get_json() or {}
    data['algorithm'] = 'lalr'
    return execute_parsing(current_student)

@parser_bp.route('/operator-precedence', methods=['POST'])
@optional_token
def run_operator_precedence(current_student):
    data = request.get_json() or {}
    data['algorithm'] = 'operator-precedence'
    return execute_parsing(current_student)

@parser_bp.route('/shift-reduce', methods=['POST'])
@optional_token
def run_shift_reduce(current_student):
    data = request.get_json() or {}
    data['algorithm'] = 'shift-reduce'
    return execute_parsing(current_student)
