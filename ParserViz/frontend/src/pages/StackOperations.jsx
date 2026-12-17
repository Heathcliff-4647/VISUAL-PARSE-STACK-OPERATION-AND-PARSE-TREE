import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Layers, Network, TableProperties, ArrowLeft, Terminal } from 'lucide-react';
import StackVisualizer from '../components/StackVisualizer';
import { useParsing } from '../context/ParsingContext';

export default function StackOperations() {
  const { parseResult, inputExpr, selectedAlgorithm } = useParsing();
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-gray-800">
        <div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/configure')}
              className="text-xs text-gray-400 hover:text-white flex items-center gap-1 transition-colors cursor-pointer mr-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back
            </button>
            <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              <Layers className="w-5 h-5 text-blue-500" />
              Interactive Stack Operations
            </h2>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            Watch stack pushing, reductions, handle identification, and symbol matching step by step.
          </p>
        </div>

        {/* Quick Nav to other views */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/visualizations/tree')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-semibold border border-gray-700 transition-colors cursor-pointer"
          >
            <Network className="w-4 h-4 text-emerald-400" />
            <span>Parse Tree View</span>
          </button>
          <button
            onClick={() => navigate('/parsing-tables')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-semibold border border-gray-700 transition-colors cursor-pointer"
          >
            <TableProperties className="w-4 h-4 text-purple-400" />
            <span>Parsing Tables</span>
          </button>
        </div>
      </div>

      {/* Expression Summary Strip */}
      <div className="bg-[#1F2937] border border-gray-800 rounded-xl px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <span className="text-gray-400 font-medium">Input String:</span>
          <span className="font-mono text-sm font-bold text-gray-100 bg-gray-900 px-3 py-1 rounded border border-gray-700">
            {inputExpr || 'None'}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-gray-400 font-medium">Algorithm:</span>
          <span className="font-mono font-bold text-blue-400 bg-blue-950/80 px-2.5 py-1 rounded border border-blue-800/50">
            {parseResult?.algorithm || selectedAlgorithm}
          </span>
        </div>
      </div>

      {/* Main Stack Visualizer Component */}
      <StackVisualizer />
    </div>
  );
}
