import React, { useState } from 'react';
import { TableProperties, GitCommit, AlertTriangle, Layers, ArrowRight } from 'lucide-react';
import { useParsing } from '../context/ParsingContext';

export default function ParsingTable({ tableDataOverride = null }) {
  const { parseResult, selectedAlgorithm } = useParsing();
  const data = tableDataOverride || parseResult;

  const [activeTab, setActiveTab] = useState('table'); // 'table' | 'states' | 'firstfollow'

  if (!data) {
    return (
      <div className="bg-[#1F2937] border border-gray-800 rounded-xl p-8 text-center text-gray-400">
        <TableProperties className="w-12 h-12 text-gray-600 mx-auto mb-3" />
        <h3 className="text-lg font-semibold text-gray-300">No Parsing Table Available</h3>
        <p className="text-sm mt-1">Execute parsing to generate tables, state closures, and DFA transitions.</p>
      </div>
    );
  }

  const pTable = data.parsing_table;
  const states = data.states || [];
  const firstSets = data.first_sets || {};
  const followSets = data.follow_sets || {};
  const firstvt = data.firstvt || {};
  const lastvt = data.lastvt || {};
  const conflicts = pTable?.conflicts || [];

  return (
    <div className="space-y-6">
      {/* Top Selector / Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-gray-800">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('table')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'table'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                : 'bg-gray-800 text-gray-400 hover:text-gray-200'
            }`}
          >
            Parsing Table Matrix
          </button>

          {states.length > 0 && (
            <button
              onClick={() => setActiveTab('states')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'states'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                  : 'bg-gray-800 text-gray-400 hover:text-gray-200'
              }`}
            >
              DFA State Items ({states.length} States)
            </button>
          )}

          {(Object.keys(firstSets).length > 0 || Object.keys(firstvt).length > 0) && (
            <button
              onClick={() => setActiveTab('firstfollow')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'firstfollow'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                  : 'bg-gray-800 text-gray-400 hover:text-gray-200'
              }`}
            >
              {Object.keys(firstvt).length > 0 ? 'FIRSTVT & LASTVT' : 'FIRST & FOLLOW Sets'}
            </button>
          )}
        </div>

        {/* Conflicts Badge */}
        {conflicts.length > 0 ? (
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-950/80 border border-red-800/80 text-red-400 text-xs font-semibold">
            <AlertTriangle className="w-4 h-4" /> {conflicts.length} Conflicts Detected
          </span>
        ) : (
          <span className="px-3 py-1 rounded-lg bg-emerald-950/60 border border-emerald-800/50 text-emerald-400 text-xs font-medium">
            Table Conflict-Free
          </span>
        )}
      </div>

      {/* Conflicts Callout if any */}
      {conflicts.length > 0 && (
        <div className="p-4 bg-red-950/40 border border-red-800/60 rounded-xl space-y-2 text-xs">
          <h4 className="font-bold text-red-400 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" /> Grammar Conflicts Encountered
          </h4>
          <p className="text-gray-300">
            The generated parsing table has multiple entries in one or more cells, indicating ambiguity or incompatibility with this parser.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
            {conflicts.map((c, idx) => (
              <div key={idx} className="p-2.5 bg-gray-900/90 rounded border border-red-900/50 font-mono text-[11px]">
                {c.non_terminal ? (
                  <span>Cell [{c.non_terminal}, {c.terminal}]: {c.productions?.join(' VS ')}</span>
                ) : c.state !== undefined ? (
                  <span>State {c.state}, Symbol '{c.symbol}' ({c.type}): {c.actions?.join(' | ')}</span>
                ) : (
                  <span>Relation conflict on ({c.terminal_1}, {c.terminal_2}): {c.existing_relation} vs {c.new_relation}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 1: Parsing Table Matrix */}
      {activeTab === 'table' && pTable && (
        <div className="bg-[#1F2937] border border-gray-800 rounded-xl shadow-lg overflow-hidden">
          <div className="p-4 border-b border-gray-800 flex items-center justify-between">
            <h4 className="font-semibold text-sm text-gray-200">
              {data.algorithm} Parsing Table
            </h4>
            <span className="text-xs text-gray-400 font-mono">
              {pTable.rows ? `${pTable.rows.length} rows` : ''}
            </span>
          </div>

          <div className="overflow-x-auto max-h-[500px]">
            {/* LL(1) Style Table */}
            {pTable.columns && pTable.rows && (
              <table className="w-full text-center text-xs font-mono">
                <thead className="bg-gray-900 text-gray-400 sticky top-0 border-b border-gray-800">
                  <tr>
                    <th className="py-2.5 px-4 text-left font-sans">Non-Terminal</th>
                    {pTable.columns.map((col) => (
                      <th key={col} className="py-2.5 px-3 min-w-[70px]">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {pTable.rows.map((row) => (
                    <tr key={row} className="hover:bg-gray-800/60">
                      <td className="py-2 px-4 text-left font-bold text-blue-400 bg-gray-900/40">
                        {row}
                      </td>
                      {pTable.columns.map((col) => {
                        const cellVal = pTable.matrix?.[row]?.[col] || '';
                        const hasConflict = cellVal.includes('CONFLICT');
                        return (
                          <td
                            key={col}
                            className={`py-2 px-2 text-[11px] ${
                              hasConflict
                                ? 'bg-red-950/40 text-red-400 font-bold border border-red-800/40'
                                : cellVal
                                ? 'text-emerald-300'
                                : 'text-gray-600'
                            }`}
                          >
                            {cellVal || '—'}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {/* LR(0) / LR(1) / SLR(1) / LALR(1) Table (ACTION + GOTO) */}
            {pTable.action_columns && pTable.goto_columns && (
              <table className="w-full text-center text-xs font-mono">
                <thead className="bg-gray-900 text-gray-400 sticky top-0 border-b border-gray-800">
                  <tr>
                    <th rowSpan={2} className="py-2 px-4 text-left font-sans border-r border-gray-800">
                      State
                    </th>
                    <th colSpan={pTable.action_columns.length} className="py-1 px-2 border-b border-r border-gray-800 text-blue-400 font-sans uppercase">
                      ACTION Table
                    </th>
                    <th colSpan={pTable.goto_columns.length} className="py-1 px-2 border-b border-gray-800 text-purple-400 font-sans uppercase">
                      GOTO Table
                    </th>
                  </tr>
                  <tr className="bg-gray-900/90 text-gray-400">
                    {pTable.action_columns.map((col) => (
                      <th key={col} className="py-1.5 px-3 min-w-[50px] border-r border-gray-800/50">
                        {col}
                      </th>
                    ))}
                    {pTable.goto_columns.map((col) => (
                      <th key={col} className="py-1.5 px-3 min-w-[50px]">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {pTable.rows.map((rowIdx) => {
                    const rowLabel = pTable.row_labels ? pTable.row_labels[rowIdx] : `I${rowIdx}`;
                    return (
                      <tr key={rowIdx} className="hover:bg-gray-800/60">
                        <td className="py-2 px-4 text-left font-bold text-gray-300 bg-gray-900/40 border-r border-gray-800">
                          {rowLabel}
                        </td>
                        {/* ACTION columns */}
                        {pTable.action_columns.map((col) => {
                          const cellVal = pTable.matrix?.[rowIdx]?.[col] || '';
                          const isShift = cellVal.startsWith('s');
                          const isReduce = cellVal.startsWith('r');
                          const isAccept = cellVal === 'acc';
                          const isConflict = cellVal.includes('CONFLICT');

                          return (
                            <td
                              key={col}
                              className={`py-2 px-2 text-[11px] border-r border-gray-800/50 ${
                                isConflict
                                  ? 'bg-red-950/60 text-red-300 font-bold'
                                  : isAccept
                                  ? 'bg-emerald-950/80 text-emerald-400 font-bold'
                                  : isShift
                                  ? 'text-cyan-400 font-semibold'
                                  : isReduce
                                  ? 'text-amber-400 font-semibold'
                                  : 'text-gray-600'
                              }`}
                            >
                              {cellVal || '—'}
                            </td>
                          );
                        })}
                        {/* GOTO columns */}
                        {pTable.goto_columns.map((col) => {
                          const gotoVal = pTable.matrix?.[rowIdx]?.[col] || '';
                          return (
                            <td key={col} className="py-2 px-2 text-[11px] text-purple-300 font-semibold">
                              {gotoVal || '—'}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}

            {/* Operator Precedence Relations Table */}
            {pTable.terminals && (
              <table className="w-full text-center text-xs font-mono">
                <thead className="bg-gray-900 text-gray-400 sticky top-0 border-b border-gray-800">
                  <tr>
                    <th className="py-2.5 px-4 text-left font-sans">Terminal</th>
                    {pTable.terminals.map((col) => (
                      <th key={col} className="py-2.5 px-3 min-w-[50px]">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {pTable.terminals.map((row) => (
                    <tr key={row} className="hover:bg-gray-800/60">
                      <td className="py-2 px-4 text-left font-bold text-blue-400 bg-gray-900/40">
                        {row}
                      </td>
                      {pTable.terminals.map((col) => {
                        const rel = pTable.matrix?.[row]?.[col] || '';
                        return (
                          <td
                            key={col}
                            className={`py-2 px-2 text-sm font-bold ${
                              rel === '<'
                                ? 'text-cyan-400'
                                : rel === '>'
                                ? 'text-amber-400'
                                : rel === '='
                                ? 'text-emerald-400'
                                : 'text-gray-700'
                            }`}
                          >
                            {rel || '—'}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: DFA Item Sets (LR0, LR1, SLR1, LALR) */}
      {activeTab === 'states' && states.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {states.map((st) => (
            <div
              key={st.state_id}
              className="bg-[#1F2937] border border-gray-800 rounded-xl p-4 shadow-lg hover:border-gray-700 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between pb-2 border-b border-gray-800 mb-3">
                  <span className="font-bold text-sm text-blue-400 font-mono">
                    {st.state_label || `State I${st.state_id}`}
                  </span>
                  {st.merged_from && (
                    <span className="text-[10px] text-gray-400 bg-gray-900 px-2 py-0.5 rounded border border-gray-700">
                      From LR(1): {st.merged_from.join(', ')}
                    </span>
                  )}
                </div>

                <div className="space-y-1.5 font-mono text-xs text-gray-300">
                  {st.items.map((itemStr, iIdx) => (
                    <div key={iIdx} className="p-1.5 bg-gray-900/70 rounded border border-gray-800">
                      {itemStr}
                    </div>
                  ))}
                </div>
              </div>

              {st.transitions && st.transitions.length > 0 && (
                <div className="pt-3 mt-3 border-t border-gray-800 text-xs">
                  <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">
                    Outgoing Transitions:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {st.transitions.map((tr, tIdx) => (
                      <span
                        key={tIdx}
                        className="inline-flex items-center gap-1 font-mono text-[11px] bg-gray-800 px-2 py-0.5 rounded text-gray-300 border border-gray-700"
                      >
                        <b className="text-blue-400">{tr.symbol}</b>
                        <ArrowRight className="w-3 h-3 text-gray-500" />
                        <span className="text-purple-400 font-bold">I{tr.to_state}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: FIRST & FOLLOW or FIRSTVT/LASTVT */}
      {activeTab === 'firstfollow' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* FIRST or FIRSTVT */}
          <div className="bg-[#1F2937] border border-gray-800 rounded-xl p-5 shadow-lg">
            <h4 className="font-bold text-sm text-blue-400 mb-3 flex items-center gap-2">
              <GitCommit className="w-4 h-4" />
              {Object.keys(firstvt).length > 0 ? 'FIRSTVT Sets' : 'FIRST Sets'}
            </h4>
            <div className="space-y-2">
              {Object.entries(Object.keys(firstvt).length > 0 ? firstvt : firstSets).map(([sym, setVals]) => (
                <div key={sym} className="flex items-center justify-between p-2.5 bg-gray-900 rounded-lg border border-gray-800 font-mono text-xs">
                  <span className="font-bold text-gray-200">
                    {Object.keys(firstvt).length > 0 ? `FIRSTVT(${sym})` : `FIRST(${sym})`} =
                  </span>
                  <span className="text-cyan-400 font-bold">
                    {`{ ${Array.isArray(setVals) ? setVals.join(', ') : Array.from(setVals).join(', ')} }`}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* FOLLOW or LASTVT */}
          <div className="bg-[#1F2937] border border-gray-800 rounded-xl p-5 shadow-lg">
            <h4 className="font-bold text-sm text-purple-400 mb-3 flex items-center gap-2">
              <GitCommit className="w-4 h-4" />
              {Object.keys(lastvt).length > 0 ? 'LASTVT Sets' : 'FOLLOW Sets'}
            </h4>
            <div className="space-y-2">
              {Object.entries(Object.keys(lastvt).length > 0 ? lastvt : followSets).map(([sym, setVals]) => (
                <div key={sym} className="flex items-center justify-between p-2.5 bg-gray-900 rounded-lg border border-gray-800 font-mono text-xs">
                  <span className="font-bold text-gray-200">
                    {Object.keys(lastvt).length > 0 ? `LASTVT(${sym})` : `FOLLOW(${sym})`} =
                  </span>
                  <span className="text-purple-400 font-bold">
                    {`{ ${Array.isArray(setVals) ? setVals.join(', ') : Array.from(setVals).join(', ')} }`}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
