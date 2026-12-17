import React from 'react';
import { Type, Sparkles, Trash2, ArrowRight } from 'lucide-react';
import { useParsing } from '../context/ParsingContext';

export default function InputEditor() {
  const { inputExpr, setInputExpr } = useParsing();

  const sampleExpressions = [
    'id + id * id',
    '( id + id ) * id',
    'a + b * c',
    'c d d',
    'a c',
    'id + id'
  ];

  return (
    <div className="bg-[#1F2937] border border-gray-800 rounded-xl p-5 shadow-lg space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-gray-800">
        <div className="flex items-center gap-2">
          <Type className="w-5 h-5 text-blue-400" />
          <h3 className="font-semibold text-sm text-gray-200">Input String Editor</h3>
        </div>

        {inputExpr && (
          <button
            type="button"
            onClick={() => setInputExpr('')}
            className="flex items-center gap-1 text-xs text-gray-400 hover:text-red-400 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        )}
      </div>

      {/* Preset Expression Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-gray-400 flex items-center gap-1 font-medium">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Samples:
        </span>
        {sampleExpressions.map((sample, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setInputExpr(sample)}
            className="px-2.5 py-1 rounded-md bg-gray-800 hover:bg-gray-700 border border-gray-700 font-mono text-xs text-gray-300 transition-colors cursor-pointer"
          >
            {sample}
          </button>
        ))}
      </div>

      {/* Input Field */}
      <div>
        <input
          type="text"
          value={inputExpr}
          onChange={(e) => setInputExpr(e.target.value)}
          placeholder="e.g. id + id * id or (a + b) * c"
          className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-3 font-mono text-base text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
        />
        <div className="flex items-center justify-between text-[11px] text-gray-400 mt-2 px-1">
          <span>Tokens are delimited by whitespace or matched greedily against grammar terminals.</span>
          <span className="font-mono text-blue-400">Length: {inputExpr.length} chars</span>
        </div>
      </div>
    </div>
  );
}
