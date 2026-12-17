import React from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { Play, Sparkles, BookOpen, Layers, Terminal } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useParsing } from '../context/ParsingContext';

export default function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const { student } = useAuth();
  const { parseResult } = useParsing();

  // Breadcrumbs builder
  const pathnames = location.pathname.split('/').filter((x) => x);
  const breadcrumbMap = {
    dashboard: 'Dashboard',
    configure: 'Input & Grammar Configuration',
    'grammar-analysis': 'Grammar Analysis Engine',
    visualizations: 'Visualizations',
    stack: 'Interactive Stack Operations',
    tree: 'Interactive Parse Tree',
    'parsing-tables': 'Parsing Tables & DFA States',
    history: 'Parsing History',
    reports: 'Academic Reports & Exports',
    documentation: 'Compiler Design Guide',
    settings: 'Settings & Preferences'
  };

  return (
    <header className="h-16 bg-[#111827]/90 backdrop-blur-md border-b border-gray-800 sticky top-0 z-20 px-8 flex items-center justify-between">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-2 text-sm text-gray-400">
        <Link to="/dashboard" className="hover:text-blue-400 transition-colors flex items-center gap-1">
          <Terminal className="w-4 h-4 text-blue-500" />
          <span>ParserViz</span>
        </Link>
        {pathnames.map((segment, idx) => {
          const isLast = idx === pathnames.length - 1;
          const label = breadcrumbMap[segment] || segment;
          return (
            <React.Fragment key={idx}>
              <span className="text-gray-600">/</span>
              <span className={isLast ? 'text-gray-200 font-medium' : 'hover:text-blue-400'}>
                {label}
              </span>
            </React.Fragment>
          );
        })}
      </div>

      {/* Header Actions */}
      <div className="flex items-center gap-3">
        {parseResult && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/visualizations/stack')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-900/40 border border-indigo-700/50 text-indigo-300 text-xs font-medium hover:bg-indigo-900/60 transition-colors"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Inspect Stack</span>
            </button>
            <button
              onClick={() => navigate('/visualizations/tree')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-900/40 border border-emerald-700/50 text-emerald-300 text-xs font-medium hover:bg-emerald-900/60 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Inspect Tree</span>
            </button>
          </div>
        )}

        <button
          onClick={() => navigate('/configure')}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md shadow-blue-600/30 transition-all cursor-pointer"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>Start New Parsing</span>
        </button>

        {student && (
          <div className="ml-2 pl-3 border-l border-gray-800 flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-xs">
              {student.full_name ? student.full_name[0].toUpperCase() : 'S'}
            </div>
            <div className="hidden md:block text-left text-xs">
              <span className="text-gray-200 font-medium block leading-tight">{student.full_name}</span>
              <span className="text-blue-400 font-mono text-[10px] block leading-tight">{student.student_code}</span>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
