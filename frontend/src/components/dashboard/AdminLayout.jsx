import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Users, LogOut, LayoutDashboard, CreditCard, Zap, Sparkles, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import clsx from 'clsx';

function PlanChip({ plan }) {
  if (plan === 'enterprise') return (
    <div className="flex items-center gap-1.5 px-2.5 py-1 bg-amber-500/10 border border-amber-500/20 rounded-lg">
      <Sparkles className="w-3 h-3 text-amber-400" />
      <span className="text-xs font-bold text-amber-300">Enterprise</span>
    </div>
  );
  return (
    <div className="flex items-center gap-1.5 px-2.5 py-1 bg-violet/10 border border-violet/20 rounded-lg">
      <Zap className="w-3 h-3 text-violet-400" />
      <span className="text-xs font-bold text-violet-300">Pro</span>
    </div>
  );
}

export default function AdminLayout({ children }) {
  const { admin, subscription, hasPrioritySupport, logout } = useAuth();
  const navigate    = useNavigate();
  const { pathname } = useLocation();
  const plan = subscription?.plan;

  function handleLogout() { logout(); navigate('/admin/login'); }

  const navItems = [
    { to: '/admin',          label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/billing',  label: 'Billing',   icon: CreditCard       },
  ];

  return (
    <div className="min-h-screen bg-ink-50 flex">
      <aside className="w-60 bg-ink-950 flex flex-col flex-shrink-0">
        {/* Logo */}
        <div className="px-5 py-6 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-violet flex items-center justify-center">
              <div className="w-4 h-4 border-2 border-white rounded-sm" />
            </div>
            <div>
              <p className="font-display font-bold text-white text-sm">Onboard</p>
              <p className="text-ink-500 text-xs mt-0.5">Admin Portal</p>
            </div>
          </div>
        </div>

        {/* Plan chip */}
        {plan && (
          <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between">
            <PlanChip plan={plan} />
            {hasPrioritySupport && (
              <div className="flex items-center gap-1 text-xs text-amber-400 font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" /> SLA
              </div>
            )}
          </div>
        )}

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <Link key={label} to={to}
              className={clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
                pathname === to ? 'bg-violet text-white' : 'text-ink-400 hover:bg-white/5 hover:text-white',
              )}>
              <Icon className="w-4 h-4 flex-shrink-0" />
              {label}
            </Link>
          ))}
        </nav>

        {/* Admin user */}
        <div className="px-3 py-4 border-t border-white/5">
          <div className="flex items-center gap-3 px-3 py-2 mb-1">
            <div className="w-7 h-7 rounded-lg bg-violet/20 flex items-center justify-center text-xs font-bold text-violet-300 flex-shrink-0">
              {admin?.name?.[0] || 'A'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-ink-200 truncate">{admin?.name}</p>
              <p className="text-xs text-ink-500 truncate">{admin?.email}</p>
            </div>
          </div>
          <button onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-ink-400 hover:text-rose-400 hover:bg-rose-400/5 transition-all">
            <LogOut className="w-4 h-4" /> Sign out
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
}
