import React, { useState } from 'react';
import { BookOpen, Cpu, CheckCircle2, ChevronRight, Terminal, Sparkles } from 'lucide-react';

export default function Documentation() {
  const [selectedTopic, setSelectedTopic] = useState('ll1');

  const topics = [
    { id: 'll1', title: '1. LL(1) Predictive Parser' },
    { id: 'lr0', title: '2. LR(0) Parser' },
    { id: 'slr1', title: '3. SLR(1) Parser' },
    { id: 'lr1', title: '4. Canonical LR(1) Parser' },
    { id: 'lalr', title: '5. LALR(1) Parser' },
    { id: 'operator', title: '6. Operator Precedence Parser' },
    { id: 'shift_reduce', title: '7. Shift-Reduce Parser' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-2 border-b border-gray-800">
        <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-blue-500" />
          Compiler Design Parsing Documentation & Theory
        </h2>
        <p className="text-xs text-gray-400 mt-1">
          In-depth educational reference on all 7 parsing techniques, mathematical closures, and parsing table construction principles.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Navigation Sidebar (4 cols) */}
        <div className="lg:col-span-4 space-y-2">
          <div className="bg-[#1F2937] border border-gray-800 rounded-xl p-3 shadow-lg space-y-1">
            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider px-3 py-1 block">
              Algorithms
            </span>
            {topics.map((t) => (
              <button
                key={t.id}
                onClick={() => setSelectedTopic(t.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                  selectedTopic === t.id
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                    : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                }`}
              >
                <span>{t.title}</span>
                <ChevronRight className="w-3.5 h-3.5 opacity-60" />
              </button>
            ))}
          </div>

          <div className="bg-gradient-to-br from-blue-950/40 to-indigo-950/40 border border-blue-900/50 rounded-xl p-4 text-xs space-y-2">
            <span className="font-bold text-blue-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400" /> Academic Tip
            </span>
            <p className="text-gray-400 text-[11px] leading-relaxed">
              In exams and viva, bottom-up parsers are compared by their power:
              <b> LR(0) &lt; SLR(1) &lt; LALR(1) &lt; LR(1)</b>.
              LALR(1) preserves LR(1) core states with LR(0) table size!
            </p>
          </div>
        </div>

        {/* Topic Content Body (8 cols) */}
        <div className="lg:col-span-8 bg-[#1F2937] border border-gray-800 rounded-xl p-6 shadow-lg space-y-6 text-xs text-gray-300 leading-relaxed">
          {selectedTopic === 'll1' && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-white border-b border-gray-800 pb-2">
                LL(1) Predictive Parser (Top-Down)
              </h3>
              <p>
                <b>LL(1)</b> stands for <b>L</b>eft-to-right scanning of the input, constructing a <b>L</b>eftmost derivation,
                using <b>1</b> lookahead symbol. It operates deterministically using a predictive parsing table <code>M[A, a]</code> without backtracking.
              </p>

              <h4 className="font-bold text-sm text-blue-400 pt-2">Grammar Requirements:</h4>
              <ul className="list-disc pl-5 space-y-1.5 text-gray-300">
                <li><b>No Left Recursion:</b> Cannot contain immediate (<code>A -&gt; A α</code>) or indirect left recursion.</li>
                <li><b>Left Factored:</b> Alternatives cannot share common prefixes.</li>
                <li><b>FIRST-FIRST Disjointness:</b> For <code>A -&gt; α | β</code>, <code>FIRST(α) ∩ FIRST(β) = ∅</code>.</li>
                <li><b>FIRST-FOLLOW Disjointness:</b> If <code>α =&gt;* ε</code>, then <code>FIRST(β) ∩ FOLLOW(A) = ∅</code>.</li>
              </ul>

              <h4 className="font-bold text-sm text-blue-400 pt-2">Table Construction:</h4>
              <div className="p-3 bg-gray-950 rounded-lg border border-gray-800 font-mono text-[11px] space-y-1 text-emerald-400">
                <p>For each production A -&gt; α:</p>
                <p>1. For each terminal a in FIRST(α), add A -&gt; α to M[A, a].</p>
                <p>2. If ε in FIRST(α), for each terminal b in FOLLOW(A), add A -&gt; α to M[A, b].</p>
                <p>3. If ε in FIRST(α) and $ in FOLLOW(A), add A -&gt; α to M[A, $].</p>
              </div>
            </div>
          )}

          {selectedTopic === 'lr0' && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-white border-b border-gray-800 pb-2">
                LR(0) Parser (Canonical Collection)
              </h3>
              <p>
                <b>LR(0)</b> is the simplest bottom-up parser. It scans left-to-right, produces a rightmost derivation in reverse,
                and requires <b>0 lookahead symbols</b> to make reduction decisions.
              </p>

              <h4 className="font-bold text-sm text-blue-400 pt-2">Key Concepts:</h4>
              <ul className="list-disc pl-5 space-y-1.5 text-gray-300">
                <li><b>Augmented Grammar:</b> Introduce <code>S' -&gt; S</code> to define an unambiguous acceptance state.</li>
                <li><b>LR(0) Item:</b> A production with a dot <code>.</code> marking how much of RHS has been seen (e.g. <code>A -&gt; α . B β</code>).</li>
                <li><b>CLOSURE(I):</b> If <code>[A -&gt; α . B β] ∈ I</code>, add <code>[B -&gt; . γ]</code> for all productions of B.</li>
                <li><b>GOTO(I, X):</b> Closure of all items advanced by symbol X.</li>
                <li><b>Reduction Rule:</b> If <code>[A -&gt; α .] ∈ I_i</code>, place reduce action across <b>ALL terminals</b> in the table!</li>
              </ul>
            </div>
          )}

          {selectedTopic === 'slr1' && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-white border-b border-gray-800 pb-2">
                SLR(1) Parser (Simple LR)
              </h3>
              <p>
                <b>SLR(1)</b> uses the exact same canonical LR(0) states and item collection, but solves many LR(0) Shift/Reduce conflicts
                by consulting the <b>FOLLOW set</b> of the reduced non-terminal.
              </p>

              <h4 className="font-bold text-sm text-blue-400 pt-2">The Critical Reduction Rule:</h4>
              <div className="p-3 bg-gray-950 rounded-lg border border-gray-800 font-mono text-[11px] text-emerald-400">
                If [A -&gt; α .] ∈ State I_i, place ('reduce', A -&gt; α) ONLY in columns a where a ∈ FOLLOW(A)!
              </div>
              <p>
                If the current lookahead symbol is not in FOLLOW(A), a reduction to A cannot possibly be part of a valid derivation,
                so shifting or reporting error resolves the conflict!
              </p>
            </div>
          )}

          {selectedTopic === 'lr1' && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-white border-b border-gray-800 pb-2">
                Canonical LR(1) Parser
              </h3>
              <p>
                <b>Canonical LR(1)</b> is the most powerful deterministic bottom-up parser.
                Each LR(1) item carries an explicit lookahead terminal: <code>[A -&gt; α . β, a]</code>.
              </p>

              <h4 className="font-bold text-sm text-blue-400 pt-2">Lookahead Propagation during Closure:</h4>
              <div className="p-3 bg-gray-950 rounded-lg border border-gray-800 font-mono text-[11px] text-emerald-400">
                When [A -&gt; α . B β, a] is in closure:<br />
                For each B -&gt; γ and each b ∈ FIRST(β a), add [B -&gt; . γ, b]!
              </div>
              <p>
                Because lookahead symbols are split across distinct states, Canonical LR(1) generates more states than LR(0),
                but avoids virtually all non-ambiguous conflicts.
              </p>
            </div>
          )}

          {selectedTopic === 'lalr' && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-white border-b border-gray-800 pb-2">
                LALR(1) Parser (Look-Ahead LR)
              </h3>
              <p>
                <b>LALR(1)</b> combines the power of LR(1) lookaheads with the compact size of LR(0) state machines.
                Used by production parser generators like <b>Yacc</b> and <b>Bison</b>.
              </p>

              <h4 className="font-bold text-sm text-blue-400 pt-2">Merging Principle:</h4>
              <p>
                Any two LR(1) states having the exact same <b>LR(0) core</b> (same productions and dot positions, differing only in lookahead sets)
                are merged into a single state by taking the union of their lookahead sets.
              </p>
              <ul className="list-disc pl-5 space-y-1 text-gray-300">
                <li>Number of states in LALR(1) equals number of states in LR(0).</li>
                <li>Merging cannot introduce new Shift/Reduce conflicts if LR(1) was conflict-free.</li>
                <li>May rarely introduce Reduce/Reduce conflicts in ambiguous grammars.</li>
              </ul>
            </div>
          )}

          {selectedTopic === 'operator' && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-white border-b border-gray-800 pb-2">
                Operator Precedence Parser
              </h3>
              <p>
                <b>Operator Precedence Parsing</b> is a bottom-up technique for operator grammars where productions define mathematical operators.
              </p>

              <h4 className="font-bold text-sm text-blue-400 pt-2">Operator Grammar Constraints:</h4>
              <ul className="list-disc pl-5 space-y-1 text-gray-300">
                <li>No production can derive the empty string: <code>A -&gt; ε</code> is strictly forbidden.</li>
                <li>No two non-terminals may appear adjacent on any RHS: <code>A -&gt; ... B C ...</code> is forbidden.</li>
              </ul>

              <h4 className="font-bold text-sm text-blue-400 pt-2">Precedence Relations:</h4>
              <div className="p-3 bg-gray-950 rounded-lg border border-gray-800 font-mono text-[11px] space-y-1 text-emerald-400">
                <p>• a &lt; b: terminal 'a' yields precedence to 'b' (Shift 'b')</p>
                <p>• a = b: 'a' and 'b' have equal precedence (e.g. matched parentheses)</p>
                <p>• a &gt; b: 'a' takes precedence over 'b' (Reduce handle on stack)</p>
              </div>
            </div>
          )}

          {selectedTopic === 'shift_reduce' && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-white border-b border-gray-800 pb-2">
                General Shift-Reduce Parser
              </h3>
              <p>
                <b>Shift-Reduce</b> is the foundational strategy for all bottom-up parsers.
                It maintains an internal stack and processes the input stream token by token.
              </p>

              <h4 className="font-bold text-sm text-blue-400 pt-2">The Four Fundamental Operations:</h4>
              <ul className="list-disc pl-5 space-y-1.5 text-gray-300">
                <li><b>Shift:</b> Push the next input terminal onto the stack.</li>
                <li><b>Reduce:</b> Identify a substring at the top of the stack matching a production RHS (the <i>handle</i>) and replace it with the non-terminal LHS.</li>
                <li><b>Accept:</b> When the stack contains only the start symbol and the input is exhausted (<code>$</code>).</li>
                <li><b>Error:</b> When neither shift nor reduce can proceed.</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
