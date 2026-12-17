import React from 'react';
import { Cpu, Play, Loader2, Info } from 'lucide-react';
import { useParsing, ALGORITHM_OPTIONS } from '../context/ParsingContext';

export default function AlgorithmSelector({ onStartParsing, isLoading }) {
  const { selectedAlgorithm, setSelectedAlgorithm } = useParsing();

  const currentAlgo = ALGORITHM_OPTIONS.find((a) => a.id === selectedAlgorithm) || ALGORITHM_OPTIONS[0];

  return (
    <div className="bg-[#1F2937] border border-gray-800 rounded-xl p-5 shadow-lg space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-gray-800">
        <div className="flex items-center gap-2">
          <Cpu className="w-5 h-5 text-blue-400" />
          <h3 className="font-semibold text-sm text-gray-200">Parsing Algorithm Selection</h3>
        </div>
        <span className="text-xs font-mono text-purple-400 bg-purple-950/80 px-2 py-0.5 rounded border border-purple-800/50">
          {currentAlgo.category}
        </span>
      </div>

      {/* Select Dropdown & Grid */}
      <div className="space-y-3">
        <label className="block text-xs font-medium text-gray-400">
          Choose one of 7 distinct compiler parsing algorithms:
        </label>
        <select
          value={selectedAlgorithm}
          onChange={(e) => setSelectedAlgorithm(e.target.value)}
          className="w-full bg-gray-950 border border-gray-700 rounded-xl p-3 text-sm font-semibold text-gray-100 focus:outline-none focus:border-blue-500 cursor-pointer"
        >
          {ALGORITHM_OPTIONS.map((algo) => (
            <option key={algo.id} value={algo.id}>
              {algo.name} — [{algo.category}]
            </option>
          ))}
        </select>

        {/* Algorithm Requirements Callout */}
        <div className="p-3 bg-gray-900 rounded-lg border border-gray-800 flex items-start gap-2.5 text-xs text-gray-300">
          <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-gray-200">{currentAlgo.name}: </span>
            <span className="text-gray-400">Grammar requirement: {currentAlgo.requires}</span>
          </div>
        </div>
      </div>

      {/* Prominent Start Parsing Button */}
      <div className="pt-2">
        <button
          type="button"
          disabled={isLoading}
          onClick={onStartParsing}
          className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm tracking-wide shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 transition-all transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Executing Parser Engine...</span>
            </>
          ) : (
            <>
              <Play className="w-5 h-5 fill-current" />
              <span>START PARSING & GENERATE VISUALIZATION</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
