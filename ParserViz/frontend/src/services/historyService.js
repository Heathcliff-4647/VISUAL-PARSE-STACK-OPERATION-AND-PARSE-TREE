import api from './api';

export const historyService = {
  async getHistory(params = {}) {
    const res = await api.get('/history', { params });
    return res.data;
  },

  async getHistoryDetail(id) {
    const res = await api.get(`/history/${id}`);
    return res.data;
  },

  async deleteHistory(id) {
    const res = await api.delete(`/history/${id}`);
    return res.data;
  },

  async downloadReport(id, type = 'pdf') {
    // type: 'pdf' | 'csv' | 'json'
    const res = await api.get(`/reports/${id}/${type}`, {
      responseType: type === 'json' ? 'json' : 'blob',
    });

    if (type === 'json') {
      const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `ParserViz_Session_${id}.json`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } else {
      const blob = new Blob([res.data], {
        type: type === 'pdf' ? 'application/pdf' : 'text/csv',
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `ParserViz_Session_${id}.${type}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    }
  },
};
