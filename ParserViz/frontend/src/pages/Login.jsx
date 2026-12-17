import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Cpu, Lock, User, ArrowRight, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [studentCode, setStudentCode] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login(studentCode, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B1120] flex flex-col md:flex-row text-gray-100">
      {/* Left Column: Branding & Illustration */}
      <div className="md:w-1/2 bg-gradient-to-br from-[#111827] via-[#0F172A] to-[#1E1B4B] p-8 md:p-14 flex flex-col justify-between border-b md:border-b-0 md:border-r border-gray-800">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-xl shadow-blue-500/20">
              <Cpu className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-1.5">
                Parser<span className="text-blue-500">Viz</span>
              </h1>
              <p className="text-xs text-gray-400 font-mono tracking-wider uppercase">Interactive Compiler Design Visualizer</p>
            </div>
          </div>

          <div className="mt-12 space-y-6 max-w-lg">
            <h2 className="text-3xl font-extrabold text-white leading-tight">
              Understand Parsing.<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">
                Visualize Every Single Step.
              </span>
            </h2>
            <p className="text-sm text-gray-400 leading-relaxed">
              An interactive academic laboratory platform designed for Computer Science students to explore syntax analysis:
              watch stack derivations, trace parsing tables, inspect item closures, and generate hierarchical parse trees in real-time.
            </p>

            {/* Feature Pills */}
            <div className="grid grid-cols-2 gap-3 pt-4">
              <div className="p-3 bg-gray-900/60 border border-gray-800 rounded-xl text-xs">
                <span className="font-bold text-blue-400 block mb-0.5">7 Parser Engines</span>
                <span className="text-gray-400 text-[11px]">LL(1), LR(0), LR(1), SLR, LALR, Op. Prec., Shift-Reduce</span>
              </div>
              <div className="p-3 bg-gray-900/60 border border-gray-800 rounded-xl text-xs">
                <span className="font-bold text-emerald-400 block mb-0.5">Parse Tree & Stacks</span>
                <span className="text-gray-400 text-[11px]">D3.js SVG trees and animated vertical stack operations</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Note */}
        <div className="pt-8 text-xs text-gray-500">
          <p>© 2026 Academic Compiler Lab. Dragon Book Compliant Algorithms.</p>
        </div>
      </div>

      {/* Right Column: Student Login Form */}
      <div className="md:w-1/2 p-8 md:p-14 flex items-center justify-center bg-[#0B1120]">
        <div className="w-full max-w-md space-y-8">
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">Student Login</h2>
            <p className="text-sm text-gray-400 mt-1">
              Enter your student code and password to access your parsing workspace.
            </p>
          </div>

          {error && (
            <div className="p-4 bg-red-950/60 border border-red-800/80 rounded-xl flex items-start gap-3 text-xs text-red-300">
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
                Student Code
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  value={studentCode}
                  onChange={(e) => setStudentCode(e.target.value.toUpperCase())}
                  placeholder="e.g. CS2024001"
                  className="w-full bg-gray-900 border border-gray-800 rounded-xl pl-10 pr-4 py-3 text-sm text-white font-mono placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-gray-900 border border-gray-800 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-6 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <span>Sign In to ParserViz</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Credentials Tip */}
          <div className="p-3 bg-gray-900/60 border border-gray-800 rounded-xl text-xs text-gray-400 flex items-center justify-between">
            <span>New Student?</span>
            <Link to="/register" className="text-blue-400 font-bold hover:underline">
              Create an Account →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
