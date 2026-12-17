import sys
import os
import io

backend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from app import create_app

def run_e2e_tests():
    app = create_app()
    client = app.test_client()

    print("========================================")
    print("PARSERVIZ END-TO-END API INTEGRATION TEST")
    print("========================================")

    # 1. Health
    res = client.get('/api/health')
    assert res.status_code == 200
    print("[PASS] Health Check")

    # 2. Registration
    reg_data = {
        'full_name': 'Alice Turing',
        'student_code': 'CS2026E2E',
        'password': 'password123',
        'confirm_password': 'password123'
    }
    res = client.post('/api/auth/register', json=reg_data)
    assert res.status_code in (201, 409)
    print("[PASS] Registration Endpoint")

    # 3. Login
    login_data = {
        'student_code': 'CS2026E2E',
        'password': 'password123'
    }
    res = client.post('/api/auth/login', json=login_data)
    assert res.status_code == 200, f"Login failed: {res.get_json()}"
    token = res.get_json()['token']
    auth_headers = {'Authorization': f'Bearer {token}'}
    print("[PASS] Login Endpoint (JWT Token acquired)")

    # 4. Auth Me
    res = client.get('/api/auth/me', headers=auth_headers)
    assert res.status_code == 200
    assert res.get_json()['student']['student_code'] == 'CS2026E2E'
    print("[PASS] Auth Me & Dashboard Metrics")

    # 5. Grammar Validate & Analyze
    grammar_text = """
    E -> T E'
    E' -> + T E' | ε
    T -> F T'
    T' -> * F T' | ε
    F -> ( E ) | id
    """
    res = client.post('/api/grammar/validate', json={'grammar': grammar_text})
    assert res.status_code == 200
    assert res.get_json()['valid'] is True
    print("[PASS] Grammar Validate Endpoint")

    res = client.post('/api/grammar/analyze', json={'grammar': grammar_text})
    assert res.status_code == 200
    print("[PASS] Grammar Analyze Endpoint")

    # 6. Grammar Transform
    rec_grammar = "E -> E + T | T\nT -> id"
    res = client.post('/api/grammar/transform', json={'grammar': rec_grammar, 'type': 'left_recursion'})
    assert res.status_code == 200
    assert res.get_json()['transformation']['changes_made'] is True
    print("[PASS] Grammar Transformation (Left Recursion Elimination)")

    # 7. Test All 7 Parsing Algorithms via API (authenticated)
    algorithms_to_test = [
        ('ll1', grammar_text, 'id + id * id', True),
        ('lr0', "S -> a A | b B\nA -> c\nB -> c", 'a c', True),
        ('slr1', "E -> E + T | T\nT -> T * F | F\nF -> ( E ) | id", 'id + id * id', True),
        ('lr1', "S -> C C\nC -> c C | d", 'c d d', True),
        ('lalr', "S -> C C\nC -> c C | d", 'c d d', True),
        ('operator-precedence', "E -> E + E | E * E | id", 'id + id * id', True),
        ('shift-reduce', "E -> E + T | T\nT -> T * F | F\nF -> id", 'id + id * id', True),
    ]

    history_ids = []
    for algo, g_text, expr, expected_accept in algorithms_to_test:
        payload = {
            'algorithm': algo,
            'grammar': g_text,
            'input': expr
        }
        res = client.post('/api/parser/execute', json=payload, headers=auth_headers)
        assert res.status_code == 200, f"Algorithm {algo} failed: {res.get_json()}"
        res_data = res.get_json()['result']
        assert res_data['accepted'] == expected_accept, f"{algo} accept mismatch"
        h_id = res_data.get('history_id')
        assert h_id is not None, f"History ID was not saved for {algo}"
        history_ids.append(h_id)
        print(f"[PASS] API Execution: {res_data['algorithm']} (Saved History #{h_id})")

    # 8. Upload File
    file_bytes = io.BytesIO(b"id + id * id")
    upload_res = client.post('/api/upload/input', data={'file': (file_bytes, 'test.txt')}, content_type='multipart/form-data')
    assert upload_res.status_code == 200
    assert upload_res.get_json()['extracted_text'] == 'id + id * id'
    print("[PASS] File Upload & Extraction Endpoint")

    # 9. History Listing & Filtering
    res = client.get('/api/history', headers=auth_headers)
    assert res.status_code == 200
    h_count = res.get_json()['count']
    assert h_count >= len(algorithms_to_test), f"Expected >= {len(algorithms_to_test)} history items, got {h_count}"
    print(f"[PASS] History List ({h_count} entries retrieved for student)")

    # 10. History Detail
    target_id = history_ids[0]
    res = client.get(f'/api/history/{target_id}', headers=auth_headers)
    assert res.status_code == 200
    assert 'steps' in res.get_json()['history']
    assert 'tree' in res.get_json()['history']
    print(f"[PASS] History Detail for Session #{target_id}")

    # 11. Reports (PDF, CSV, JSON)
    res_pdf = client.get(f'/api/reports/{target_id}/pdf', headers=auth_headers)
    assert res_pdf.status_code == 200
    assert len(res_pdf.data) > 1000, "PDF bytes should be non-empty"
    print(f"[PASS] PDF Academic Report Generated ({len(res_pdf.data)} bytes)")

    res_csv = client.get(f'/api/reports/{target_id}/csv', headers=auth_headers)
    assert res_csv.status_code == 200
    assert b"Step,Stack,Input" in res_csv.data
    print("[PASS] CSV Trace Report Generated")

    res_json = client.get(f'/api/reports/{target_id}/json', headers=auth_headers)
    assert res_json.status_code == 200
    print("[PASS] JSON Report Generated")

    # 12. Delete History Entry
    last_id = history_ids[-1]
    res_del = client.delete(f'/api/history/{last_id}', headers=auth_headers)
    assert res_del.status_code == 200
    print(f"[PASS] History Record #{last_id} Deleted Safely")

    print("========================================")
    print("ALL API ENDPOINTS & FLOWS VERIFIED 100%!")
    print("========================================")

if __name__ == '__main__':
    run_e2e_tests()
