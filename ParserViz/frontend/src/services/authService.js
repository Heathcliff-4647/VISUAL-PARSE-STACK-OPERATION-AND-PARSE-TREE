import api from './api';

export const authService = {
  async register(fullName, studentCode, password, confirmPassword) {
    const res = await api.post('/auth/register', {
      full_name: fullName,
      student_code: studentCode,
      password,
      confirm_password: confirmPassword,
    });
    if (res.data.token) {
      localStorage.setItem('parserviz_token', res.data.token);
      localStorage.setItem('parserviz_student', JSON.stringify(res.data.student));
    }
    return res.data;
  },

  async login(studentCode, password) {
    const res = await api.post('/auth/login', {
      student_code: studentCode,
      password,
    });
    if (res.data.token) {
      localStorage.setItem('parserviz_token', res.data.token);
      localStorage.setItem('parserviz_student', JSON.stringify(res.data.student));
    }
    return res.data;
  },

  async getMe() {
    const res = await api.get('/auth/me');
    if (res.data.student) {
      localStorage.setItem('parserviz_student', JSON.stringify(res.data.student));
    }
    return res.data;
  },

  logout() {
    localStorage.removeItem('parserviz_token');
    localStorage.removeItem('parserviz_student');
    api.post('/auth/logout').catch(() => {});
  },

  getCurrentStudent() {
    const data = localStorage.getItem('parserviz_student');
    try {
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  isAuthenticated() {
    return !!localStorage.getItem('parserviz_token');
  },
};
