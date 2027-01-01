import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api, { TOKEN_STORAGE_KEY } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY));
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)));
  const [authError, setAuthError] = useState('');

  const clearAuthError = useCallback(() => setAuthError(''), []);

  const persistSession = useCallback((nextToken, nextUser) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, nextToken);
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    let isMounted = true;

    const verifyExistingSession = async () => {
      if (!token) {
        if (isMounted) setLoading(false);
        return;
      }

      try {
        const { data } = await api.get('/auth/me');
        if (isMounted && data?.user) {
          setUser(data.user);
        }
      } catch {
        if (isMounted) {
          clearSession();
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    verifyExistingSession();

    return () => {
      isMounted = false;
    };
  }, [token, clearSession]);

  const register = async ({ name, email, password }) => {
    setAuthError('');
    try {
      const { data } = await api.post('/auth/register', { name, email, password });
      persistSession(data.token, data.user);
      return { success: true };
    } catch (error) {
      const message =
        error.response?.data?.message || 'Unable to create account. Please try again.';
      setAuthError(message);
      return { success: false, message };
    }
  };

  const login = async ({ email, password }) => {
    setAuthError('');
    try {
      const { data } = await api.post('/auth/login', { email, password });
      persistSession(data.token, data.user);
      return { success: true };
    } catch (error) {
      const message =
        error.response?.data?.message || 'Invalid credentials. Please try again.';
      setAuthError(message);
      return { success: false, message };
    }
  };

  const logout = async () => {
    try {
      if (token) {
        await api.post('/auth/logout');
      }
    } catch {
      // Clear local session even if the server request fails
    } finally {
      clearSession();
    }
  };

  const updateProfile = async (updates) => {
    const { data } = await api.put('/auth/profile', updates);
    if (data?.user) {
      setUser(data.user);
    }
    return data.user;
  };

  const changePassword = async ({ currentPassword, newPassword }) => {
    const { data } = await api.put('/auth/password', {
      currentPassword,
      newPassword,
    });
    return data;
  };

  const value = {
    user,
    token,
    loading,
    isAuthenticated: Boolean(user && token),
    authError,
    clearAuthError,
    register,
    login,
    logout,
    updateProfile,
    changePassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
