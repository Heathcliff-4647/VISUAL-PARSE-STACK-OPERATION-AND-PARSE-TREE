import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Code2,
  GitBranch,
  Layers,
  Network,
  TableProperties,
  History,
  FileText,
  BookOpen,
  Settings,
  LogOut,
  ChevronRight,
  Cpu
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useParsing } from '../context/ParsingContext';

export default function Sidebar() {
  const { student, logout } = useAuth();
  const { selectedAlgorithm } = useParsing();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/configure', label: 'New Parsing', icon: Code2 },
    { to: '/grammar-analysis', label: 'Grammar Analysis', icon: GitBranch },
    {
      label: 'Visualizations',
      isGroup: true,
      children: [
        { to: '/visualizations/stack', label: 'Stack Operations', icon: Layers },
        { to: '/visualizations/tree', label: 'Parse Tree', icon: Network },
      ]
    },
    { to: '/parsing-tables', label: 'Parsing Tables', icon: TableProperties },
    { to: '/history', label: 'History', icon: History },
    { to: '/reports', label: 'Reports', icon: FileText },
    { to: '/documentation', label: 'Documentation', icon: BookOpen },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-[#111827] border-r border-gray-800 flex flex-col h-screen fixed left-0 top-0 z-30 select-none">
      {/* Brand Header */}
      <div className="h-16 flex items-center px-5 border-b border-gray-800/80 gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
          <Cpu className="w-6 h-6 animate-pulse" />
        </div>
        <div>
          <h1 className="font-bold text-lg tracking-tight text-white flex items-center gap-1.5">
            Parser<span className="text-blue-500">Viz</span>
          </h1>
          <p className="text-[10px] text-gray-400 font-mono tracking-wider uppercase">Compiler Visualizer</p>
        </div>
      </div>

      {/* Current Algorithm Badge */}
      <div className="px-4 py-2.5 bg-gray-900/60 border-b border-gray-800/60 flex items-center justify-between text-xs">
        <span className="text-gray-400 font-medium">Active Parser:</span>
        <span className="font-mono text-blue-400 uppercase font-semibold bg-blue-950/80 px-2 py-0.5 rounded border border-blue-800/50">
          {selectedAlgorithm}
        </span>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5">
        {navItems.map((item, idx) => {
          if (item.isGroup) {
            return (
              <div key={idx} className="pt-2">
                <div className="px-3 text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
                  {item.label}
                </div>
                <div className="space-y-1 pl-1">
                  {item.children.map((sub) => {
                    const SubIcon = sub.icon;
                    return (
                      <NavLink
                        key={sub.to}
                        to={sub.to}
                        className={({ isActive }) =>
                          `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                            isActive
                              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                              : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/60'
                          }`
                        }
                      >
                        <SubIcon className="w-4 h-4 shrink-0" />
                        <span>{sub.label}</span>
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            );
          }

          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/60'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* User Info & Logout Footer */}
      <div className="p-3 border-t border-gray-800 bg-[#0f1523]">
        <div className="flex items-center justify-between p-2 rounded-lg bg-gray-900/80 border border-gray-800">
          <div className="overflow-hidden">
            <p className="text-xs font-semibold text-gray-200 truncate">{student?.full_name || 'Student'}</p>
            <p className="text-[11px] font-mono text-blue-400 truncate">{student?.student_code || 'CODE'}</p>
          </div>
          <button
            onClick={handleLogout}
            title="Logout"
            className="p-1.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-950/40 transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
