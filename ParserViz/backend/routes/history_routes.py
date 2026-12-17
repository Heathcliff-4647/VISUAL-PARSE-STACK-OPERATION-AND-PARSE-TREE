from flask import Blueprint, request, jsonify
from routes.auth_routes import token_required
from services.history_service import HistoryService

history_bp = Blueprint('history', __name__, url_prefix='/api/history')

@history_bp.route('', methods=['GET'])
@token_required
def list_history(current_student):
    search = request.args.get('search', '').strip()
    algorithm = request.args.get('algorithm', '').strip()
    status = request.args.get('status', '').strip() # 'accepted', 'rejected', or ''
    sort = request.args.get('sort', 'newest').strip() # 'newest' or 'oldest'

    entries = HistoryService.get_student_history(
        student_id=current_student.id,
        search=search,
        algorithm=algorithm,
        status=status,
        sort=sort
    )

    return jsonify({
        'success': True,
        'count': len(entries),
        'history': [e.to_dict(include_steps=False) for e in entries]
    }), 200


@history_bp.route('/<int:history_id>', methods=['GET'])
@token_required
def get_history_detail(current_student, history_id):
    entry = HistoryService.get_history_detail(history_id, current_student.id)
    if not entry:
        return jsonify({'error': 'Parsing history record not found or access denied.'}), 404

    return jsonify({
        'success': True,
        'history': entry
    }), 200


@history_bp.route('/<int:history_id>', methods=['DELETE'])
@token_required
def delete_history(current_student, history_id):
    deleted = HistoryService.delete_history_entry(history_id, current_student.id)
    if not deleted:
        return jsonify({'error': 'Record not found or access denied.'}), 404

    return jsonify({
        'success': True,
        'message': 'Parsing history entry deleted successfully.'
    }), 200
