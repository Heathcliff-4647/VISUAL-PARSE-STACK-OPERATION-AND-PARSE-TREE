import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Download,
  RotateCcw,
  CheckCircle2,
  XCircle,
  FileText,
  Layers,
  Network,
  Loader2
} from 'lucide-react';
import { historyService } from '../services/historyService';
import { useParsing } from '../context/ParsingContext';
import ParseTreeVisualizer from '../components/ParseTreeVisualizer';

export default function HistoryDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { loadSavedSession } = useParsing();

  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    historyService
      .getHistoryDetail(id)
      .then((data) => {
        setSession(data.history);
      })
      .catch((err) => {
        setError(err.response?.data?.error || 'Failed to load session details.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

  const handleDownload = (type) => {
    historyService.downloadReport(id, type);
  };

  const handleReopen = () => {
    if (session) {
      loadSavedSession(session);
      navigate('/visualizations/stack');
    }
  };

  if (loading) {
    return (
      <div className="p-16 text-center text-gray-400 flex flex-col items-center gap-3">
        <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
        <span className="text-sm">Loading session #{id}...</span>
      </div>
    );
  }

  if (error || !session) {
    return (
      <div className="p-8 bg-red-950/40 border border-red-800 rounded-xl text-center space-y-3">
        <p className="text-red-400 text-sm">{error || 'Session not found.'}</p>
        <button
          onClick={() => navigate('/history')}
          className="px-4 py-2 rounded-lg bg-gray-800 text-white text-xs hover:bg-gray-700 cursor-pointer"
        >
          Back to History
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/history')}
            className="p-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              Session #{session.id} Details
            </h2>
            <p className="text-xs text-gray-400">
              Executed on {session.created_at ? new Date(session.created_at).toLocaleString() : 'N/A'}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleReopen}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md shadow-blue-600/30 transition-all cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reopen in Visualizer</span>
          </button>
          <button
            onClick={() => handleDownload('pdf')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/30 transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download PDF</span>
          </button>
          <button
            onClick={() => handleDownload('csv')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-medium border border-gray-700 transition-colors cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>
        </div>
      </div>

      {/* Meta Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#1F2937] border border-gray-800 rounded-xl p-4 shadow-lg">
          <span className="text-xs text-gray-400 block mb-1">Input Expression</span>
          <span className="font-mono text-sm font-bold text-gray-100">{session.input_expression}</span>
        </div>
        <div className="bg-[#1F2937] border border-gray-800 rounded-xl p-4 shadow-lg">
          <span className="text-xs text-gray-400 block mb-1">Algorithm</span>
          <span className="font-bold text-blue-400 text-sm">{session.algorithm}</span>
        </div>
        <div className="bg-[#1F2937] border border-gray-800 rounded-xl p-4 shadow-lg">
          <span className="text-xs text-gray-400 block mb-1">Status</span>
          {session.accepted ? (
            <span className="font-bold text-emerald-400 text-sm flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> Accepted
            </span>
          ) : (
            <span className="font-bold text-red-400 text-sm flex items-center gap-1">
              <XCircle className="w-4 h-4" /> Rejected
            </span>
          )}
        </div>
        <div className="bg-[#1F2937] border border-gray-800 rounded-xl p-4 shadow-lg">
          <span className="text-xs text-gray-400 block mb-1">Total Steps</span>
          <span className="font-mono text-base font-bold text-purple-400">{session.total_steps}</span>
        </div>
      </div>

      {/* Grammar Production Rules */}
      <div className="bg-[#1F2937] border border-gray-800 rounded-xl p-5 shadow-lg space-y-2">
        <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Grammar Rules</h4>
        <pre className="p-3 bg-gray-950 rounded-lg border border-gray-800 font-mono text-xs text-emerald-400 whitespace-pre-wrap">
          {session.grammar}
        </pre>
      </div>

      {/* Parse Tree Preview */}
      {session.tree && (
        <div className="space-y-2">
          <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
            <Network className="w-4 h-4 text-emerald-400" /> Generated Parse Tree
          </h4>
          <ParseTreeVisualizer treeDataOverride={session.tree} />
        </div>
      )}

      {/* Parsing Steps Table */}
      <div className="bg-[#1F2937] border border-gray-800 rounded-xl shadow-lg overflow-hidden space-y-2">
        <div className="p-4 border-b border-gray-800 flex items-center justify-between">
          <h4 className="font-semibold text-sm text-gray-200 flex items-center gap-2">
            <Layers className="w-4 h-4 text-blue-400" />
            Complete Stack Trace Table ({session.steps?.length || 0} Steps)
          </h4>
        </div>

        <div className="overflow-x-auto max-h-[400px]">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-gray-900 text-gray-400 uppercase font-sans text-[11px] sticky top-0 border-b border-gray-800">
              <tr>
                <th className="py-2.5 px-4 w-16">Step</th>
                <th className="py-2.5 px-4">Stack</th>
                <th className="py-2.5 px-4">Remaining Input</th>
                <th className="py-2.5 px-4">Action</th>
                <th className="py-2.5 px-4">Rule</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {session.steps?.map((s, idx) => (
                <tr key={idx} className="hover:bg-gray-800/60">
                  <td className="py-2 px-4 font-bold text-gray-400">{s.step_number}</td>
                  <td className="py-2 px-4 text-blue-300">
                    {Array.isArray(s.stack) ? s.stack.join(' ') : String(s.stack)}
                  </td>
                  <td className="py-2 px-4 text-gray-200">{s.remaining_input}</td>
                  <td className="py-2 px-4 font-sans text-gray-200">{s.action}</td>
                  <td className="py-2 px-4 text-emerald-400">{s.production_rule || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
