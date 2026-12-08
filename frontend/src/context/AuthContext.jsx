import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('medislot_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('medislot_token'));
  const [role, setRole] = useState(() => localStorage.getItem('medislot_role'));

  /**
   * Stores authenticated user details in context state and localStorage.
   */
  const login = (userData, authToken, userRole) => {
    setUser(userData);
    setToken(authToken);
    setRole(userRole);
    localStorage.setItem('medislot_user', JSON.stringify(userData));
    localStorage.setItem('medislot_token', authToken);
    localStorage.setItem('medislot_role', userRole);
  };

  /**
   * Clears authentication state and localStorage on logout.
   */
  const logout = () => {
    setUser(null);
    setToken(null);
    setRole(null);
    localStorage.removeItem('medislot_user');
    localStorage.removeItem('medislot_token');
    localStorage.removeItem('medislot_role');
  };

  return (
    <AuthContext.Provider value={{ user, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
