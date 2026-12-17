import os
import tempfile
from flask import Blueprint, request, jsonify
from services.file_extractor import extract_text_from_file
from services.ocr_service import extract_text_from_image

upload_bp = Blueprint('upload', __name__, url_prefix='/api/upload')

ALLOWED_EXTENSIONS = {'.txt', '.pdf', '.docx', '.doc', '.png', '.jpg', '.jpeg'}

def process_uploaded_file(file_storage):
    filename = file_storage.filename
    ext = os.path.splitext(filename)[1].lower()

    if ext not in ALLOWED_EXTENSIONS:
        raise ValueError(f"File type '{ext}' is not supported. Please upload TXT, PDF, DOCX, PNG, JPG, or JPEG.")

    # Save to secure temporary file
    temp_dir = tempfile.gettempdir()
    temp_path = os.path.join(temp_dir, f"parserviz_upload_{os.urandom(8).hex()}{ext}")
    file_storage.save(temp_path)

    extracted_text = ""
    try:
        if ext in ('.png', '.jpg', '.jpeg'):
            extracted_text = extract_text_from_image(temp_path)
        else:
            extracted_text = extract_text_from_file(temp_path, filename)
    finally:
        # Safe cleanup of temporary file
        if os.path.exists(temp_path):
            try:
                os.remove(temp_path)
            except Exception:
                pass

    return extracted_text


@upload_bp.route('/input', methods=['POST'])
def upload_input_file():
    if 'file' not in request.files:
        return jsonify({'error': 'No file uploaded.'}), 400

    file = request.files['file']
    if not file.filename:
        return jsonify({'error': 'No selected file.'}), 400

    try:
        text = process_uploaded_file(file)
        return jsonify({
            'success': True,
            'extracted_text': text,
            'filename': file.filename
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e),
            'filename': file.filename
        }), 400


@upload_bp.route('/grammar', methods=['POST'])
def upload_grammar_file():
    if 'file' not in request.files:
        return jsonify({'error': 'No file uploaded.'}), 400

    file = request.files['file']
    if not file.filename:
        return jsonify({'error': 'No selected file.'}), 400

    try:
        text = process_uploaded_file(file)
        return jsonify({
            'success': True,
            'extracted_text': text,
            'filename': file.filename
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e),
            'filename': file.filename
        }), 400
