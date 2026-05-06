import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export default function AdminLoginPage() {
  const { admin, login } = useAuth();
  const navigate = useNavigate();
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm();

  if (admin) return <Navigate to="/admin" replace />;

  async function onSubmit({ email, password }) {
    setLoading(true);
    try { await login(email, password); navigate('/admin', { replace: true }); }
    catch (err) { toast.error(err.response?.data?.error || 'Login failed'); }
    finally { setLoading(false); }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'radial-gradient(ellipse at 50% 0%, #2d1f5e 0%, #0f0f12 60%)' }}>
      <div className="w-full max-w-sm animate-fade-up">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-violet mx-auto mb-4 flex items-center justify-center">
            <div className="w-6 h-6 border-2 border-white rounded-md" />
          </div>
          <h1 className="font-display text-2xl font-bold text-white">Admin Portal</h1>
          <p className="text-ink-400 text-sm mt-1">Sign in to manage client onboarding</p>
        </div>
        <div className="bg-white/5 backdrop-blur border border-white/10 rounded-2xl p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-ink-300">Email</label>
              <input type="email" placeholder="admin@company.com"
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-ink-500 focus:border-violet focus:outline-none focus:ring-2 focus:ring-violet/20 transition-all"
                {...register('email', { required: 'Required' })} />
              {errors.email && <p className="text-xs text-rose-400">{errors.email.message}</p>}
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-ink-300">Password</label>
              <div className="relative">
                <input type={showPw ? 'text' : 'password'} placeholder="••••••••"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 pr-11 text-sm text-white placeholder:text-ink-500 focus:border-violet focus:outline-none focus:ring-2 focus:ring-violet/20 transition-all"
                  {...register('password', { required: 'Required' })} />
                <button type="button" onClick={() => setShowPw(p=>!p)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-200 transition-colors">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-rose-400">{errors.password.message}</p>}
            </div>
            <button type="submit" disabled={loading} className="w-full mt-2 btn bg-violet text-white hover:bg-violet-700 active:scale-[0.98] disabled:opacity-50">
              {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <><LogIn className="w-4 h-4" /> Sign in</>}
            </button>
          </form>
        </div>
        <p className="text-center text-xs text-ink-600 mt-6">Protected area — authorised personnel only</p>
      </div>
    </div>
  );
}
