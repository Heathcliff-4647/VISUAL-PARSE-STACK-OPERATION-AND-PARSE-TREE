import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Code2, FileUp, AlertCircle, Sparkles, CheckCircle2 } from 'lucide-react';
import InputEditor from '../components/InputEditor';
import GrammarEditor from '../components/GrammarEditor';
import FileUploader from '../components/FileUploader';
import AlgorithmSelector from '../components/AlgorithmSelector';
import { useParsing } from '../context/ParsingContext';

export default function InputConfiguration() {
  const {
    grammar,
    setGrammar,
    inputExpr,
    setInputExpr,
    selectedAlgorithm,
    startSymbol,
    executeParsing,
    loading,
    error,
  } = useParsing();

  const navigate = useNavigate();
  const [activeUploadTab, setActiveUploadTab] = useState(false); // toggle file upload panel

  const handleStartParsing = async () => {
    if (!grammar.trim()) {
      alert('Please provide Context-Free Grammar production rules.');
      return;
    }
    if (!inputExpr.trim()) {
      alert('Please provide an input string expression to parse.');
      return;
    }

    try {
      await executeParsing(selectedAlgorithm, grammar, inputExpr, startSymbol);
      // Seamlessly navigate to Stack Operations visualization!
      navigate('/visualizations/stack');
    } catch (err) {
      // Error is stored in ParsingContext and rendered below
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Title & Guide Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <Code2 className="w-6 h-6 text-blue-500" />
            Input & Grammar Configuration
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            Specify your Context-Free Grammar (CFG), target expression, and algorithm. You can type manually or upload documents/images with OCR.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActiveUploadTab(!activeUploadTab)}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
            activeUploadTab
              ? 'bg-blue-950/80 border-blue-600 text-blue-300'
              : 'bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700'
          }`}
        >
          <FileUp className="w-4 h-4 text-blue-400" />
          <span>{activeUploadTab ? 'Hide File Upload Areas' : 'Upload Document or Photo (OCR)'}</span>
        </button>
      </div>

      {/* Global Error Banner */}
      {error && (
        <div className="p-4 bg-red-950/60 border border-red-800/80 rounded-xl flex items-start gap-3 text-xs text-red-300 shadow-md">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold block mb-0.5">Execution / Validation Error:</span>
            <span>{error}</span>
          </div>
        </div>
      )}

      {/* Optional Upload Section */}
      {activeUploadTab && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 bg-gray-900/60 border border-gray-800 rounded-2xl animate-in fade-in duration-300">
          <FileUploader
            title="Upload Grammar File (TXT, PDF, DOCX, Image OCR)"
            targetType="grammar"
            onTextExtracted={(text) => setGrammar(text)}
          />
          <FileUploader
            title="Upload Input Expression (TXT, PDF, DOCX, Image OCR)"
            targetType="input"
            onTextExtracted={(text) => setInputExpr(text)}
          />
        </div>
      )}

      {/* Main Configuration Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Editors (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <GrammarEditor />
          <InputEditor />
        </div>

        {/* Right: Algorithm Selector & Execute Panel (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <AlgorithmSelector onStartParsing={handleStartParsing} isLoading={loading} />

          {/* Quick Syntax Reference Card */}
          <div className="bg-[#1F2937] border border-gray-800 rounded-xl p-5 shadow-lg space-y-3">
            <h4 className="font-semibold text-xs text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Grammar Syntax Rules
            </h4>
            <div className="space-y-2 text-xs text-gray-400">
              <p>
                • Rules format: <code className="text-blue-300">A -&gt; X1 X2 | Y1 Y2</code>
              </p>
              <p>
                • Epsilon represented as: <code className="text-purple-300">ε</code> or <code className="text-purple-300">eps</code>
              </p>
              <p>
                • Multi-character terminals like <code className="text-emerald-300">id</code> are automatically recognized.
              </p>
              <p>
                • To eliminate left recursion for LL(1), click <b>Eliminate Left Recursion</b>.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
