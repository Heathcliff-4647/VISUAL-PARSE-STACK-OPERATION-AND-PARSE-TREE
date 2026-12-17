import React, { createContext, useContext, useState } from 'react';
import { parserService } from '../services/parserService';

const ParsingContext = createContext(null);

export const SAMPLE_GRAMMARS = {
  ll1_arithmetic: {
    name: 'LL(1) Arithmetic Expressions',
    algorithm: 'll1',
    startSymbol: 'E',
    input: 'id + id * id',
    grammar: `E -> T E'
E' -> + T E' | ε
T -> F T'
T' -> * F T' | ε
F -> ( E ) | id`,
    description: 'Classic non-left-recursive arithmetic grammar suitable for predictive parsing.'
  },
  slr1_classic: {
    name: 'SLR(1) Standard Expressions',
    algorithm: 'slr1',
    startSymbol: 'E',
    input: 'id + id * id',
    grammar: `E -> E + T | T
T -> T * F | F
F -> ( E ) | id`,
    description: 'Left-recursive grammar correctly parsed by SLR(1) using FOLLOW set lookaheads.'
  },
  lr0_simple: {
    name: 'LR(0) Branching Grammar',
    algorithm: 'lr0',
    startSymbol: 'S',
    input: 'a c',
    grammar: `S -> a A | b B
A -> c
B -> c`,
    description: 'Conflict-free LR(0) language demonstrating deterministic shift and reduce actions.'
  },
  lr1_canonical: {
    name: 'LR(1) / LALR(1) Canonical Grammar',
    algorithm: 'lr1',
    startSymbol: 'S',
    input: 'c d d',
    grammar: `S -> C C
C -> c C | d`,
    description: 'Classic textbook grammar requiring lookaheads to distinguish state closures.'
  },
  operator_precedence: {
    name: 'Operator Precedence Expressions',
    algorithm: 'operator-precedence',
    startSymbol: 'E',
    input: 'id + id * id',
    grammar: `E -> E + E | E * E | ( E ) | id`,
    description: 'Ambiguous operator grammar evaluated strictly using FIRSTVT/LASTVT precedence.'
  },
  shift_reduce_eager: {
    name: 'Shift-Reduce Demonstration',
    algorithm: 'shift-reduce',
    startSymbol: 'E',
    input: 'id + id * id',
    grammar: `E -> E + T | T
T -> T * F | F
F -> id`,
    description: 'Step-by-step bottom-up stack reduction demonstration with handle identification.'
  }
};

export const ALGORITHM_OPTIONS = [
  { id: 'll1', name: 'LL(1) Predictive Parser', category: 'Top-Down', requires: 'No left-recursion, No FIRST/FOLLOW conflicts' },
  { id: 'lr0', name: 'LR(0) Parser', category: 'Bottom-Up (LR)', requires: 'Augmented grammar, LR(0) items, zero conflicts' },
  { id: 'lr1', name: 'Canonical LR(1) Parser', category: 'Bottom-Up (LR)', requires: 'Items with lookahead symbols, most powerful deterministic LR' },
  { id: 'slr1', name: 'SLR(1) Parser', category: 'Bottom-Up (LR)', requires: 'LR(0) item sets + FOLLOW-guided reductions' },
  { id: 'lalr', name: 'LALR(1) Parser', category: 'Bottom-Up (LR)', requires: 'Merged LR(1) cores, compact practical tables' },
  { id: 'operator-precedence', name: 'Operator Precedence Parser', category: 'Bottom-Up (Precedence)', requires: 'No epsilon rules, no adjacent non-terminals' },
  { id: 'shift-reduce', name: 'Shift-Reduce Parser', category: 'Bottom-Up (General)', requires: 'General handle-pruning demonstration' }
];

export const ParsingProvider = ({ children }) => {
  const [grammar, setGrammar] = useState(SAMPLE_GRAMMARS.ll1_arithmetic.grammar);
  const [inputExpr, setInputExpr] = useState(SAMPLE_GRAMMARS.ll1_arithmetic.input);
  const [selectedAlgorithm, setSelectedAlgorithm] = useState('ll1');
  const [startSymbol, setStartSymbol] = useState('E');

  const [parseResult, setParseResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Visualization step state
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1000); // 1 sec default
  const [isPlaying, setIsPlaying] = useState(false);

  const loadSample = (sampleKey) => {
    const s = SAMPLE_GRAMMARS[sampleKey];
    if (s) {
      setGrammar(s.grammar);
      setInputExpr(s.input);
      setSelectedAlgorithm(s.algorithm);
      setStartSymbol(s.startSymbol);
      setParseResult(null);
      setCurrentStepIndex(0);
      setIsPlaying(false);
      setError(null);
    }
  };

  const executeParsing = async (algo, gText, expr, sSymbol) => {
    setLoading(true);
    setError(null);
    setIsPlaying(false);
    try {
      const activeAlgo = algo || selectedAlgorithm;
      const activeG = gText !== undefined ? gText : grammar;
      const activeInput = expr !== undefined ? expr : inputExpr;
      const activeStart = sSymbol || startSymbol;

      const data = await parserService.executeParsing(activeAlgo, activeG, activeInput, activeStart);
      setParseResult(data.result);
      setCurrentStepIndex(0);
      return data.result;
    } catch (err) {
      const msg = err.response?.data?.error || err.message || 'Parsing execution failed.';
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const loadSavedSession = (historyData) => {
    setGrammar(historyData.grammar);
    setInputExpr(historyData.input_expression);
    setStartSymbol(historyData.start_symbol);

    // Map algorithm name to id
    const found = ALGORITHM_OPTIONS.find(a => a.name.toLowerCase() === historyData.algorithm.toLowerCase() || a.id === historyData.algorithm);
    if (found) setSelectedAlgorithm(found.id);

    setParseResult({
      algorithm: historyData.algorithm,
      accepted: historyData.accepted,
      total_steps: historyData.total_steps,
      steps: historyData.steps || [],
      parse_tree: historyData.tree,
      history_id: historyData.id
    });
    setCurrentStepIndex(0);
    setIsPlaying(false);
  };

  return (
    <ParsingContext.Provider
      value={{
        grammar,
        setGrammar,
        inputExpr,
        setInputExpr,
        selectedAlgorithm,
        setSelectedAlgorithm,
        startSymbol,
        setStartSymbol,
        parseResult,
        setParseResult,
        loading,
        error,
        setError,
        currentStepIndex,
        setCurrentStepIndex,
        playbackSpeed,
        setPlaybackSpeed,
        isPlaying,
        setIsPlaying,
        loadSample,
        executeParsing,
        loadSavedSession,
      }}
    >
      {children}
    </ParsingContext.Provider>
  );
};

export const useParsing = () => useContext(ParsingContext);
