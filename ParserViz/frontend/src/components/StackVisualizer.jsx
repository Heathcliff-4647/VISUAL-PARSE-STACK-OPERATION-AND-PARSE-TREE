import React, { useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Sliders,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Layers,
  ArrowUp
} from 'lucide-react';
import { useParsing } from '../context/ParsingContext';

export default function StackVisualizer() {
  const {
    parseResult,
    currentStepIndex,
    setCurrentStepIndex,
    playbackSpeed,
    setPlaybackSpeed,
    isPlaying,
    setIsPlaying,
  } = useParsing();

  const timerRef = useRef(null);

  const steps = parseResult?.steps || [];
  const currentStep = steps[currentStepIndex] || null;
  const isAccepted = parseResult?.accepted;
  const isLastStep = currentStepIndex >= steps.length - 1;

  // Playback timer effect
  useEffect(() => {
    if (isPlaying) {
      if (isLastStep) {
        setIsPlaying(false);
        return;
      }
      timerRef.current = setTimeout(() => {
        setCurrentStepIndex((prev) => {
          if (prev < steps.length - 1) {
            return prev + 1;
          } else {
            setIsPlaying(false);
            return prev;
          }
        });
      }, playbackSpeed);
    } else {
      if (timerRef.current) clearTimeout(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isPlaying, currentStepIndex, steps.length, playbackSpeed, isLastStep, setIsPlaying, setCurrentStepIndex]);

  const handleNext = () => {
    if (currentStepIndex < steps.length - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
    }
  };

  const handlePrev = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(currentStepIndex - 1);
    }
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentStepIndex(0);
  };

  const togglePlay = () => {
    if (isLastStep) {
      setCurrentStepIndex(0);
      setIsPlaying(true);
    } else {
      setIsPlaying(!isPlaying);
    }
  };

  if (!parseResult || steps.length === 0) {
    return (
      <div className="bg-[#1F2937] border border-gray-800 rounded-xl p-8 text-center text-gray-400">
        <Layers className="w-12 h-12 text-gray-600 mx-auto mb-3" />
        <h3 className="text-lg font-semibold text-gray-300">No Stack Data Available</h3>
        <p className="text-sm mt-1">Execute a parsing operation to visualize stack operations step-by-step.</p>
      </div>
    );
  }

  const stackItems = currentStep?.stack || [];

  return (
    <div className="space-y-6">
      {/* Top Controls & Status Bar */}
      <div className="bg-[#1F2937] border border-gray-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4 shadow-lg">
        {/* Playback Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleReset}
            title="Reset to Start"
            className="p-2 rounded-lg bg-gray-800 text-gray-300 hover:bg-gray-700 hover:text-white transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={handlePrev}
            disabled={currentStepIndex === 0}
            title="Previous Step"
            className="p-2 rounded-lg bg-gray-800 text-gray-300 hover:bg-gray-700 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={togglePlay}
            title={isPlaying ? 'Pause' : 'Play'}
            className="px-4 py-2 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-500 flex items-center gap-2 shadow-md shadow-blue-600/30 transition-all cursor-pointer"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
            <span className="text-xs uppercase font-semibold">{isPlaying ? 'Pause' : 'Play'}</span>
          </button>
          <button
            onClick={handleNext}
            disabled={isLastStep}
            title="Next Step"
            className="p-2 rounded-lg bg-gray-800 text-gray-300 hover:bg-gray-700 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Step Scrubber */}
        <div className="flex items-center gap-3 flex-1 min-w-[200px] max-w-md">
          <span className="text-xs font-mono text-gray-400 whitespace-nowrap">
            Step <b className="text-blue-400">{currentStepIndex + 1}</b> / {steps.length}
          </span>
          <input
            type="range"
            min={0}
            max={steps.length - 1}
            value={currentStepIndex}
            onChange={(e) => {
              setIsPlaying(false);
              setCurrentStepIndex(Number(e.target.value));
            }}
            className="w-full accent-blue-500 cursor-pointer"
          />
        </div>

        {/* Playback Speed Controls */}
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-gray-400" />
          <span className="text-xs text-gray-400 font-medium">Speed:</span>
          <select
            value={playbackSpeed}
            onChange={(e) => setPlaybackSpeed(Number(e.target.value))}
            className="bg-gray-800 border border-gray-700 rounded-lg text-xs text-gray-200 px-2.5 py-1.5 focus:outline-none focus:border-blue-500"
          >
            <option value={1500}>0.6x (Slow)</option>
            <option value={1000}>1.0x (Normal)</option>
            <option value={500}>2.0x (Fast)</option>
            <option value={200}>5.0x (Rapid)</option>
          </select>
        </div>

        {/* Final Status Badge */}
        <div>
          {isLastStep ? (
            isAccepted ? (
              <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-950/80 border border-emerald-800/80 text-emerald-400 text-xs font-semibold">
                <CheckCircle2 className="w-4 h-4" /> Accepted
              </span>
            ) : (
              <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-950/80 border border-red-800/80 text-red-400 text-xs font-semibold">
                <XCircle className="w-4 h-4" /> Rejected
              </span>
            )
          ) : (
            <span className="px-3 py-1.5 rounded-lg bg-blue-950/80 border border-blue-800/50 text-blue-400 text-xs font-mono">
              In Progress
            </span>
          )}
        </div>
      </div>

      {/* Main Split: Vertical Stack Graphic + Current Operation Callout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Vertical Stack Display (5 cols) */}
        <div className="lg:col-span-5 bg-[#1F2937] border border-gray-800 rounded-xl p-5 shadow-lg flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-gray-800 mb-4">
            <h4 className="font-semibold text-sm text-gray-200 flex items-center gap-2">
              <Layers className="w-4 h-4 text-blue-400" />
              Vertical Parsing Stack
            </h4>
            <span className="text-[11px] font-mono text-gray-400">
              Depth: <b className="text-gray-200">{stackItems.length}</b>
            </span>
          </div>

          {/* Stack Container */}
          <div className="flex-1 min-h-[360px] max-h-[460px] overflow-y-auto flex flex-col-reverse items-center justify-start p-4 bg-gray-900/80 rounded-xl border border-dashed border-gray-800 gap-2">
            {stackItems.length === 0 ? (
              <p className="text-xs text-gray-500 my-auto">Stack is Empty</p>
            ) : (
              stackItems.map((item, idx) => {
                const isTop = idx === stackItems.length - 1;
                const isState = !isNaN(Number(item));
                return (
                  <div
                    key={idx}
                    className={`w-full max-w-[280px] py-2 px-4 rounded-lg flex items-center justify-between font-mono text-sm transition-all transform duration-300 shadow-md ${
                      isTop
                        ? 'bg-gradient-to-r from-amber-600/30 to-amber-500/20 border-2 border-amber-500 text-amber-200 scale-102 ring-2 ring-amber-500/20'
                        : isState
                        ? 'bg-gray-800/90 border border-gray-700 text-gray-300'
                        : 'bg-blue-950/60 border border-blue-700/60 text-blue-300'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-gray-500 font-sans w-5">#{idx}</span>
                      <span className="font-bold text-base">{item}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      {isState && <span className="text-[10px] text-gray-400 font-sans uppercase">State</span>}
                      {isTop && (
                        <span className="flex items-center gap-1 text-[11px] font-semibold text-amber-400 uppercase tracking-wider bg-amber-950/90 px-2 py-0.5 rounded border border-amber-700/60">
                          <ArrowUp className="w-3 h-3" /> Top
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Stack Legend */}
          <div className="pt-3 mt-3 border-t border-gray-800/80 flex items-center justify-between text-[11px] text-gray-400">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-amber-500 inline-block"></span> Stack Top
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-blue-500 inline-block"></span> Symbol
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-gray-600 inline-block"></span> State ID
            </span>
          </div>
        </div>

        {/* Right: Step Details, Remaining Input & Action Breakdown (7 cols) */}
        <div className="lg:col-span-7 space-y-4 flex flex-col">
          {/* Action Callout Box */}
          <div className="bg-[#1F2937] border border-gray-800 rounded-xl p-5 shadow-lg">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs uppercase tracking-wider font-semibold text-gray-400">
                Current Parsing Action
              </span>
              <span className="text-xs font-mono text-blue-400 bg-blue-950/80 px-2 py-0.5 rounded border border-blue-800/50">
                Step {currentStep?.step_number || currentStepIndex + 1}
              </span>
            </div>

            <h3 className="text-lg font-bold text-gray-100 flex items-center gap-2">
              <ArrowRight className="w-5 h-5 text-blue-400 shrink-0" />
              <span>{currentStep?.action || 'Initial Configuration'}</span>
            </h3>

            {currentStep?.production_rule && (
              <div className="mt-3 p-3 bg-gray-900/90 rounded-lg border border-gray-700/80 flex items-center justify-between">
                <span className="text-xs text-gray-400 font-medium">Applied Production Rule:</span>
                <span className="font-mono text-sm font-bold text-emerald-400 bg-emerald-950/60 px-2.5 py-1 rounded border border-emerald-800/50">
                  {currentStep.production_rule}
                </span>
              </div>
            )}
          </div>

          {/* Remaining Input Stream */}
          <div className="bg-[#1F2937] border border-gray-800 rounded-xl p-5 shadow-lg">
            <span className="text-xs uppercase tracking-wider font-semibold text-gray-400 block mb-2">
              Remaining Input Stream
            </span>
            <div className="p-3 bg-gray-900 rounded-lg border border-gray-800 font-mono text-base text-gray-200 tracking-wide flex items-center justify-between">
              <span>{currentStep?.remaining_input || '$'}</span>
              <span className="text-xs text-gray-500 font-sans">Lookahead / Buffer</span>
            </div>
          </div>

          {/* Algorithm Info Card */}
          <div className="bg-[#1F2937] border border-gray-800 rounded-xl p-5 shadow-lg flex-1">
            <span className="text-xs uppercase tracking-wider font-semibold text-gray-400 block mb-2">
              Parser Engine Details
            </span>
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="p-3 bg-gray-900/60 rounded-lg border border-gray-800">
                <span className="text-gray-400 block mb-1">Algorithm:</span>
                <span className="font-bold text-gray-200">{parseResult.algorithm}</span>
              </div>
              <div className="p-3 bg-gray-900/60 rounded-lg border border-gray-800">
                <span className="text-gray-400 block mb-1">Total Steps:</span>
                <span className="font-bold text-blue-400 font-mono">{parseResult.total_steps}</span>
              </div>
              <div className="p-3 bg-gray-900/60 rounded-lg border border-gray-800 col-span-2">
                <span className="text-gray-400 block mb-1">Decision Strategy:</span>
                <span className="text-gray-300">
                  {currentStep?.state_data?.type === 'shift'
                    ? `Shift token into stack and transition DFA state.`
                    : currentStep?.state_data?.type === 'reduce'
                    ? `Handle identified. Replace RHS symbols with non-terminal LHS and consult GOTO.`
                    : currentStep?.state_data?.matched
                    ? `Top of stack matches current input symbol. Advance stream pointer.`
                    : currentStep?.state_data?.accepted
                    ? `Input completely derived according to CFG grammar.`
                    : `Evaluating next step.`}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom: Complete Synchronized Trace Table */}
      <div className="bg-[#1F2937] border border-gray-800 rounded-xl shadow-lg overflow-hidden">
        <div className="p-4 border-b border-gray-800 flex items-center justify-between">
          <h4 className="font-semibold text-sm text-gray-200">Parsing Trace Table</h4>
          <span className="text-xs text-gray-400">Click any row to jump to step</span>
        </div>

        <div className="overflow-x-auto max-h-[320px]">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-gray-900/80 text-gray-400 uppercase font-sans text-[11px] sticky top-0 border-b border-gray-800">
              <tr>
                <th className="py-2.5 px-4 w-16">Step</th>
                <th className="py-2.5 px-4">Stack</th>
                <th className="py-2.5 px-4">Remaining Input</th>
                <th className="py-2.5 px-4">Action</th>
                <th className="py-2.5 px-4">Production Rule</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/60">
              {steps.map((s, idx) => {
                const isCurrent = idx === currentStepIndex;
                const stackStr = Array.isArray(s.stack) ? s.stack.join(' ') : String(s.stack);
                return (
                  <tr
                    key={idx}
                    onClick={() => {
                      setIsPlaying(false);
                      setCurrentStepIndex(idx);
                    }}
                    className={`cursor-pointer transition-colors ${
                      isCurrent
                        ? 'bg-blue-600/20 text-white font-semibold border-l-4 border-blue-500'
                        : 'hover:bg-gray-800/60 text-gray-300'
                    }`}
                  >
                    <td className="py-2 px-4 font-bold text-gray-400">{s.step_number}</td>
                    <td className="py-2 px-4 text-blue-300">{stackStr}</td>
                    <td className="py-2 px-4 text-gray-200">{s.remaining_input}</td>
                    <td className="py-2 px-4 font-sans text-gray-200">{s.action}</td>
                    <td className="py-2 px-4 text-emerald-400">{s.production_rule || '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
