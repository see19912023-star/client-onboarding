import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './hooks/useAuth';

import OnboardingPage  from './pages/OnboardingPage';
import SuccessPage     from './pages/SuccessPage';
import PricingPage     from './pages/PricingPage';
import AdminLoginPage  from './pages/AdminLoginPage';
import AdminDashboard  from './pages/AdminDashboard';
import AdminClientPage from './pages/AdminClientPage';
import BillingPage     from './pages/BillingPage';

// Protect admin routes — must be logged in
function AuthGuard({ children }) {
  const { admin, loading } = useAuth();
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-violet border-t-transparent rounded-full animate-spin" />
    </div>
  );
  if (!admin) return <Navigate to="/admin/login" replace />;
  return children;
}

// Redirect logged-in admins with no active subscription to pricing
function SubGuard({ children }) {
  const { admin, hasActiveSub, loading } = useAuth();
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-violet border-t-transparent rounded-full animate-spin" />
    </div>
  );
  if (!admin) return <Navigate to="/admin/login" replace />;
  if (!hasActiveSub) return <Navigate to="/pricing" replace />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: { fontFamily: 'DM Sans, sans-serif', fontSize: '14px', borderRadius: '12px' },
          }}
        />
        <Routes>
          {/* Fully public */}
          <Route path="/pricing"      element={<PricingPage />} />
          <Route path="/admin/login"  element={<AdminLoginPage />} />

          {/* Public form — but renders a paywall if no active subscription */}
          <Route path="/"             element={<OnboardingPage />} />
          <Route path="/success"      element={<SuccessPage />} />

          {/* Admin — must be logged in + have active sub */}
          <Route path="/admin"         element={<SubGuard><AdminDashboard /></SubGuard>} />
          <Route path="/admin/clients/:id" element={<SubGuard><AdminClientPage /></SubGuard>} />

          {/* Billing — must be logged in (even if sub inactive, to pay) */}
          <Route path="/admin/billing" element={<AuthGuard><BillingPage /></AuthGuard>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
