import React, { createContext, useState, useEffect, useContext } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Auto-login: Check if token exists on app load
    const token = localStorage.getItem('authToken');
    const storedUser = localStorage.getItem('user');
    
    if (token && storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const handleLoginSuccess = (authResponse) => {
    const payload = authResponse?.data || authResponse || {};
    const token = payload.token || payload.jwtToken || payload.accessToken;
    const customer = payload.customer || payload.user || {
      id: payload.id,
      name: payload.name,
      mobile: payload.mobile,
      email: payload.email,
    };

    if (!token) {
      throw new Error('Authentication token missing from response.');
    }
    
    // Securely store token and minimal user info
    localStorage.setItem('authToken', token);
    localStorage.setItem('user', JSON.stringify(customer));
    
    setUser(customer);
  };

  const logout = () => {
    // Clear auth
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    // Clear all session-scoped data so the next customer starts clean
    localStorage.removeItem('lastOrderId');
    localStorage.removeItem('sessionOrderIds');
    localStorage.removeItem('tableSession');
    localStorage.removeItem('sessionId');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      loading, 
      isAuthenticated: !!user, 
      login: handleLoginSuccess, 
      logout 
    }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

/**
 * Custom hook for accessing auth state
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === null) {
    throw new Error('useAuth must be used within an AuthProvider. Check if App.js is wrapped.');
  }
  return context;
};
