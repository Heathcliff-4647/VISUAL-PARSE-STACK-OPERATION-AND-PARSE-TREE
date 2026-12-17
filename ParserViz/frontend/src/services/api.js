import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach Authorization header if token exists in localStorage
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('parserviz_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Intercept 401 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // If unauthorized, token might be expired
      const isAuthEndpoint = error.config.url.includes('/auth/');
      if (!isAuthEndpoint) {
        localStorage.removeItem('parserviz_token');
        localStorage.removeItem('parserviz_student');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
