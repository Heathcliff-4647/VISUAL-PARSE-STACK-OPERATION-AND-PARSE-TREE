import React, { useState, useEffect } from 'react';
import {
  GitBranch,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Wand2,
  RefreshCw,
  Loader2,
  Info,
  Check
} from 'lucide-react';
import { useParsing } from '../context/ParsingContext';
import { parserService } from '../services/parserService';

export default function GrammarAnalysis() {
  const { grammar, setGrammar, startSymbol } = useParsing();

  const [analysis, setAnalysis] = useState(null);
  const [firstFollow, setFirstFollow] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [transformNotice, setTransformNotice] = useState(null);

  const fetchAnalysis = async () => {
    if (!grammar.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const data = await parserService.analyzeGrammar(grammar, startSymbol);
      if (data.success) {
        setAnalysis(data.analysis);
        setFirstFollow(data.first_follow);
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalysis();
  }, [grammar, startSymbol]);

  const handleApplyTransform = async (type) => {
    try {
      const res = await parserService.transformGrammar(grammar, type);
      if (res.success && res.transformation) {
        const trans = res.transformation;
        if (trans.changes_made) {
          setGrammar(trans.transformed_grammar);
          setTransformNotice({
            type: 'success',
            title: type === 'left_recursion' ? 'Left Recursion Eliminated!' : 'Left Factored!',
            reason: trans.reason,
            details: trans.details,
          });
        } else {
          setTransformNotice({
            type: 'info',
            title: 'No Transformation Needed',
            reason: trans.reason,
          });
        }
      }
    } catch (err) {
      setTransformNotice({
        type: 'error',
        title: 'Transformation Error',
        reason: err.response?.data?.error || err.message,
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-gray-800">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <GitBranch className="w-5 h-5 text-blue-500" />
            Grammar Analysis Engine
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            Examines Context-Free Grammar properties, reachability, left recursion, and algorithm compatibility.
          </p>
        </div>

        <button
          onClick={fetchAnalysis}
          disabled={loading}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-semibold border border-gray-700 transition-colors cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-blue-400' : ''}`} />
          <span>Re-analyze</span>
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-950/60 border border-red-800/80 rounded-xl text-xs text-red-300">
          {error}
        </div>
      )}

      {/* Transformation Notice */}
      {transformNotice && (
        <div
          className={`p-4 rounded-xl text-xs border ${
            transformNotice.type === 'success'
              ? 'bg-emerald-950/50 border-emerald-800/70 text-emerald-200'
              : 'bg-blue-950/50 border-blue-800/70 text-blue-200'
          }`}
        >
          <div className="flex items-center justify-between font-bold">
            <span>{transformNotice.title}</span>
            <button onClick={() => setTransformNotice(null)} className="text-gray-400 hover:text-white">✕</button>
          </div>
          <p className="mt-1 text-gray-300">{transformNotice.reason}</p>
          {transformNotice.details && (
            <ul className="list-disc pl-5 mt-2 space-y-0.5 text-gray-400 font-mono">
              {transformNotice.details.map((d, i) => (
                <li key={i}>{d}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {loading && !analysis ? (
        <div className="p-12 text-center text-gray-400 flex flex-col items-center gap-2">
          <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
          <span className="text-xs">Analyzing grammar properties...</span>
        </div>
      ) : analysis ? (
        <div className="space-y-6">
          {/* Symbols Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-[#1F2937] border border-gray-800 rounded-xl p-4 shadow-lg">
              <span className="text-xs text-gray-400 uppercase tracking-wider block mb-1">Start Symbol</span>
              <span className="text-xl font-bold font-mono text-blue-400">{analysis.start_symbol}</span>
            </div>

            <div className="bg-[#1F2937] border border-gray-800 rounded-xl p-4 shadow-lg">
              <span className="text-xs text-gray-400 uppercase tracking-wider block mb-1">Non-Terminals ({analysis.non_terminals.length})</span>
              <span className="text-sm font-bold font-mono text-purple-300 truncate block">
                {analysis.non_terminals.join(', ')}
              </span>
            </div>

            <div className="bg-[#1F2937] border border-gray-800 rounded-xl p-4 shadow-lg">
              <span className="text-xs text-gray-400 uppercase tracking-wider block mb-1">Terminals ({analysis.terminals.length})</span>
              <span className="text-sm font-bold font-mono text-emerald-300 truncate block">
                {analysis.terminals.join(', ')}
              </span>
            </div>

            <div className="bg-[#1F2937] border border-gray-800 rounded-xl p-4 shadow-lg">
              <span className="text-xs text-gray-400 uppercase tracking-wider block mb-1">Epsilon Rules</span>
              <span className="text-sm font-bold font-mono text-amber-400">
                {analysis.has_epsilon_productions ? `${analysis.epsilon_productions.length} Rules` : 'None'}
              </span>
            </div>
          </div>

          {/* Deep Checks: Left Recursion, Left Factoring, Operator Grammar */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left Recursion Card */}
            <div className="bg-[#1F2937] border border-gray-800 rounded-xl p-5 shadow-lg space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-gray-800">
                <h4 className="font-semibold text-sm text-gray-200">Left Recursion Analysis</h4>
                {analysis.left_recursion.is_left_recursive ? (
                  <span className="px-2.5 py-0.5 rounded-full bg-red-950/80 border border-red-800 text-red-400 text-xs font-semibold flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> Present
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-800 text-emerald-400 text-xs font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> None
                  </span>
                )}
              </div>

              {analysis.left_recursion.is_left_recursive ? (
                <div className="space-y-3">
                  <p className="text-xs text-red-300">
                    Left recursion found! Top-down LL(1) parsers cannot terminate with left recursion.
                  </p>
                  {analysis.left_recursion.immediate.length > 0 && (
                    <div className="p-2.5 bg-gray-900 rounded font-mono text-xs text-red-400 space-y-1">
                      <span className="font-bold text-gray-300 font-sans block text-[11px]">Immediate:</span>
                      {analysis.left_recursion.immediate.map((r, i) => (
                        <div key={i}>{r}</div>
                      ))}
                    </div>
                  )}
                  <button
                    onClick={() => handleApplyTransform('left_recursion')}
                    className="w-full py-2 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-indigo-600/30"
                  >
                    <Wand2 className="w-4 h-4" />
                    <span>Eliminate Left Recursion Now</span>
                  </button>
                </div>
              ) : (
                <p className="text-xs text-gray-400">
                  No immediate or indirect left recursion detected. Grammar allows safe top-down descent.
                </p>
              )}
            </div>

            {/* Left Factoring Card */}
            <div className="bg-[#1F2937] border border-gray-800 rounded-xl p-5 shadow-lg space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-gray-800">
                <h4 className="font-semibold text-sm text-gray-200">Left Factoring Analysis</h4>
                {analysis.left_factoring.needed ? (
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-950/80 border border-amber-800 text-amber-400 text-xs font-semibold flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> Required
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-800 text-emerald-400 text-xs font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Factored
                  </span>
                )}
              </div>

              {analysis.left_factoring.needed ? (
                <div className="space-y-3">
                  <p className="text-xs text-amber-300">
                    Common prefixes detected across alternatives. Left factoring needed for deterministic choice.
                  </p>
                  <button
                    onClick={() => handleApplyTransform('left_factoring')}
                    className="w-full py-2 px-4 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-purple-600/30"
                  >
                    <Wand2 className="w-4 h-4" />
                    <span>Apply Left Factoring Now</span>
                  </button>
                </div>
              ) : (
                <p className="text-xs text-gray-400">
                  No productions share common leading prefixes. Alternatives are distinct.
                </p>
              )}
            </div>

            {/* Operator Grammar Check */}
            <div className="bg-[#1F2937] border border-gray-800 rounded-xl p-5 shadow-lg space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-gray-800">
                <h4 className="font-semibold text-sm text-gray-200">Operator Grammar Validity</h4>
                {analysis.operator_grammar.is_valid ? (
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-800 text-emerald-400 text-xs font-semibold">
                    Valid Operator CFG
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full bg-red-950/80 border border-red-800 text-red-400 text-xs font-semibold">
                    Violations
                  </span>
                )}
              </div>
              <ul className="text-xs space-y-1.5 text-gray-300">
                {analysis.operator_grammar.issues.length === 0 ? (
                  <li className="text-emerald-400">✓ No epsilon productions and no adjacent non-terminals.</li>
                ) : (
                  analysis.operator_grammar.issues.map((iss, i) => (
                    <li key={i} className="text-red-400 font-mono text-[11px]">• {iss}</li>
                  ))
                )}
              </ul>
            </div>

            {/* LL(1) Compatibility */}
            <div className="bg-[#1F2937] border border-gray-800 rounded-xl p-5 shadow-lg space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-gray-800">
                <h4 className="font-semibold text-sm text-gray-200">LL(1) Compatibility</h4>
                {analysis.algorithm_compatibility?.ll1?.compatible ? (
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-800 text-emerald-400 text-xs font-semibold">
                    LL(1) Compatible
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-950/80 border border-amber-800 text-amber-400 text-xs font-semibold">
                    Conflicts Present
                  </span>
                )}
              </div>
              <ul className="text-xs space-y-1 text-gray-300">
                {analysis.algorithm_compatibility?.ll1?.reasons.map((r, i) => (
                  <li key={i} className="text-amber-300 font-mono text-[11px]">• {r}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* FIRST & FOLLOW Preview */}
          {firstFollow && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-[#1F2937] border border-gray-800 rounded-xl p-5 shadow-lg space-y-2">
                <h4 className="font-semibold text-sm text-blue-400">FIRST Sets</h4>
                <div className="space-y-1.5 font-mono text-xs">
                  {Object.entries(firstFollow.first).map(([nt, s]) => (
                    <div key={nt} className="p-2 bg-gray-900 rounded border border-gray-800 flex justify-between">
                      <span className="font-bold text-gray-200">FIRST({nt})</span>
                      <span className="text-cyan-400">{`{ ${s.join(', ')} }`}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-[#1F2937] border border-gray-800 rounded-xl p-5 shadow-lg space-y-2">
                <h4 className="font-semibold text-sm text-purple-400">FOLLOW Sets</h4>
                <div className="space-y-1.5 font-mono text-xs">
                  {Object.entries(firstFollow.follow).map(([nt, s]) => (
                    <div key={nt} className="p-2 bg-gray-900 rounded border border-gray-800 flex justify-between">
                      <span className="font-bold text-gray-200">FOLLOW({nt})</span>
                      <span className="text-purple-400">{`{ ${s.join(', ')} }`}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
