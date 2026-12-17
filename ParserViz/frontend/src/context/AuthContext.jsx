import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [student, setStudent] = useState(authService.getCurrentStudent());
  const [loading, setLoading] = useState(true);
  const [dashboardStats, setDashboardStats] = useState(null);

  useEffect(() => {
    if (authService.isAuthenticated()) {
      authService
        .getMe()
        .then((data) => {
          setStudent(data.student);
          setDashboardStats(data.stats);
        })
        .catch(() => {
          setStudent(null);
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (studentCode, password) => {
    const data = await authService.login(studentCode, password);
    setStudent(data.student);
    return data;
  };

  const register = async (fullName, studentCode, password, confirmPassword) => {
    const data = await authService.register(fullName, studentCode, password, confirmPassword);
    setStudent(data.student);
    return data;
  };

  const logout = () => {
    authService.logout();
    setStudent(null);
    setDashboardStats(null);
  };

  const refreshStats = async () => {
    try {
      const data = await authService.getMe();
      setDashboardStats(data.stats);
    } catch {}
  };

  return (
    <AuthContext.Provider
      value={{
        student,
        loading,
        isAuthenticated: !!student,
        dashboardStats,
        login,
        register,
        logout,
        refreshStats,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
