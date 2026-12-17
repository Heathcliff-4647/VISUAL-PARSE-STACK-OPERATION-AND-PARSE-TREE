import time
import hmac
import hashlib
import json
import base64
from functools import wraps
from flask import Blueprint, request, jsonify, current_app
from werkzeug.security import generate_password_hash, check_password_hash
from extensions import db
from database.models import Student

auth_bp = Blueprint('auth', __name__, url_prefix='/api/auth')

def generate_token(student_id: int, secret_key: str) -> str:
    """Generates a secure signed bearer token."""
    header = base64.urlsafe_b64encode(json.dumps({"alg": "HS256", "typ": "JWT"}).encode()).decode().rstrip("=")
    payload = base64.urlsafe_b64encode(json.dumps({
        "student_id": student_id,
        "exp": int(time.time()) + 86400 * 7 # 7 days
    }).encode()).decode().rstrip("=")

    signature = hmac.new(
        secret_key.encode(),
        f"{header}.{payload}".encode(),
        hashlib.sha256
    ).digest()
    sig_b64 = base64.urlsafe_b64encode(signature).decode().rstrip("=")
    return f"{header}.{payload}.{sig_b64}"

def verify_token(token: str, secret_key: str) -> dict:
    """Verifies token and returns payload."""
    try:
        parts = token.split(".")
        if len(parts) != 3:
            return None
        header, payload, sig = parts
        expected_sig = base64.urlsafe_b64encode(
            hmac.new(secret_key.encode(), f"{header}.{payload}".encode(), hashlib.sha256).digest()
        ).decode().rstrip("=")

        if not hmac.compare_digest(sig, expected_sig):
            return None

        # Add padding back to base64
        padded_payload = payload + "=" * ((4 - len(payload) % 4) % 4)
        data = json.loads(base64.urlsafe_b64decode(padded_payload.encode()).decode())
        if data.get("exp", 0) < time.time():
            return None
        return data
    except Exception:
        return None

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        auth_header = request.headers.get('Authorization', '')
        token = None
        if auth_header.startswith('Bearer '):
            token = auth_header.split(' ')[1]

        if not token:
            return jsonify({'error': 'Authentication required. Missing token.'}), 401

        payload = verify_token(token, current_app.config['SECRET_KEY'])
        if not payload:
            return jsonify({'error': 'Invalid or expired authentication token.'}), 401

        current_student = Student.query.get(payload['student_id'])
        if not current_student:
            return jsonify({'error': 'Student account no longer exists.'}), 401

        return f(current_student, *args, **kwargs)
    return decorated

def optional_token(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        auth_header = request.headers.get('Authorization', '')
        current_student = None
        if auth_header.startswith('Bearer '):
            token = auth_header.split(' ')[1]
            payload = verify_token(token, current_app.config['SECRET_KEY'])
            if payload:
                current_student = Student.query.get(payload.get('student_id'))
        return f(current_student, *args, **kwargs)
    return decorated


@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json() or {}
    full_name = data.get('full_name', '').strip()
    student_code = data.get('student_code', '').strip().upper()
    password = data.get('password', '')
    confirm_password = data.get('confirm_password', '')

    if not full_name:
        return jsonify({'error': 'Full name is required.'}), 400
    if not student_code:
        return jsonify({'error': 'Student code is required.'}), 400
    if not password:
        return jsonify({'error': 'Password is required.'}), 400
    if len(password) < 6:
        return jsonify({'error': 'Password must be at least 6 characters long.'}), 400
    if password != confirm_password:
        return jsonify({'error': 'Passwords do not match.'}), 400

    existing = Student.query.filter_by(student_code=student_code).first()
    if existing:
        return jsonify({'error': f"Student code '{student_code}' is already registered. Please log in."}), 409

    hashed_pw = generate_password_hash(password)
    student = Student(full_name=full_name, student_code=student_code, password_hash=hashed_pw)
    db.session.add(student)
    db.session.commit()

    token = generate_token(student.id, current_app.config['SECRET_KEY'])
    return jsonify({
        'message': 'Registration successful!',
        'token': token,
        'student': student.to_dict()
    }), 201


@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    student_code = data.get('student_code', '').strip().upper()
    password = data.get('password', '')

    if not student_code or not password:
        return jsonify({'error': 'Student code and password are required.'}), 400

    student = Student.query.filter_by(student_code=student_code).first()
    if not student or not check_password_hash(student.password_hash, password):
        return jsonify({'error': 'Invalid student code or password.'}), 401

    token = generate_token(student.id, current_app.config['SECRET_KEY'])
    return jsonify({
        'message': 'Login successful!',
        'token': token,
        'student': student.to_dict()
    }), 200


@auth_bp.route('/me', methods=['GET'])
@token_required
def get_current_user(current_student):
    # Also fetch quick dashboard metrics for the student
    total_sessions = len(current_student.histories)
    accepted_count = sum(1 for h in current_student.histories if h.accepted)
    rejected_count = total_sessions - accepted_count

    return jsonify({
        'student': current_student.to_dict(),
        'stats': {
            'total_sessions': total_sessions,
            'accepted_count': accepted_count,
            'rejected_count': rejected_count,
            'algorithms_count': 7
        }
    }), 200


@auth_bp.route('/logout', methods=['POST'])
def logout():
    return jsonify({'message': 'Logged out successfully.'}), 200
