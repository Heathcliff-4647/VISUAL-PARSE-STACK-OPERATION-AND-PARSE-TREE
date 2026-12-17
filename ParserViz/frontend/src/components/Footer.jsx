import React from 'react';
import { Cpu, Terminal, ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#111827] border-t border-gray-800 text-gray-400 py-6 px-8 text-xs flex flex-col md:flex-row items-center justify-between gap-4">
      <div className="flex items-center gap-2">
        <Cpu className="w-4 h-4 text-blue-500" />
        <span className="font-semibold text-gray-300">ParserViz</span>
        <span className="text-gray-600">|</span>
        <span>Interactive Compiler Design Parsing Visualizer</span>
      </div>

      <div className="flex items-center gap-4 text-gray-400">
        <span className="flex items-center gap-1">
          <Terminal className="w-3.5 h-3.5 text-emerald-400" />
          <span>7 Deterministic & Precedence Parsers Active</span>
        </span>
        <span className="text-gray-700">•</span>
        <span className="flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
          <span>Dragon Book Compliant Algorithms</span>
        </span>
      </div>

      <div>
        <p className="text-gray-400">© 2026 Academic Compiler Lab. All rights reserved.</p>
      </div>
    </footer>
  );
}
