import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Network, Layers, TableProperties, ArrowLeft } from 'lucide-react';
import ParseTreeVisualizer from '../components/ParseTreeVisualizer';
import { useParsing } from '../context/ParsingContext';

export default function ParseTree() {
  const { parseResult } = useParsing();
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-gray-800">
        <div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/visualizations/stack')}
              className="text-xs text-gray-400 hover:text-white flex items-center gap-1 transition-colors cursor-pointer mr-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back
            </button>
            <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              <Network className="w-5 h-5 text-emerald-500" />
              Interactive Parse Tree Visualizer
            </h2>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            Explore hierarchical grammar derivations. Drag to pan, scroll to zoom, click nodes to view production details.
          </p>
        </div>

        {/* View Switchers */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/visualizations/stack')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-semibold border border-gray-700 transition-colors cursor-pointer"
          >
            <Layers className="w-4 h-4 text-blue-400" />
            <span>Stack Operations</span>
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

      {/* Parse Tree Component */}
      <ParseTreeVisualizer />
    </div>
  );
}
