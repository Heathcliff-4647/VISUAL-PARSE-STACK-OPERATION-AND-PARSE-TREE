from flask import Blueprint, send_file, Response, jsonify
import io
from routes.auth_routes import token_required
from services.history_service import HistoryService
from services.report_generator import ReportGenerator

report_bp = Blueprint('report', __name__, url_prefix='/api/reports')

@report_bp.route('/<int:history_id>/pdf', methods=['GET'])
@token_required
def download_pdf(current_student, history_id):
    entry = HistoryService.get_history_detail(history_id, current_student.id)
    if not entry:
        return jsonify({'error': 'Record not found or access denied.'}), 404

    try:
        pdf_bytes = ReportGenerator.generate_pdf(entry)
        return send_file(
            io.BytesIO(pdf_bytes),
            mimetype='application/pdf',
            as_attachment=True,
            download_name=f"ParserViz_Report_Session_{history_id}.pdf"
        )
    except Exception as e:
        return jsonify({'error': f"Failed to generate PDF: {str(e)}"}), 500


@report_bp.route('/<int:history_id>/csv', methods=['GET'])
@token_required
def download_csv(current_student, history_id):
    entry = HistoryService.get_history_detail(history_id, current_student.id)
    if not entry:
        return jsonify({'error': 'Record not found or access denied.'}), 404

    try:
        csv_content = ReportGenerator.generate_csv(entry)
        return Response(
            csv_content,
            mimetype='text/csv',
            headers={'Content-Disposition': f'attachment; filename=ParserViz_Trace_Session_{history_id}.csv'}
        )
    except Exception as e:
        return jsonify({'error': f"Failed to generate CSV: {str(e)}"}), 500


@report_bp.route('/<int:history_id>/json', methods=['GET'])
@token_required
def download_json(current_student, history_id):
    entry = HistoryService.get_history_detail(history_id, current_student.id)
    if not entry:
        return jsonify({'error': 'Record not found or access denied.'}), 404

    try:
        json_content = ReportGenerator.generate_json(entry)
        return Response(
            json_content,
            mimetype='application/json',
            headers={'Content-Disposition': f'attachment; filename=ParserViz_Data_Session_{history_id}.json'}
        )
    except Exception as e:
        return jsonify({'error': f"Failed to generate JSON: {str(e)}"}), 500
