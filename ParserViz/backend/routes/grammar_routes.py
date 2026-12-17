from flask import Blueprint, request, jsonify
from parser.grammar_processor import Grammar
from parser.grammar_validator import GrammarValidator
from parser.grammar_transformer import GrammarTransformer
from parser.first_follow import get_first_follow_formatted

grammar_bp = Blueprint('grammar', __name__, url_prefix='/api/grammar')

@grammar_bp.route('/validate', methods=['POST'])
def validate_grammar():
    data = request.get_json() or {}
    raw_grammar = data.get('grammar', '').strip()
    start_symbol = data.get('start_symbol', '').strip() or None

    if not raw_grammar:
        return jsonify({'valid': False, 'error': 'Grammar cannot be empty.'}), 400

    try:
        g = Grammar(raw_grammar, start_symbol)
        validator = GrammarValidator(g)
        analysis = validator.analyze()
        return jsonify({
            'valid': True,
            'grammar': g.to_dict(),
            'analysis': analysis
        }), 200
    except Exception as e:
        return jsonify({
            'valid': False,
            'error': str(e)
        }), 400


@grammar_bp.route('/analyze', methods=['POST'])
def analyze_grammar():
    data = request.get_json() or {}
    raw_grammar = data.get('grammar', '').strip()
    start_symbol = data.get('start_symbol', '').strip() or None

    if not raw_grammar:
        return jsonify({'error': 'Grammar cannot be empty.'}), 400

    try:
        g = Grammar(raw_grammar, start_symbol)
        validator = GrammarValidator(g)
        analysis = validator.analyze()
        first_follow = get_first_follow_formatted(g)

        return jsonify({
            'success': True,
            'grammar': g.to_dict(),
            'analysis': analysis,
            'first_follow': first_follow
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 400


@grammar_bp.route('/first-follow', methods=['POST'])
def calculate_first_follow():
    data = request.get_json() or {}
    raw_grammar = data.get('grammar', '').strip()
    start_symbol = data.get('start_symbol', '').strip() or None

    if not raw_grammar:
        return jsonify({'error': 'Grammar cannot be empty.'}), 400

    try:
        g = Grammar(raw_grammar, start_symbol)
        result = get_first_follow_formatted(g)
        return jsonify({
            'success': True,
            'data': result
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 400


@grammar_bp.route('/transform', methods=['POST'])
def transform_grammar():
    data = request.get_json() or {}
    raw_grammar = data.get('grammar', '').strip()
    transform_type = data.get('type', 'left_recursion') # 'left_recursion' or 'left_factoring'

    if not raw_grammar:
        return jsonify({'error': 'Grammar cannot be empty.'}), 400

    try:
        g = Grammar(raw_grammar)
        transformer = GrammarTransformer(g)

        if transform_type == 'left_factoring':
            res = transformer.left_factor()
        else:
            res = transformer.eliminate_left_recursion()

        return jsonify({
            'success': True,
            'transformation': res
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 400
