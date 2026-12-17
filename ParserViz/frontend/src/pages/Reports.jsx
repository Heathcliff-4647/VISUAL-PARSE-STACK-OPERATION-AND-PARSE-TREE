import React, { useState, useEffect } from 'react';
import {
  FileText,
  Download,
  CheckCircle2,
  XCircle,
  FileCode,
  Table,
  FileSpreadsheet,
  Loader2,
  Calendar,
  Layers
} from 'lucide-react';
import { historyService } from '../services/historyService';

export default function Reports() {
  const [historyList, setHistoryList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    historyService
      .getHistory({ sort: 'newest' })
      .then((data) => {
        setHistoryList(data.history || []);
      })
      .catch(() => {})
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const handleDownload = (id, type) => {
    historyService.downloadReport(id, type);
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="pb-2 border-b border-gray-800">
        <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
          <FileText className="w-5 h-5 text-indigo-400" />
          Academic Report Generation & Exports
        </h2>
        <p className="text-xs text-gray-400 mt-1">
          Download comprehensive PDF laboratory reports, tabular CSV traces, and raw JSON representations of your parsing sessions.
        </p>
      </div>

      {/* Report Features Showcase */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-[#1F2937] border border-gray-800 rounded-xl p-5 shadow-lg space-y-2">
          <div className="w-10 h-10 rounded-lg bg-indigo-950/80 border border-indigo-700/60 flex items-center justify-center text-indigo-400 mb-2">
            <FileText className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-sm text-gray-100">Academic PDF Report</h4>
          <p className="text-xs text-gray-400 leading-relaxed">
            Formatted academic lab report with student credentials, CFG grammar analysis, parsing table matrix, and complete stack trace.
          </p>
        </div>

        <div className="bg-[#1F2937] border border-gray-800 rounded-xl p-5 shadow-lg space-y-2">
          <div className="w-10 h-10 rounded-lg bg-emerald-950/80 border border-emerald-700/60 flex items-center justify-center text-emerald-400 mb-2">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-sm text-gray-100">CSV Trace Export</h4>
          <p className="text-xs text-gray-400 leading-relaxed">
            Standard tabular export containing Step Number, Stack symbols, Remaining Input, Action, and Production Rules for spreadsheet analysis.
          </p>
        </div>

        <div className="bg-[#1F2937] border border-gray-800 rounded-xl p-5 shadow-lg space-y-2">
          <div className="w-10 h-10 rounded-lg bg-purple-950/80 border border-purple-700/60 flex items-center justify-center text-purple-400 mb-2">
            <FileCode className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-sm text-gray-100">JSON Data Export</h4>
          <p className="text-xs text-gray-400 leading-relaxed">
            Machine-readable JSON data containing complete AST parse tree nodes, DFA state closures, transition maps, and metadata.
          </p>
        </div>
      </div>

      {/* Available Sessions List */}
      <div className="bg-[#1F2937] border border-gray-800 rounded-xl shadow-lg overflow-hidden space-y-2">
        <div className="p-4 border-b border-gray-800 flex items-center justify-between">
          <h4 className="font-semibold text-sm text-gray-200">Available Parsing Sessions for Download</h4>
          <span className="text-xs text-gray-400">{historyList.length} Sessions Found</span>
        </div>

        {loading ? (
          <div className="p-12 text-center text-gray-400 flex flex-col items-center gap-2">
            <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
            <span className="text-xs">Loading sessions...</span>
          </div>
        ) : historyList.length === 0 ? (
          <div className="p-12 text-center text-gray-400 space-y-2">
            <Layers className="w-12 h-12 text-gray-600 mx-auto" />
            <h4 className="font-semibold text-gray-300">No Sessions Recorded</h4>
            <p className="text-xs text-gray-500">Run a parsing execution to generate downloadable reports.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-900 text-gray-400 font-sans uppercase text-[11px] border-b border-gray-800">
                <tr>
                  <th className="py-3 px-4"># ID</th>
                  <th className="py-3 px-4">Expression</th>
                  <th className="py-3 px-4">Algorithm</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Date / Time</th>
                  <th className="py-3 px-4 text-right">Download Formats</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800 font-mono">
                {historyList.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-800/60 transition-colors">
                    <td className="py-3 px-4 text-gray-400 font-bold">#{item.id}</td>
                    <td className="py-3 px-4 font-bold text-gray-100 max-w-[180px] truncate">
                      {item.input_expression}
                    </td>
                    <td className="py-3 px-4 text-blue-400">{item.algorithm}</td>
                    <td className="py-3 px-4">
                      {item.accepted ? (
                        <span className="inline-flex items-center gap-1 text-emerald-400 font-sans font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Accepted
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-red-400 font-sans font-semibold">
                          <XCircle className="w-3.5 h-3.5" /> Rejected
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-gray-500 text-[11px] font-sans">
                      {item.created_at ? new Date(item.created_at).toLocaleString() : '—'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2 font-sans">
                        <button
                          onClick={() => handleDownload(item.id, 'pdf')}
                          className="px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs flex items-center gap-1 shadow-md shadow-indigo-600/20 cursor-pointer"
                        >
                          <Download className="w-3 h-3" />
                          <span>PDF</span>
                        </button>
                        <button
                          onClick={() => handleDownload(item.id, 'csv')}
                          className="px-2.5 py-1 rounded bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs border border-gray-700 flex items-center gap-1 cursor-pointer"
                        >
                          <span>CSV</span>
                        </button>
                        <button
                          onClick={() => handleDownload(item.id, 'json')}
                          className="px-2.5 py-1 rounded bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs border border-gray-700 flex items-center gap-1 cursor-pointer"
                        >
                          <span>JSON</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
