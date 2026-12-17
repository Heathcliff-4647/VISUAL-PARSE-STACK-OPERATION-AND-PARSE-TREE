import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Layers,
  CheckCircle2,
  XCircle,
  Cpu,
  Plus,
  History,
  BookOpen,
  ArrowRight,
  Sparkles,
  Terminal,
  Activity,
  Eye
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useParsing, SAMPLE_GRAMMARS, ALGORITHM_OPTIONS } from '../context/ParsingContext';
import { historyService } from '../services/historyService';

export default function Dashboard() {
  const { student, dashboardStats, refreshStats } = useAuth();
  const { loadSample, loadSavedSession } = useParsing();
  const navigate = useNavigate();

  const [recentSessions, setRecentSessions] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  useEffect(() => {
    refreshStats();
    historyService
      .getHistory({ sort: 'newest' })
      .then((data) => {
        setRecentSessions(data.history?.slice(0, 5) || []);
      })
      .catch(() => {})
      .finally(() => {
        setLoadingHistory(false);
      });
  }, []);

  const handleStartWithSample = (sampleKey) => {
    loadSample(sampleKey);
    navigate('/configure');
  };

  const handleOpenSession = async (historyId) => {
    try {
      const data = await historyService.getHistoryDetail(historyId);
      if (data.history) {
        loadSavedSession(data.history);
        navigate('/visualizations/stack');
      }
    } catch (err) {
      alert('Failed to load session details.');
    }
  };

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-900/40 via-indigo-900/30 to-purple-900/20 border border-blue-800/40 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-950/80 border border-blue-700/50 text-blue-300 text-xs font-mono">
            <Terminal className="w-3.5 h-3.5" />
            <span>STUDENT WORKSPACE</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white">
            Welcome back, {student?.full_name || 'Student'}!
          </h2>
          <p className="text-sm text-gray-400 max-w-xl">
            Student Code: <b className="text-blue-400 font-mono">{student?.student_code}</b>. Ready to test grammars and visualize parser stacks?
          </p>
        </div>

        <button
          onClick={() => navigate('/configure')}
          className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm shadow-lg shadow-blue-600/30 flex items-center gap-2 transition-all cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Start New Parsing</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-[#1F2937] border border-gray-800 rounded-xl p-5 shadow-lg flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">Total Parsing Sessions</p>
            <h3 className="text-2xl font-bold text-white mt-1">
              {dashboardStats?.total_sessions ?? recentSessions.length}
            </h3>
            <span className="text-[11px] text-gray-500">All-time executed</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-950/60 border border-blue-800/60 flex items-center justify-center text-blue-400">
            <Layers className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-[#1F2937] border border-gray-800 rounded-xl p-5 shadow-lg flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">Accepted Expressions</p>
            <h3 className="text-2xl font-bold text-emerald-400 mt-1">
              {dashboardStats?.accepted_count ?? 0}
            </h3>
            <span className="text-[11px] text-emerald-500/80">Valid CFG derivations</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-950/60 border border-emerald-800/60 flex items-center justify-center text-emerald-400">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-[#1F2937] border border-gray-800 rounded-xl p-5 shadow-lg flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">Rejected Expressions</p>
            <h3 className="text-2xl font-bold text-red-400 mt-1">
              {dashboardStats?.rejected_count ?? 0}
            </h3>
            <span className="text-[11px] text-red-500/80">Syntax errors caught</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-red-950/60 border border-red-800/60 flex items-center justify-center text-red-400">
            <XCircle className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-[#1F2937] border border-gray-800 rounded-xl p-5 shadow-lg flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">Active Algorithms</p>
            <h3 className="text-2xl font-bold text-purple-400 mt-1">7</h3>
            <span className="text-[11px] text-purple-400/80">Independent engines</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-purple-950/60 border border-purple-800/60 flex items-center justify-center text-purple-400">
            <Cpu className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Quick Actions & Recent Sessions Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Quick Actions (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <h3 className="text-base font-bold text-gray-200 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            Quick Actions
          </h3>

          <div className="bg-[#1F2937] border border-gray-800 rounded-xl p-4 shadow-lg space-y-3">
            <button
              onClick={() => navigate('/configure')}
              className="w-full p-3 rounded-lg bg-gray-900 hover:bg-gray-800 border border-gray-800 hover:border-gray-700 flex items-center justify-between text-left transition-all cursor-pointer group"
            >
              <div>
                <span className="text-sm font-semibold text-gray-200 block group-hover:text-blue-400">
                  Start New Parsing
                </span>
                <span className="text-xs text-gray-400">Enter custom grammar and string</span>
              </div>
              <ArrowRight className="w-4 h-4 text-gray-500 group-hover:text-blue-400 transition-transform group-hover:translate-x-1" />
            </button>

            <button
              onClick={() => navigate('/history')}
              className="w-full p-3 rounded-lg bg-gray-900 hover:bg-gray-800 border border-gray-800 hover:border-gray-700 flex items-center justify-between text-left transition-all cursor-pointer group"
            >
              <div>
                <span className="text-sm font-semibold text-gray-200 block group-hover:text-blue-400">
                  View Parsing History
                </span>
                <span className="text-xs text-gray-400">Review past derivations & trees</span>
              </div>
              <History className="w-4 h-4 text-gray-500 group-hover:text-blue-400" />
            </button>

            <button
              onClick={() => navigate('/grammar-analysis')}
              className="w-full p-3 rounded-lg bg-gray-900 hover:bg-gray-800 border border-gray-800 hover:border-gray-700 flex items-center justify-between text-left transition-all cursor-pointer group"
            >
              <div>
                <span className="text-sm font-semibold text-gray-200 block group-hover:text-blue-400">
                  Analyze Current Grammar
                </span>
                <span className="text-xs text-gray-400">FIRST, FOLLOW, left-recursion</span>
              </div>
              <Cpu className="w-4 h-4 text-gray-500 group-hover:text-blue-400" />
            </button>

            <button
              onClick={() => navigate('/documentation')}
              className="w-full p-3 rounded-lg bg-gray-900 hover:bg-gray-800 border border-gray-800 hover:border-gray-700 flex items-center justify-between text-left transition-all cursor-pointer group"
            >
              <div>
                <span className="text-sm font-semibold text-gray-200 block group-hover:text-blue-400">
                  Algorithm Handbook
                </span>
                <span className="text-xs text-gray-400">Theory, formulas & definitions</span>
              </div>
              <BookOpen className="w-4 h-4 text-gray-500 group-hover:text-blue-400" />
            </button>
          </div>
        </div>

        {/* Right: Recent Activity Table (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-gray-200 flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-400" />
              Recent Parsing Operations
            </h3>
            <button
              onClick={() => navigate('/history')}
              className="text-xs text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="bg-[#1F2937] border border-gray-800 rounded-xl shadow-lg overflow-hidden">
            {loadingHistory ? (
              <div className="p-8 text-center text-xs text-gray-400">Loading recent activities...</div>
            ) : recentSessions.length === 0 ? (
              <div className="p-8 text-center text-gray-400 space-y-2">
                <Layers className="w-10 h-10 text-gray-600 mx-auto" />
                <p className="text-sm font-medium text-gray-300">No parsing sessions recorded yet.</p>
                <p className="text-xs text-gray-500">Run your first parsing session to see your activity logged here.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-900 text-gray-400 font-sans uppercase text-[11px] border-b border-gray-800">
                    <tr>
                      <th className="py-2.5 px-4">Expression</th>
                      <th className="py-2.5 px-4">Algorithm</th>
                      <th className="py-2.5 px-4">Status</th>
                      <th className="py-2.5 px-4">Steps</th>
                      <th className="py-2.5 px-4">Date / Time</th>
                      <th className="py-2.5 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800 font-mono">
                    {recentSessions.map((session) => (
                      <tr key={session.id} className="hover:bg-gray-800/60 transition-colors">
                        <td className="py-3 px-4 font-bold text-gray-200 max-w-[150px] truncate">
                          {session.input_expression}
                        </td>
                        <td className="py-3 px-4 text-blue-400">{session.algorithm}</td>
                        <td className="py-3 px-4">
                          {session.accepted ? (
                            <span className="inline-flex items-center gap-1 text-emerald-400 font-sans font-semibold">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Accepted
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-red-400 font-sans font-semibold">
                              <XCircle className="w-3.5 h-3.5" /> Rejected
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-gray-400">{session.total_steps}</td>
                        <td className="py-3 px-4 text-gray-500 text-[11px] font-sans">
                          {session.created_at ? new Date(session.created_at).toLocaleDateString() : 'Recent'}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => handleOpenSession(session.id)}
                            className="p-1.5 rounded-lg bg-gray-800 hover:bg-blue-600 text-gray-300 hover:text-white transition-colors cursor-pointer"
                            title="Inspect Session"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 7 Parsing Techniques Architecture Guide */}
      <div className="space-y-4">
        <div>
          <h3 className="text-base font-bold text-gray-200 flex items-center gap-2">
            <Cpu className="w-4 h-4 text-blue-400" />
            Explore The Seven Parsing Algorithms
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">
            Every parser is implemented with its actual compiler principles, mathematical closures, and stack logic.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {ALGORITHM_OPTIONS.map((algo) => (
            <div
              key={algo.id}
              className="bg-[#1F2937] border border-gray-800 hover:border-blue-500/50 rounded-xl p-5 shadow-lg flex flex-col justify-between transition-all group"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-mono text-purple-400 bg-purple-950/80 px-2 py-0.5 rounded border border-purple-800/50">
                    {algo.category}
                  </span>
                  <span className="text-[10px] text-gray-500 uppercase font-mono">Engine #{algo.id}</span>
                </div>
                <h4 className="font-bold text-sm text-gray-100 group-hover:text-blue-400 transition-colors">
                  {algo.name}
                </h4>
                <p className="text-xs text-gray-400 mt-2 leading-relaxed">
                  {algo.requires}
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-gray-800 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    // Match sample
                    const sampleMatch = Object.keys(SAMPLE_GRAMMARS).find(k => SAMPLE_GRAMMARS[k].algorithm === algo.id) || 'll1_arithmetic';
                    handleStartWithSample(sampleMatch);
                  }}
                  className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1 cursor-pointer"
                >
                  <span>Load Preset & Test</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
