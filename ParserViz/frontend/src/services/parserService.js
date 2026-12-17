import api from './api';

export const parserService = {
  async executeParsing(algorithm, grammar, input, startSymbol) {
    const res = await api.post('/parser/execute', {
      algorithm,
      grammar,
      input,
      start_symbol: startSymbol || undefined,
    });
    return res.data;
  },

  async validateGrammar(grammar, startSymbol) {
    const res = await api.post('/grammar/validate', {
      grammar,
      start_symbol: startSymbol || undefined,
    });
    return res.data;
  },

  async analyzeGrammar(grammar, startSymbol) {
    const res = await api.post('/grammar/analyze', {
      grammar,
      start_symbol: startSymbol || undefined,
    });
    return res.data;
  },

  async getFirstFollow(grammar, startSymbol) {
    const res = await api.post('/grammar/first-follow', {
      grammar,
      start_symbol: startSymbol || undefined,
    });
    return res.data;
  },

  async transformGrammar(grammar, type) {
    const res = await api.post('/grammar/transform', {
      grammar,
      type, // 'left_recursion' or 'left_factoring'
    });
    return res.data;
  },

  async uploadInputFile(file) {
    const formData = new FormData();
    formData.append('file', file);
    const res = await api.post('/upload/input', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },

  async uploadGrammarFile(file) {
    const formData = new FormData();
    formData.append('file', file);
    const res = await api.post('/upload/grammar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },
};
