import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  History as HistoryIcon,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Eye,
  Trash2,
  Download,
  RotateCcw,
  Loader2,
  Calendar,
  Layers
} from 'lucide-react';
import { historyService } from '../services/historyService';
import { useParsing, ALGORITHM_OPTIONS } from '../context/ParsingContext';

export default function History() {
  const [historyList, setHistoryList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [algorithmFilter, setAlgorithmFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortOrder, setSortOrder] = useState('newest');

  const { loadSavedSession } = useParsing();
  const navigate = useNavigate();

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const data = await historyService.getHistory({
        search,
        algorithm: algorithmFilter,
        status: statusFilter,
        sort: sortOrder,
      });
      setHistoryList(data.history || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [search, algorithmFilter, statusFilter, sortOrder]);

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this parsing session?')) return;

    try {
      await historyService.deleteHistory(id);
      setHistoryList((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      alert('Failed to delete history record.');
    }
  };

  const handleDownload = async (id, type, e) => {
    e.stopPropagation();
    try {
      await historyService.downloadReport(id, type);
    } catch (err) {
      alert(`Failed to download ${type.toUpperCase()} report.`);
    }
  };

  const handleReopen = async (id, e) => {
    e.stopPropagation();
    try {
      const detail = await historyService.getHistoryDetail(id);
      if (detail.history) {
        loadSavedSession(detail.history);
        navigate('/visualizations/stack');
      }
    } catch (err) {
      alert('Failed to load session.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-gray-800">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <HistoryIcon className="w-5 h-5 text-blue-500" />
            Personal Parsing History
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            Review past parsing executions, filter results, inspect step traces, and download official PDF reports.
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[#1F2937] border border-gray-800 rounded-xl p-4 shadow-lg flex flex-wrap items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by input expression..."
            className="w-full bg-gray-900 border border-gray-700 rounded-lg pl-9 pr-4 py-2 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Algorithm Filter */}
        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-gray-400" />
          <select
            value={algorithmFilter}
            onChange={(e) => setAlgorithmFilter(e.target.value)}
            className="bg-gray-900 border border-gray-700 rounded-lg text-xs text-gray-200 px-3 py-2 focus:outline-none focus:border-blue-500"
          >
            <option value="">All Algorithms</option>
            {ALGORITHM_OPTIONS.map((a) => (
              <option key={a.id} value={a.name}>
                {a.name}
              </option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-gray-900 border border-gray-700 rounded-lg text-xs text-gray-200 px-3 py-2 focus:outline-none focus:border-blue-500"
          >
            <option value="">All Statuses</option>
            <option value="accepted">Accepted Only</option>
            <option value="rejected">Rejected Only</option>
          </select>
        </div>

        {/* Sort */}
        <div>
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="bg-gray-900 border border-gray-700 rounded-lg text-xs text-gray-200 px-3 py-2 focus:outline-none focus:border-blue-500"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>
      </div>

      {/* History Items Cards / Table */}
      <div className="bg-[#1F2937] border border-gray-800 rounded-xl shadow-lg overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-gray-400 flex flex-col items-center gap-2">
            <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
            <span>Loading your history records...</span>
          </div>
        ) : historyList.length === 0 ? (
          <div className="p-12 text-center text-gray-400 space-y-3">
            <Layers className="w-12 h-12 text-gray-600 mx-auto" />
            <h3 className="text-base font-semibold text-gray-300">No History Records Found</h3>
            <p className="text-xs text-gray-500">
              No matching parsing sessions found. Execute a parser to automatically archive it.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-900 text-gray-400 font-sans uppercase text-[11px] border-b border-gray-800">
                <tr>
                  <th className="py-3 px-4"># ID</th>
                  <th className="py-3 px-4">Expression</th>
                  <th className="py-3 px-4">Algorithm</th>
                  <th className="py-3 px-4">Start Sym</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Steps</th>
                  <th className="py-3 px-4">Date / Time</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800 font-mono">
                {historyList.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => navigate(`/history/${item.id}`)}
                    className="hover:bg-gray-800/60 transition-colors cursor-pointer"
                  >
                    <td className="py-3 px-4 text-gray-400 font-bold">#{item.id}</td>
                    <td className="py-3 px-4 font-bold text-gray-100 max-w-[180px] truncate">
                      {item.input_expression}
                    </td>
                    <td className="py-3 px-4 text-blue-400">{item.algorithm}</td>
                    <td className="py-3 px-4 text-gray-300">{item.start_symbol}</td>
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
                    <td className="py-3 px-4 text-gray-300">{item.total_steps}</td>
                    <td className="py-3 px-4 text-gray-500 text-[11px] font-sans">
                      {item.created_at ? new Date(item.created_at).toLocaleString() : '—'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5 font-sans">
                        <button
                          onClick={(e) => handleReopen(item.id, e)}
                          title="Reopen in Visualizer"
                          className="p-1.5 rounded-lg bg-gray-800 hover:bg-blue-600 text-gray-300 hover:text-white transition-colors cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => handleDownload(item.id, 'pdf', e)}
                          title="Download Academic PDF Report"
                          className="p-1.5 rounded-lg bg-gray-800 hover:bg-indigo-600 text-gray-300 hover:text-white transition-colors cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => handleDelete(item.id, e)}
                          title="Delete Session"
                          className="p-1.5 rounded-lg bg-gray-800 hover:bg-red-600 text-gray-300 hover:text-white transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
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
