import { createContext, useContext, useEffect, useState } from 'react';
import { api, getStoredToken, setStoredToken } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [isManager, setIsManager] = useState(false);
  const [checking, setChecking] = useState(true);
  const [showLoginModal, setShowLoginModal] = useState(false);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setChecking(false);
      return;
    }
    api
      .get('/auth/verify')
      .then(() => setIsManager(true))
      .catch(() => {
        setStoredToken(null);
        setIsManager(false);
      })
      .finally(() => setChecking(false));
  }, []);

  async function login(password) {
    const data = await api.post('/auth/login', { password });
    setStoredToken(data.token);
    setIsManager(true);
    setShowLoginModal(false);
  }

  function logout() {
    setStoredToken(null);
    setIsManager(false);
  }

  return (
    <AuthContext.Provider
      value={{
        isManager,
        checking,
        login,
        logout,
        showLoginModal,
        setShowLoginModal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
