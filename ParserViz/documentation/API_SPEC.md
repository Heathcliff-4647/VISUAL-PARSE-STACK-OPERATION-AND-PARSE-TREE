# ParserViz – REST API Specification

Base URL: `http://127.0.0.1:5000/api`

---

## 1. Authentication Endpoints

### Register Student
`POST /api/auth/register`
- **Request Body**:
  ```json
  {
    "full_name": "Alan Turing",
    "student_code": "CS2026001",
    "password": "securepassword",
    "confirm_password": "securepassword"
  }
  ```
- **Response (201 Created)**:
  ```json
  {
    "message": "Registration successful!",
    "token": "<JWT_TOKEN>",
    "student": { "id": 1, "full_name": "Alan Turing", "student_code": "CS2026001" }
  }
  ```

### Student Login
`POST /api/auth/login`
- **Request Body**:
  ```json
  {
    "student_code": "CS2026001",
    "password": "securepassword"
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "message": "Login successful!",
    "token": "<JWT_TOKEN>",
    "student": { "id": 1, "full_name": "Alan Turing", "student_code": "CS2026001" }
  }
  ```

### Current Student & Dashboard Metrics
`GET /api/auth/me`
- **Headers**: `Authorization: Bearer <JWT_TOKEN>`
- **Response (200 OK)**:
  ```json
  {
    "student": { "id": 1, "full_name": "Alan Turing", "student_code": "CS2026001" },
    "stats": {
      "total_sessions": 12,
      "accepted_count": 10,
      "rejected_count": 2,
      "algorithms_count": 7
    }
  }
  ```

---

## 2. Grammar Endpoints

### Validate Grammar
`POST /api/grammar/validate`
- **Request Body**:
  ```json
  { "grammar": "E -> T E'\nE' -> + T E' | ε\nT -> F T'\nT' -> * F T' | ε\nF -> ( E ) | id" }
  ```

### Analyze Grammar Properties
`POST /api/grammar/analyze`
- Returns: non-terminals, terminals, unreachable symbols, left-recursion detection, left factoring, operator grammar checks, and algorithm compatibility.

### Transform Grammar
`POST /api/grammar/transform`
- **Request Body**:
  ```json
  {
    "grammar": "E -> E + T | T\nT -> id",
    "type": "left_recursion"
  }
  ```

---

## 3. Parsing Execution

### Execute Parser
`POST /api/parser/execute`
- **Headers** (Optional): `Authorization: Bearer <JWT_TOKEN>`
- **Request Body**:
  ```json
  {
    "algorithm": "ll1",
    "grammar": "E -> T E'\nE' -> + T E' | ε\nT -> F T'\nT' -> * F T' | ε\nF -> ( E ) | id",
    "input": "id + id * id",
    "start_symbol": "E"
  }
  ```
- **Response**:
  ```json
  {
    "success": true,
    "result": {
      "algorithm": "LL(1) Predictive Parser",
      "accepted": true,
      "total_steps": 17,
      "steps": [...],
      "parsing_table": {...},
      "parse_tree": {...},
      "history_id": 1
    }
  }
  ```

---

## 4. File Upload & OCR

### Upload Input Expression
`POST /api/upload/input`
- **Body**: Form-data with file (`.txt`, `.pdf`, `.docx`, `.png`, `.jpg`)
- **Response**: `{ "success": true, "extracted_text": "...", "filename": "..." }`

### Upload Grammar File
`POST /api/upload/grammar`
- **Body**: Form-data with file (`.txt`, `.pdf`, `.docx`, `.png`, `.jpg`)

---

## 5. History & Reports

### List History
`GET /api/history?search=id&algorithm=LL(1)&status=accepted&sort=newest`

### Get History Detail
`GET /api/history/:id`

### Download Reports
- `GET /api/reports/:id/pdf` (Official Academic PDF Report)
- `GET /api/reports/:id/csv` (Tabular CSV Trace)
- `GET /api/reports/:id/json` (Raw Session Data)
