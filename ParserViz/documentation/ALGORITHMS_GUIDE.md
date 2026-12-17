# ParserViz – Compiler Design Algorithms Guide

This document details the mathematical definitions, compiler design principles, and implementation logic powering the 7 parsing algorithms in **ParserViz**.

---

## 1. LL(1) Predictive Parser (Top-Down)

### Definition
LL(1) parsers construct a leftmost derivation of the input string without backtracking using a single lookahead token.

### Mathematics: FIRST and FOLLOW Sets
1. **FIRST(X)**:
   - If $X$ is a terminal, $\text{FIRST}(X) = \{X\}$.
   - If $X \to \varepsilon$, add $\varepsilon$ to $\text{FIRST}(X)$.
   - If $X \to Y_1 Y_2 \dots Y_k$, add all non-$\varepsilon$ symbols of $\text{FIRST}(Y_1)$. If $\varepsilon \in \text{FIRST}(Y_1)$, continue to $Y_2$, etc.
2. **FOLLOW(A)**:
   - Place $\$$ in $\text{FOLLOW}(S)$ where $S$ is the start symbol.
   - If $A \to \alpha B \beta$, add $(\text{FIRST}(\beta) \setminus \{\varepsilon\})$ to $\text{FOLLOW}(B)$.
   - If $A \to \alpha B$ or $A \to \alpha B \beta$ where $\varepsilon \in \text{FIRST}(\beta)$, add $\text{FOLLOW}(A)$ to $\text{FOLLOW}(B)$.

### Predictive Parsing Table Construction
For each production $A \to \alpha$:
- For each terminal $a \in \text{FIRST}(\alpha)$, add $A \to \alpha$ to $M[A, a]$.
- If $\varepsilon \in \text{FIRST}(\alpha)$, for each $b \in \text{FOLLOW}(A)$, add $A \to \alpha$ to $M[A, b]$.

---

## 2. LR(0) Parser (Bottom-Up)

### Definition
LR(0) parses input from left to right, building a rightmost derivation in reverse using zero lookaheads for reduction decisions.

### Augmented Grammar & LR(0) Items
- Add rule $S' \to S$.
- An item is a production with a dot: $[A \to \alpha \cdot \beta]$.
- $\text{CLOSURE}(I)$:
  If $[A \to \alpha \cdot B \beta] \in I$, add $[B \to \cdot \gamma]$ for all productions of $B$.
- $\text{GOTO}(I, X)$:
  $\text{CLOSURE}(\{ [A \to \alpha X \cdot \beta] \mid [A \to \alpha \cdot X \beta] \in I \})$.

### Table Construction
- If $[A \to \alpha \cdot a \beta] \in I_i$ and $\text{GOTO}(I_i, a) = I_j$, set $\text{ACTION}[i, a] = \text{shift } j$.
- If $[A \to \alpha \cdot] \in I_i$ ($A \ne S'$), set $\text{ACTION}[i, a] = \text{reduce } A \to \alpha$ for **all terminals** $a$ and $\$$.
- If $[S' \to S \cdot] \in I_i$, set $\text{ACTION}[i, \$] = \text{accept}$.

---

## 3. SLR(1) Parser (Simple LR)

### Resolving LR(0) Conflicts with FOLLOW Sets
Pure LR(0) creates conflicts when reductions are placed unconditionally across all terminals.
SLR(1) solves this by placing reductions **strictly into the FOLLOW set of the LHS non-terminal**:
$$\text{If } [A \to \alpha \cdot] \in I_i, \quad \text{ACTION}[i, a] = \text{reduce } A \to \alpha \quad \forall a \in \text{FOLLOW}(A)$$

---

## 4. Canonical LR(1) Parser

### Definition
Canonical LR(1) items carry an explicit lookahead terminal:
$$[A \to \alpha \cdot \beta, \quad a]$$
where $a \in T \cup \{\$\}$.

### LR(1) Closure
If $[A \to \alpha \cdot B \beta, \quad a] \in I$:
For each rule $B \to \gamma$ and each $b \in \text{FIRST}(\beta a)$, add:
$$[B \to \cdot \gamma, \quad b]$$
Reductions occur **only** when the lookahead matches $a$, granting maximum deterministic parsing power.

---

## 5. LALR(1) Parser (Look-Ahead LR)

### State Merging
Canonical LR(1) often produces hundreds of states with identical "cores" (productions and dot positions) that differ only in lookahead sets.
LALR(1) merges states with identical cores:
$$\text{Core}([A \to \alpha \cdot \beta, a]) = [A \to \alpha \cdot \beta]$$
When states $I_j$ and $I_k$ share identical cores, they are combined into a single merged state $I_{jk}$, taking the union of their lookaheads.
LALR(1) retains the compact size of LR(0) while preserving most of LR(1)'s conflict-free grammar power.

---

## 6. Operator Precedence Parser

### Operator Grammar Restrictions
1. No production derives $\varepsilon$ ($A \to \varepsilon$ forbidden).
2. No two adjacent non-terminals on any RHS ($A \to \dots B C \dots$ forbidden).

### Precedence Relations ($<, =, >$)
- $a = b$ if $A \to \dots a b \dots$ or $A \to \dots a B b \dots$
- $a < b$ if $A \to \dots a B \dots$ and $b \in \text{FIRSTVT}(B)$
- $a > b$ if $A \to \dots B b \dots$ and $a \in \text{LASTVT}(B)$
- Boundary: $\$ < a$ for $a \in \text{FIRSTVT}(S)$ and $b > \$$ for $b \in \text{LASTVT}(S)$.

---

## 7. Shift-Reduce Parser

### Architecture
General Shift-Reduce parsing maintains a stack and input buffer, repeatedly performing:
1. **Shift**: Push the current input token onto the stack.
2. **Reduce**: When a suffix of the stack matches a production RHS (the handle), replace it with the LHS.
3. **Accept**: Stack holds start symbol $S$ and input is empty.
4. **Error**: Neither shift nor reduce can validly proceed.
ParserViz uses an eager longest-match reduction strategy with lookahead compatibility and flags shift/reduce and reduce/reduce ambiguities explicitly.
