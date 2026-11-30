import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { loginUser, registerUser, logoutUser, fetchMe } from '../services/api.js';

const AuthContext = createContext(null);

// Keeps the logged-in user in one place so Navbar, pages and admin dashboard can all use it
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(!!localStorage.getItem('authToken'));

  // On page load: if a token is saved, ask the backend who it belongs to
  useEffect(() => {
    if (!localStorage.getItem('authToken')) return;
    fetchMe()
      .then((data) => setUser(data.user))
      .catch(() => localStorage.removeItem('authToken')) // expired / user deleted
      .finally(() => setChecking(false));
  }, []);

  const saveSession = (data) => {
    localStorage.setItem('authToken', data.token);
    setUser(data.user);
    return data.user;
  };

  const register = useCallback(async (form) => saveSession(await registerUser(form)), []);
  const login = useCallback(async (form) => saveSession(await loginUser(form)), []);

  const logout = useCallback(async () => {
    try {
      await logoutUser(); // tells the server to invalidate the token
    } catch {
      // even if the server is unreachable, still log out on this device
    }
    localStorage.removeItem('authToken');
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, checking, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
