# ParserViz – Interactive Compiler Design Parsing Visualizer

> **Understand Parsing. Visualize Every Step.**

**ParserViz** is a responsive full-stack web application designed for Computer Science undergraduate and graduate students to master the syntax analysis phase of compilers. It features seven distinct parsing algorithms implemented from actual compiler design principles, interactive vertical stack animations, D3.js parse trees, DFA state closures, file/OCR uploads, personal student history, and downloadable academic PDF reports.

---

## 🌟 Key Features

### 1. Seven Distinct Parsing Engines
Unlike toy demonstrators that reuse the same parsing routine, ParserViz implements seven independent compiler algorithms:
1. **LL(1) Predictive Parser**: FIRST and FOLLOW sets, predictive parsing table $M[A, a]$, and top-down expansion tree.
2. **LR(0) Parser**: Augmented grammar, LR(0) items, mathematical $\text{CLOSURE}$ and $\text{GOTO}$, canonical collection, DFA state graph, and pure LR(0) ACTION/GOTO tables.
3. **Canonical LR(1) Parser**: LR(1) items with lookahead tokens, suffix FIRST closure calculations, and full deterministic power.
4. **SLR(1) Parser**: LR(0) item collection with FOLLOW-guided reductions, eliminating shift/reduce conflicts.
5. **LALR(1) Parser**: LR(1) state generation, grouping of states with identical LR(0) cores, lookahead set merging, and compact table construction.
6. **Operator Precedence Parser**: Operator grammar validation, $\text{FIRSTVT}$ and $\text{LASTVT}$ sets, $<, =, >$ precedence relations matrix, and handle detection.
7. **Shift-Reduce Parser**: General bottom-up parsing demonstration with shift, reduce, handle identification, ambiguity/conflict logging, and acceptance.

### 2. Interactive Parse Stack Visualizer
- Animated vertical stack visualizer distinguishing Terminals, Non-Terminals, Stack Top, and State IDs.
- Full playback controls: **Play**, **Pause**, **Previous Step**, **Next Step**, **Reset**, **Speed Control** (0.6x to 5.0x), and **Jump-to-Step** scrubber.
- Synchronized parsing trace table: click any row to jump directly to that step in the derivation.

### 3. Interactive Parse Tree Visualizer (D3.js / SVG)
- Hierarchical tree constructed directly from the actual derivations (top-down expansions for LL(1); bottom-up subtree reductions for LR parsers).
- Interactive **Zoom In/Out**, **Pan**, **Fit to Screen**, and **Reset**.
- Node inspection modal displaying symbols, types, step number, and applied CFG production rule.
- Direct **SVG Export** for project submissions and presentation slides.

### 4. Grammar Analysis Engine & Auto-Transformations
- Comprehensive grammar validation: non-terminal and terminal identification, start symbol inference, unreachable symbol detection, and undefined symbols.
- **Left Recursion Detection** (immediate & indirect) with **One-Click Left Recursion Elimination**.
- **Left Factoring Analysis** with **One-Click Left Factoring Transformation**.
- Operator grammar constraints validator.

### 5. Multi-Format Document & Photo Upload (with OCR)
- Drag-and-drop file upload for input strings and grammar rules.
- Supports **Plain Text (`.txt`)**, **PDF Assignments (`.pdf`)**, **Word Documents (`.docx`)**, and **Photos (`.png`, `.jpg`, `.jpeg`)**.
- Integrated OCR extraction with side-by-side preview and student confirmation before parsing.

### 6. Student Authentication & Session History
- Dedicated student registration and login identified by **Student Code** (e.g., `CS2026001`).
- Secure password hashing (`werkzeug.security`) and bearer token management.
- Complete private history: search, filter by algorithm or acceptance status, sort, reopen previous sessions, or delete.

### 7. Downloadable Academic Lab Reports
- **Official Academic PDF Report** generated via ReportLab containing student details, CFG grammar, analysis, stack trace, and AST tree summary.
- **CSV Export** for spreadsheet trace analysis.
- **JSON Data Export** for machine-readable AST nodes and state transitions.

---

## 🛠 Technology Stack

### Frontend
- **Framework**: React.js (Vite)
- **Styling**: Tailwind CSS v4 (Dark Theme palette: `#0B1120`, `#111827`, `#1F2937`, `#3B82F6`)
- **Icons**: Lucide React
- **Routing**: React Router v7
- **Visualizations**: D3.js & SVG
- **Animations**: Framer Motion & CSS keyframe transitions
- **HTTP Client**: Axios

### Backend
- **Framework**: Python 3.13 / Flask
- **CORS**: Flask-CORS
- **Database**: SQLite with SQLAlchemy ORM
- **Security**: Werkzeug password hashing, HMAC SHA-256 tokens
- **PDF Generation**: ReportLab
- **Document Extraction**: PyMuPDF (`fitz`), `python-docx`
- **OCR Engine**: Pytesseract & Pillow (PIL)

---

## 📂 Project Structure

```
ParserViz/
├── backend/
│   ├── app.py                      # Flask Application Entrypoint & Health Check
│   ├── config.py                   # Configuration & Database URI
│   ├── extensions.py               # SQLAlchemy & CORS Extensions
│   ├── requirements.txt            # Python Dependencies
│   ├── database/
│   │   ├── db.py                   # Database Initialization
│   │   └── models.py               # Student, ParsingHistory, ParsingStep, ParseTree
│   ├── parser/
│   │   ├── grammar_processor.py    # Grammar, Production, and Tokenizer
│   │   ├── grammar_validator.py    # Left-Recursion, Operator CFG, Compatibility
│   │   ├── grammar_transformer.py  # Left Recursion Elimination & Left Factoring
│   │   ├── first_follow.py         # FIRST and FOLLOW Mathematical Engine
│   │   ├── parse_tree_builder.py   # Hierarchical Tree Node Generator
│   │   ├── ll1_parser.py           # LL(1) Predictive Parser
│   │   ├── lr0_parser.py           # LR(0) Parser & Canonical Collection
│   │   ├── lr1_parser.py           # Canonical LR(1) Parser with Lookaheads
│   │   ├── slr1_parser.py          # SLR(1) Parser with FOLLOW Reductions
│   │   ├── lalr_parser.py          # LALR(1) Parser with Core-State Merging
│   │   ├── operator_precedence_parser.py # FIRSTVT/LASTVT & Relations Matrix
│   │   └── shift_reduce_parser.py  # General Shift-Reduce with Conflict Detection
│   ├── routes/
│   │   ├── auth_routes.py          # Register, Login, Me, Token Auth
│   │   ├── grammar_routes.py       # Validate, Analyze, First-Follow, Transform
│   │   ├── parser_routes.py        # Execute All 7 Parsers & Auto-Save
│   │   ├── upload_routes.py        # Document & Image OCR Extraction
│   │   ├── history_routes.py       # Filter, Search, Reopen, Delete History
│   │   └── report_routes.py        # PDF, CSV, and JSON Download Endpoints
│   ├── services/
│   │   ├── file_extractor.py       # TXT, PDF, DOCX text extractor
│   │   ├── ocr_service.py          # Image OCR with Tesseract & PIL
│   │   ├── history_service.py      # Database Session Persistence
│   │   └── report_generator.py     # ReportLab PDF & CSV Generator
│   └── tests/
│       ├── test_parsers.py         # Algorithm Unit Test Suite
│       └── test_e2e_api.py         # Full REST API Integration Test Suite
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.jsx          # Breadcrumbs, User Badge, Quick Actions
│   │   │   ├── Sidebar.jsx         # Navigation Bar with Active Indicators
│   │   │   ├── Footer.jsx          # Academic Branding
│   │   │   ├── StackVisualizer.jsx # Animated Stack & Step Scrubber
│   │   │   ├── ParseTreeVisualizer.jsx # Interactive D3.js/SVG Tree
│   │   │   ├── ParsingTable.jsx    # Tables & DFA State Closures
│   │   │   ├── FileUploader.jsx    # Drag-and-Drop Document/OCR Uploader
│   │   │   ├── GrammarEditor.jsx   # Monospaced CFG Editor & Presets
│   │   │   ├── InputEditor.jsx     # Input String Editor & Samples
│   │   │   └── AlgorithmSelector.jsx # Algorithm Picker & Requirements
│   │   ├── pages/
│   │   │   ├── Login.jsx           # Split-Screen Student Login
│   │   │   ├── Register.jsx        # Student Registration
│   │   │   ├── Dashboard.jsx       # Student Analytics Dashboard
│   │   │   ├── InputConfiguration.jsx # CFG & Input Editor Page
│   │   │   ├── StackOperations.jsx # Interactive Stack Page
│   │   │   ├── ParseTree.jsx       # Dedicated Parse Tree Page
│   │   │   ├── GrammarAnalysis.jsx # Grammar Properties Analysis
│   │   │   ├── ParsingTables.jsx   # DFA States & Tables Matrix
│   │   │   ├── History.jsx         # Searchable History Table
│   │   │   ├── HistoryDetails.jsx  # Detailed History Review
│   │   │   ├── Reports.jsx         # Download Center (PDF, CSV, JSON)
│   │   │   ├── Documentation.jsx   # Compiler Theory Handbook
│   │   │   └── Settings.jsx        # Student Profile & Preferences
│   │   ├── context/
│   │   │   ├── AuthContext.jsx     # Authentication Context
│   │   │   └── ParsingContext.jsx  # Active Session & Presets Context
│   │   ├── services/
│   │   │   ├── api.js              # Axios with Bearer Interceptor
│   │   │   ├── authService.js      # Auth API Client
│   │   │   ├── parserService.js    # Parser & Grammar Client
│   │   │   └── historyService.js   # History & Download Client
│   │   ├── App.jsx                 # Routing & Protected Layout
│   │   ├── index.css               # Tailwind CSS & Theme Styles
│   │   └── main.jsx                # Application Root
│   ├── vite.config.js              # Vite & API Proxy Configuration
│   └── package.json                # Frontend Dependencies
└── documentation/
    ├── USER_GUIDE.md               # Complete Student Walkthrough
    ├── ALGORITHMS_GUIDE.md         # Compiler Design Theory & Formulas
    └── API_SPEC.md                 # REST API Specifications
```

---

## 🚀 How to Run the Application

### 1. Start the Flask Backend Server
Open a terminal in `backend/`:
```bash
cd backend
python app.py
```
The backend starts at `http://127.0.0.1:5000` with the SQLite database initialized.

### 2. Start the React Frontend Development Server
Open a second terminal in `frontend/`:
```bash
cd frontend
npm run dev
```
The frontend starts at `http://localhost:3000` (or `http://localhost:5173`), proxying `/api` requests to Flask.

---

## 🧪 Running the Test Suites

ParserViz includes two automated test suites:

### 1. Algorithm Test Suite
Verifies all 7 compiler parsing algorithms, left-recursion elimination, conflict detection, and parse tree generation:
```bash
python backend/tests/test_parsers.py
```

### 2. Full-Stack API Integration Test
Tests all REST API endpoints, JWT token authentication, file uploads, history persistence, and PDF report creation:
```bash
python backend/tests/test_e2e_api.py
```

---

## 🎓 Academic Credit & Citation
Designed as an educational compiler visualization platform for Computer Science & Engineering degree courses (Compiler Design, Syntax Analysis, Formal Languages & Automata Theory). Built in accordance with Alfred V. Aho, Monica S. Lam, Ravi Sethi, and Jeffrey D. Ullman (*Compilers: Principles, Techniques, and Tools* – Dragon Book).
