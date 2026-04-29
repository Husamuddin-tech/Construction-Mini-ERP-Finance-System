import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 🔥 Initial Auth Check
  useEffect(() => {
    initAuth();
  }, []);

  const initAuth = async () => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (!token) {
      setLoading(false);
      return;
    }

    try {
      // ✅ Use cached user immediately
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }

      // ✅ Validate token with backend
      const res = await authAPI.getProfile();
      const freshUser = res.data;

      setUser(freshUser);
      localStorage.setItem('user', JSON.stringify(freshUser));

    } catch (err) {
      console.error('Auth validation failed:', err);
      logout(); // 🔥 auto cleanup
    } finally {
      setLoading(false);
    }
  };

  // 🔐 Login
  const login = async (email, password) => {
    try {
      setError(null);

      const res = await authAPI.login(email, password);
      const { user, token } = res.data;

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));

      setUser(user);

      return { success: true };

    } catch (err) {
      const message = err.response?.data?.message || 'Login failed';
      setError(message);
      return { success: false, error: message };
    }
  };

  // 📝 Register
  const register = async (userData) => {
    try {
      setError(null);

      const res = await authAPI.register(userData);
      const { user, token } = res.data;

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));

      setUser(user);

      return { success: true };

    } catch (err) {
      const message = err.response?.data?.message || 'Registration failed';
      setError(message);
      return { success: false, error: message };
    }
  };

  // 🚪 Logout
  const logout = () => {
    localStorage.clear(); // 🔥 safer cleanup
    setUser(null);
  };

  // 🔐 Update Password
  const updatePassword = async (currentPassword, newPassword) => {
    try {
      await authAPI.updatePassword(currentPassword, newPassword);
      return { success: true };
    } catch (err) {
      const message =
        err.response?.data?.message || 'Failed to update password';
      return { success: false, error: message };
    }
  };

  // 🎯 Role helpers
  const isAuthenticated = !!user;
  const isAdmin = user?.role === 'Admin';
  const isFinanceManager =
    user?.role === 'Finance Manager' || isAdmin;
  const isProjectManager =
    user?.role === 'Project Manager' || isAdmin;

  const value = {
    user,
    loading,
    error,
    login,
    register,
    logout,
    updatePassword,
    isAuthenticated,
    isAdmin,
    isFinanceManager,
    isProjectManager
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// 🔥 Hook
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};

export default AuthContext;