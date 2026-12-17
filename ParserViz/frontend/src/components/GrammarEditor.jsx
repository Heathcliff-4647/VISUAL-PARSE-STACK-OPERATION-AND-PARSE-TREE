import React, { useState } from 'react';
import { Code2, Check, Sparkles, RefreshCw, Wand2, HelpCircle } from 'lucide-react';
import { useParsing, SAMPLE_GRAMMARS } from '../context/ParsingContext';
import { parserService } from '../services/parserService';

export default function GrammarEditor() {
  const { grammar, setGrammar, startSymbol, setStartSymbol, loadSample } = useParsing();
  const [validationState, setValidationState] = useState(null); // { valid: bool, message: str }
  const [transformNotice, setTransformNotice] = useState(null);

  const handleValidate = async () => {
    try {
      const res = await parserService.validateGrammar(grammar, startSymbol);
      if (res.valid) {
        setValidationState({
          valid: true,
          message: `Valid CFG! ${res.grammar.non_terminals.length} Non-terminals, ${res.grammar.terminals.length} Terminals.`,
        });
      }
    } catch (err) {
      setValidationState({
        valid: false,
        message: err.response?.data?.error || err.message || 'Grammar syntax error.',
      });
    }
  };

  const handleTransform = async (type) => {
    try {
      const res = await parserService.transformGrammar(grammar, type);
      if (res.success && res.transformation) {
        const trans = res.transformation;
        if (trans.changes_made) {
          setGrammar(trans.transformed_grammar);
          setTransformNotice({
            type: 'success',
            title: type === 'left_recursion' ? 'Left Recursion Eliminated!' : 'Left Factored!',
            details: trans.details,
            reason: trans.reason,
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
    <div className="bg-[#1F2937] border border-gray-800 rounded-xl p-5 shadow-lg space-y-4">
      {/* Editor Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gray-800">
        <div className="flex items-center gap-2">
          <Code2 className="w-5 h-5 text-blue-400" />
          <h3 className="font-semibold text-sm text-gray-200">Grammar Production Rules</h3>
        </div>

        {/* Start Symbol Config */}
        <div className="flex items-center gap-2 text-xs">
          <span className="text-gray-400 font-medium">Start Symbol:</span>
          <input
            type="text"
            value={startSymbol}
            onChange={(e) => setStartSymbol(e.target.value.trim())}
            placeholder="e.g. E or S"
            className="w-16 bg-gray-900 border border-gray-700 rounded px-2 py-1 text-center font-mono font-bold text-blue-400 focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {/* Preset Buttons */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-gray-400 flex items-center gap-1 font-medium">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Load Preset:
        </span>
        {Object.entries(SAMPLE_GRAMMARS).map(([key, sample]) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              loadSample(key);
              setValidationState(null);
              setTransformNotice(null);
            }}
            className="px-2.5 py-1 rounded-md bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-300 text-xs font-medium transition-colors cursor-pointer"
          >
            {sample.name}
          </button>
        ))}
      </div>

      {/* Code Textarea */}
      <div className="relative">
        <textarea
          rows={7}
          value={grammar}
          onChange={(e) => {
            setGrammar(e.target.value);
            setValidationState(null);
          }}
          placeholder="E -> T E'&#10;E' -> + T E' | ε&#10;T -> F T'&#10;T' -> * F T' | ε&#10;F -> ( E ) | id"
          className="w-full bg-gray-950 border border-gray-800 rounded-xl p-4 font-mono text-sm text-gray-200 leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-y"
          spellCheck="false"
        />
        <div className="absolute right-3 bottom-3 text-[11px] font-mono text-gray-400">
          Syntax: A -&gt; α | β (ε for epsilon)
        </div>
      </div>

      {/* Bottom Actions: Validation & Transformations */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleValidate}
            className="px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-semibold border border-gray-700 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 text-blue-400" />
            <span>Validate Syntax</span>
          </button>

          <button
            type="button"
            onClick={() => handleTransform('left_recursion')}
            title="Eliminates immediate left recursion"
            className="px-3 py-1.5 rounded-lg bg-indigo-950/80 hover:bg-indigo-900/80 text-indigo-300 text-xs font-medium border border-indigo-800/60 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>Eliminate Left Recursion</span>
          </button>

          <button
            type="button"
            onClick={() => handleTransform('left_factoring')}
            title="Applies left factoring"
            className="px-3 py-1.5 rounded-lg bg-purple-950/80 hover:bg-purple-900/80 text-purple-300 text-xs font-medium border border-purple-800/60 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>Left Factor</span>
          </button>
        </div>

        {/* Validation Status Pill */}
        {validationState && (
          <div
            className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1.5 ${
              validationState.valid
                ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800/80'
                : 'bg-red-950/80 text-red-300 border border-red-800/80'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${validationState.valid ? 'bg-emerald-400' : 'bg-red-400'}`}></span>
            <span>{validationState.message}</span>
          </div>
        )}
      </div>

      {/* Transformation Notice */}
      {transformNotice && (
        <div
          className={`p-3 rounded-lg text-xs border ${
            transformNotice.type === 'success'
              ? 'bg-emerald-950/40 border-emerald-800/60 text-emerald-200'
              : transformNotice.type === 'info'
              ? 'bg-blue-950/40 border-blue-800/60 text-blue-200'
              : 'bg-red-950/40 border-red-800/60 text-red-200'
          }`}
        >
          <div className="font-bold flex items-center justify-between">
            <span>{transformNotice.title}</span>
            <button onClick={() => setTransformNotice(null)} className="text-gray-400 hover:text-white">✕</button>
          </div>
          <p className="mt-1 text-gray-300">{transformNotice.reason}</p>
          {transformNotice.details && (
            <ul className="list-disc pl-4 mt-1.5 space-y-0.5 font-mono text-[11px] text-gray-400">
              {transformNotice.details.map((d, i) => (
                <li key={i}>{d}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
