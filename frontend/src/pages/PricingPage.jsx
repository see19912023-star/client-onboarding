import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, X, Zap, Sparkles, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import clsx from 'clsx';
import api from '../utils/api';
import { useAuth } from '../hooks/useAuth';
import { Spinner } from '../components/ui';

const PLAN_CONFIG = {
  pro: {
    icon: Zap,
    highlight: false,
    ring: 'border-ink-200',
    iconBg: 'bg-violet-50',
    iconColor: 'text-violet',
    btnClass: 'btn-primary',
  },
  enterprise: {
    icon: Sparkles,
    highlight: true,
    ring: 'border-amber-300',
    iconBg: 'bg-amber-50',
    iconColor: 'text-amber-600',
    btnClass: 'btn-gold',
  },
};

const COMPARISON = [
  { label: 'Submissions / month',   pro: '50',  enterprise: 'Unlimited' },
  { label: 'Onboarding form',       pro: true,  enterprise: true },
  { label: 'File uploads',          pro: true,  enterprise: true },
  { label: 'Admin dashboard',       pro: true,  enterprise: true },
  { label: 'CRM notes',             pro: true,  enterprise: true },
  { label: 'Email notifications',   pro: true,  enterprise: true },
  { label: 'Draft saving',          pro: true,  enterprise: true },
  { label: 'Priority support',      pro: false, enterprise: true },
  { label: 'SLA badge',             pro: false, enterprise: true },
];

function FeatureCell({ v }) {
  if (v === true)  return <Check className="w-5 h-5 text-emerald-500 mx-auto" />;
  if (v === false) return <X className="w-4 h-4 text-ink-200 mx-auto" />;
  return <span className="text-sm font-bold text-ink-800">{v}</span>;
}

function PlanCard({ plan, isCurrent, onUpgrade, loading }) {
  const cfg = PLAN_CONFIG[plan.id];
  const Icon = cfg.icon;

  return (
    <div className={clsx(
      'relative flex flex-col rounded-3xl border-2 p-8 bg-white transition-all duration-200',
      cfg.ring,
      cfg.highlight && 'shadow-2xl shadow-amber-100/50 -translate-y-1',
    )}>
      {cfg.highlight && (
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-amber-500 text-white text-xs font-bold px-4 py-1.5 rounded-full shadow-lg">
          ⭐ Best Value
        </div>
      )}

      <div className="mb-6">
        <div className="flex items-center gap-3 mb-4">
          <div className={clsx('w-10 h-10 rounded-2xl flex items-center justify-center', cfg.iconBg)}>
            <Icon className={clsx('w-5 h-5', cfg.iconColor)} />
          </div>
          <span className="font-display font-bold text-2xl text-ink-900">{plan.name}</span>
          {isCurrent && (
            <span className="ml-auto text-xs bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full font-semibold border border-emerald-200">
              Current Plan
            </span>
          )}
        </div>

        <div className="flex items-end gap-1.5">
          <span className="font-display text-5xl font-black text-ink-950">£{plan.price}</span>
          <span className="text-ink-400 mb-1.5">/ month</span>
        </div>
        <p className="text-sm text-ink-400 mt-1">Billed monthly · Cancel anytime</p>
      </div>

      <ul className="space-y-3 flex-1 mb-8">
        {plan.features.map(f => (
          <li key={f} className="flex items-start gap-2.5 text-sm text-ink-700">
            <Check className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
            {f}
          </li>
        ))}
        {plan.missing?.map(f => (
          <li key={f} className="flex items-start gap-2.5 text-sm text-ink-300 line-through">
            <X className="w-4 h-4 text-ink-200 flex-shrink-0 mt-0.5" />
            {f}
          </li>
        ))}
      </ul>

      {isCurrent ? (
        <button disabled className="btn bg-emerald-50 text-emerald-600 border border-emerald-200 w-full justify-center cursor-default">
          <Check className="w-4 h-4" /> Active Plan
        </button>
      ) : (
        <button
          onClick={() => onUpgrade(plan.id)}
          disabled={loading === plan.id}
          className={clsx(cfg.btnClass, 'w-full justify-center py-3 text-base')}
        >
          {loading === plan.id
            ? <Spinner size="sm" />
            : `Get ${plan.name} →`}
        </button>
      )}
    </div>
  );
}

export default function PricingPage() {
  const { admin, subscription, refreshSubscription } = useAuth();
  const [plans,       setPlans]       = useState([]);
  const [loading,     setLoading]     = useState(null);
  const [pageLoading, setPageLoading] = useState(true);
  const [searchParams] = useSearchParams();

  useEffect(() => {
    api.get('/subscriptions/plans')
      .then(r => setPlans(r.data.plans))
      .catch(() => toast.error('Failed to load plans'))
      .finally(() => setPageLoading(false));
  }, []);

  useEffect(() => {
    if (searchParams.get('success') === 'true' && admin) {
      toast.success('🎉 Subscription activated! Your form is now live.');
      refreshSubscription?.();
    }
  }, [searchParams]);

  async function handleUpgrade(planId) {
    if (!admin) {
      // Not logged in — send to login first, then redirect back to pricing
      window.location.href = `/admin/login?redirect=/pricing`;
      return;
    }
    setLoading(planId);
    try {
      const r = await api.post('/subscriptions/checkout', { planId });
      window.location.href = r.data.checkoutUrl;
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to start checkout. Please try again.');
      setLoading(null);
    }
  }

  const currentPlan = subscription?.plan;

  return (
    <div className="min-h-screen" style={{ background: 'radial-gradient(ellipse at 50% 0%, #1a0f2e 0%, #0f0f12 55%)' }}>
      {/* Nav */}
      <nav className="px-6 py-5 flex items-center justify-between max-w-5xl mx-auto">
        <Link to="/" className="flex items-center gap-2 text-ink-400 hover:text-white transition-colors text-sm">
          <ArrowLeft className="w-4 h-4" /> Back
        </Link>
        {admin
          ? <Link to="/admin" className="btn-secondary text-sm py-2">Dashboard</Link>
          : <Link to="/admin/login" className="btn-primary text-sm py-2">Admin Login</Link>}
      </nav>

      {/* Hero */}
      <div className="text-center pt-12 pb-16 px-4">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-violet/10 border border-violet/20 rounded-full mb-6">
          <Zap className="w-3.5 h-3.5 text-violet-300" />
          <span className="text-xs font-semibold text-violet-300 tracking-wide uppercase">Paid Plans Only</span>
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-black text-white mb-4">
          Choose your plan
        </h1>
        <p className="text-ink-400 text-lg max-w-lg mx-auto">
          Subscribe to activate your onboarding form and admin dashboard. Cancel anytime.
        </p>
      </div>

      <div className="max-w-4xl mx-auto px-4 pb-20">
        {/* Plan cards */}
        {pageLoading ? (
          <div className="flex justify-center py-20"><Spinner size="lg" /></div>
        ) : (
          <div className="grid md:grid-cols-2 gap-8 items-start">
            {plans.map(plan => (
              <PlanCard
                key={plan.id}
                plan={plan}
                isCurrent={currentPlan === plan.id}
                onUpgrade={handleUpgrade}
                loading={loading}
              />
            ))}
          </div>
        )}

        {/* Not logged in hint */}
        {!admin && (
          <p className="text-center text-sm text-ink-500 mt-8">
            Already have an account?{' '}
            <Link to="/admin/login" className="text-violet hover:text-violet-300 underline underline-offset-2 transition-colors">
              Sign in to manage your subscription
            </Link>
          </p>
        )}

        {/* Comparison table */}
        <div className="mt-16">
          <h2 className="font-display text-2xl font-bold text-white text-center mb-8">Full comparison</h2>
          <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="px-6 py-4 text-left text-ink-400 font-medium w-1/2">Feature</th>
                  <th className="px-4 py-4 text-center font-semibold text-ink-300">
                    <div className="flex items-center justify-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-violet-400" /> Pro
                    </div>
                  </th>
                  <th className="px-4 py-4 text-center font-semibold text-amber-400">
                    <div className="flex items-center justify-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" /> Enterprise
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON.map((row, i) => (
                  <tr key={row.label} className={clsx('border-b border-white/5', i % 2 === 0 && 'bg-white/[0.02]')}>
                    <td className="px-6 py-3.5 text-ink-300">{row.label}</td>
                    <td className="px-4 py-3.5 text-center"><FeatureCell v={row.pro} /></td>
                    <td className="px-4 py-3.5 text-center"><FeatureCell v={row.enterprise} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-12 text-center">
          <p className="text-ink-500 text-sm">
            Need a custom plan or have questions?{' '}
            <a href="mailto:hello@example.com" className="text-violet hover:text-violet-300 underline underline-offset-2">
              Contact us
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
