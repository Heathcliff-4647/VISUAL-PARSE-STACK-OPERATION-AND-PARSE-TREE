# ParserViz – Student User Guide

Welcome to **ParserViz**, the interactive Compiler Design parsing visualizer application created to help Computer Science students master the syntax analysis phase of compilers.

---

## 1. Quick Start Guide

### Step 1: Registration and Authentication
1. Open the application in your browser. Unauthenticated visitors are automatically directed to the **Login** screen.
2. If this is your first visit, click **Create an Account** to register.
3. Enter:
   - **Full Name**: e.g., `John Doe`
   - **Student Code**: e.g., `CS2026001` (Your unique academic identifier)
   - **Password**: At least 6 characters
4. Once registered, log in using your Student Code and Password.

---

### Step 2: Student Dashboard
Upon signing in, you will land on the **Student Dashboard**:
- **Summary Metrics**: View total sessions executed, accepted vs. rejected derivations, and active parsers.
- **Quick Actions**: Rapidly launch a new parsing session, view previous history, or consult the handbook.
- **Recent Activity**: Inspect recently executed parsing operations with immediate links to view their trees and stack operations.
- **Algorithm Exploration**: Browse the 7 available parser architectures and click **Load Preset & Test** on any algorithm.

---

### Step 3: Input and Grammar Configuration
Click **Start New Parsing** from the sidebar or header to open the configuration editor.

1. **Grammar Production Rules Editor**:
   - Enter your Context-Free Grammar (CFG) rules in standard BNF format:
     ```
     E -> T E'
     E' -> + T E' | ε
     T -> F T'
     T' -> * F T' | ε
     F -> ( E ) | id
     ```
   - Epsilon (empty string) can be written as `ε`, `eps`, or `epsilon`.
   - Set the **Start Symbol** (defaults to the LHS of the first rule, e.g., `E`).
   - Click **Validate Syntax** to check for CFG well-formedness.
   - Click **Eliminate Left Recursion** or **Left Factor** to automatically transform grammars for LL(1) compatibility.

2. **Input String Editor**:
   - Type the target expression to parse, e.g., `id + id * id` or `( id + id ) * id`.
   - Click sample expression pills to quickly test classic patterns.

3. **File & Image Upload (with OCR)**:
   - Click **Upload Document or Photo (OCR)** to open drag-and-drop areas.
   - Upload text files (`.txt`), PDF assignments (`.pdf`), Word documents (`.docx`), or camera photos (`.png`, `.jpg`).
   - OCR automatically extracts printed grammar or strings for review and confirmation before parsing.

4. **Select Parsing Algorithm**:
   - Choose one of the 7 supported algorithms:
     1. LL(1) Predictive Parser
     2. LR(0) Parser
     3. Canonical LR(1) Parser
     4. SLR(1) Parser
     5. LALR(1) Parser
     6. Operator Precedence Parser
     7. Shift-Reduce Parser
   - Click **Start Parsing & Generate Visualization**.

---

### Step 4: Interactive Stack Operations Visualizer
Once execution completes, you are taken to the **Stack Operations** page:
- **Playback Controls**:
  - **Play / Pause**: Automatically step through derivations at your chosen speed.
  - **Previous (`<`) / Next (`>`)**: Step through operations manually.
  - **Reset (`<<`)**: Return to step 1.
  - **Speed Selector**: Adjust playback speed from 0.6x (Slow) to 5.0x (Rapid).
  - **Step Slider**: Jump immediately to any step in the derivation.
- **Vertical Stack Graphics**:
  - Distinguishes Terminals (Cyan), Non-Terminals (Blue), and States (Gray).
  - Stack top is highlighted in Amber with an upward indicator.
- **Trace Table**:
  - Displays Step, Stack symbols, Remaining Input, Action taken, and Applied Production Rule.
  - Clicking any row synchronizes the visualizer to that exact step!

---

### Step 5: Interactive Parse Tree Visualizer
Click **Parse Tree View**:
- Rendered using D3.js and SVG.
- **Zoom & Pan**: Drag to pan across large trees; use `+` / `-` buttons or mouse wheel to zoom.
- **Fit & Reset**: Re-center the tree with one click.
- **Node Inspection**: Click any node to see its symbol, whether it is a terminal or non-terminal, step number, and expansion rule.
- **Export**: Click **Export SVG** to download the vector tree graphic for project slides or lab reports.

---

### Step 6: Parsing Tables & DFA State Closures
Click **Parsing Tables**:
- **Table Matrix**:
  - For LL(1): Shows `M[A, a]` predictive table.
  - For LR(0), LR(1), SLR(1), LALR(1): Shows ACTION & GOTO tables with `sj` (shift to state j), `rk` (reduce by rule k), and `acc` (accept).
  - For Operator Precedence: Shows the `<, =, >` precedence relation table.
- **DFA State Items**:
  - Displays all canonical item sets with dot positions (`.`), lookahead sets, and outgoing transition edges.
- **FIRST & FOLLOW Sets**:
  - Inspect mathematical FIRST and FOLLOW sets for non-terminals.

---

### Step 7: History & Reports
- **Personal History**: Every parsing operation is automatically saved to your private database record.
- **Filter & Search**: Search by input expression, filter by algorithm or acceptance status.
- **Download Reports**:
  - **Academic PDF Report**: Complete laboratory report with student code, grammar, tables, stack trace, and AST tree summary.
  - **CSV Export**: Spreadsheet trace table.
  - **JSON Data**: Raw AST tree and state transitions.
