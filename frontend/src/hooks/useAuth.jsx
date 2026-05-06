import { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin,        setAdmin]        = useState(null);
  const [subscription, setSubscription] = useState(null);
  const [loading,      setLoading]      = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    if (!token) { setLoading(false); return; }
    api.get('/auth/me')
      .then(r => { setAdmin(r.data.admin); setSubscription(r.data.subscription); })
      .catch(() => localStorage.removeItem('admin_token'))
      .finally(() => setLoading(false));
  }, []);

  async function login(email, password) {
    const r = await api.post('/auth/login', { email, password });
    localStorage.setItem('admin_token', r.data.token);
    setAdmin(r.data.admin);
    setSubscription(r.data.subscription);
    return r.data;
  }

  function logout() {
    localStorage.removeItem('admin_token');
    setAdmin(null);
    setSubscription(null);
  }

  function refreshSubscription() {
    return api.get('/subscriptions/current')
      .then(r => { setSubscription(r.data.subscription); return r.data.subscription; });
  }

  const plan = subscription?.plan || null;
  const isActive = subscription && ['active', 'trialing'].includes(subscription.status);

  // All paid plans have full access — feature differences are only Pro vs Enterprise
  const hasActiveSub       = isActive && !!plan;
  const hasPrioritySupport = plan === 'enterprise' && isActive;

  return (
    <AuthContext.Provider value={{
      admin, subscription, loading,
      plan, hasActiveSub, hasPrioritySupport,
      login, logout, refreshSubscription,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() { return useContext(AuthContext); }
