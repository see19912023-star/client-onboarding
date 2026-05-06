import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CreditCard, Zap, CheckCircle2, AlertCircle, ExternalLink, ArrowLeft, Sparkles, RefreshCw, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { useAuth } from '../hooks/useAuth';
import AdminLayout from '../components/dashboard/AdminLayout';
import { Spinner } from '../components/ui';

function PlanIcon({ plan }) {
  if (plan === 'enterprise') return <Sparkles className="w-5 h-5 text-amber-500" />;
  return <Zap className="w-5 h-5 text-violet" />;
}

function InfoRow({ label, value }) {
  return (
    <div className="flex justify-between items-center py-3 border-b border-ink-50 last:border-0">
      <span className="text-sm text-ink-500">{label}</span>
      <span className="text-sm font-semibold text-ink-800">{value || '—'}</span>
    </div>
  );
}

// Shown when admin has no active subscription
function NoSubscriptionPrompt() {
  return (
    <div className="flex-1 flex items-center justify-center p-12">
      <div className="max-w-sm text-center animate-fade-up">
        <div className="w-20 h-20 rounded-3xl bg-ink-100 flex items-center justify-center mx-auto mb-6">
          <Lock className="w-10 h-10 text-ink-400" />
        </div>
        <h2 className="font-display text-xl font-bold text-ink-900 mb-3">No active subscription</h2>
        <p className="text-ink-500 mb-6 text-sm leading-relaxed">
          Subscribe to activate your onboarding form and unlock the admin dashboard.
        </p>
        <Link to="/pricing" className="btn-primary w-full justify-center">
          <Zap className="w-4 h-4" /> View Plans
        </Link>
      </div>
    </div>
  );
}

export default function BillingPage() {
  const { admin, subscription, hasActiveSub, refreshSubscription } = useAuth();
  const [portalLoading, setPortalLoading] = useState(false);
  const [refreshing,    setRefreshing]    = useState(false);
  const [searchParams]  = useSearchParams();

  useEffect(() => {
    if (searchParams.get('success') === 'true') {
      toast.success('🎉 Subscription activated!');
      handleRefresh();
    }
  }, []);

  async function handleRefresh() {
    setRefreshing(true);
    try { await refreshSubscription(); }
    finally { setRefreshing(false); }
  }

  async function openPortal() {
    setPortalLoading(true);
    try {
      const r = await api.post('/subscriptions/portal');
      window.location.href = r.data.portalUrl;
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not open billing portal');
      setPortalLoading(false);
    }
  }

  const plan   = subscription?.plan;
  const status = subscription?.status;

  const statusConfig = {
    active:   { icon: CheckCircle2, cls: 'text-emerald-600', bg: 'bg-emerald-50', label: 'Active'    },
    trialing: { icon: Zap,          cls: 'text-violet',      bg: 'bg-violet-50',  label: 'Trial'     },
    past_due: { icon: AlertCircle,  cls: 'text-amber-600',   bg: 'bg-amber-50',   label: 'Past Due'  },
    canceled: { icon: AlertCircle,  cls: 'text-rose-600',    bg: 'bg-rose-50',    label: 'Cancelled' },
  };
  const sc = (status && statusConfig[status]) || statusConfig.active;
  const StatusIcon = sc.icon;

  return (
    <AdminLayout>
      <div className="p-8 max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <Link to="/admin" className="btn-ghost p-2"><ArrowLeft className="w-4 h-4" /></Link>
          <div>
            <h1 className="font-display text-2xl font-bold text-ink-950">Billing & Subscription</h1>
            <p className="text-sm text-ink-400">Manage your plan and payment details.</p>
          </div>
          <button onClick={handleRefresh} disabled={refreshing} className="ml-auto btn-ghost p-2" title="Refresh">
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {!hasActiveSub ? (
          <NoSubscriptionPrompt />
        ) : (
          <>
            {/* Current Plan */}
            <div className={`card p-6 ${plan === 'enterprise' ? 'ring-2 ring-amber-300' : 'ring-2 ring-violet/20'}`}>
              <div className="flex items-start justify-between mb-6">
                <div>
                  <p className="text-xs font-semibold text-ink-400 uppercase tracking-wide mb-2">Current Plan</p>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-ink-50 border border-ink-100">
                      <PlanIcon plan={plan} />
                      <span className="font-display font-bold text-ink-900 capitalize">{plan}</span>
                    </div>
                    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${sc.bg} ${sc.cls}`}>
                      <StatusIcon className="w-3.5 h-3.5" />
                      {sc.label}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-display text-2xl font-bold text-ink-900">
                    £{plan === 'pro' ? '49' : '149'}
                  </p>
                  <p className="text-xs text-ink-400">/ month</p>
                </div>
              </div>

              <div>
                {subscription?.current_period_start && (
                  <InfoRow label="Period started"
                    value={new Date(subscription.current_period_start).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })} />
                )}
                {subscription?.current_period_end && (
                  <InfoRow label={subscription.cancel_at_period_end ? 'Cancels on' : 'Renews on'}
                    value={new Date(subscription.current_period_end).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })} />
                )}
              </div>

              {subscription?.cancel_at_period_end && (
                <div className="mt-4 flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-700 text-sm font-medium">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  Your subscription will cancel at the end of the current billing period.
                </div>
              )}

              <div className="mt-6 flex flex-wrap gap-3 pt-5 border-t border-ink-100">
                <button onClick={openPortal} disabled={portalLoading} className="btn-secondary">
                  {portalLoading ? <Spinner size="sm" /> : <><CreditCard className="w-4 h-4" /> Manage Billing</>}
                </button>
                <Link to="/pricing" className="btn-ghost">
                  <ExternalLink className="w-4 h-4" /> View all plans
                </Link>
              </div>
            </div>

            {/* Feature access */}
            <div className="card p-6">
              <h3 className="font-semibold text-ink-800 mb-4">What's included</h3>
              <div className="space-y-0">
                {[
                  { label: 'Onboarding form',       value: 'Active & public', ok: true },
                  { label: 'Submissions / month',   value: plan === 'enterprise' ? 'Unlimited' : '50 / month', ok: true },
                  { label: 'File uploads',          value: 'Enabled', ok: true },
                  { label: 'Admin dashboard',       value: 'Enabled', ok: true },
                  { label: 'CRM notes',             value: 'Enabled', ok: true },
                  { label: 'Priority support',      value: plan === 'enterprise' ? 'Active (SLA badge)' : 'Enterprise only', ok: plan === 'enterprise' },
                ].map(({ label, value, ok }) => (
                  <div key={label} className="flex items-center justify-between py-2.5 border-b border-ink-50 last:border-0">
                    <span className="text-sm text-ink-600">{label}</span>
                    <span className={`text-sm font-semibold flex items-center gap-1.5 ${ok ? 'text-emerald-600' : 'text-ink-400'}`}>
                      {ok && <CheckCircle2 className="w-3.5 h-3.5" />}
                      {value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Upgrade prompt for Pro users */}
            {plan === 'pro' && (
              <div className="card p-6 bg-gradient-to-br from-amber-50/80 to-amber-50/20 border-amber-200">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
                    <Sparkles className="w-5 h-5 text-amber-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-ink-900 mb-1">Need more? Upgrade to Enterprise</h3>
                    <p className="text-sm text-ink-500 mb-4">
                      Get unlimited submissions, priority support with SLA badge, for £149/month.
                    </p>
                    <Link to="/pricing" className="btn-gold text-sm py-2">
                      <Sparkles className="w-4 h-4" /> Upgrade to Enterprise →
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </AdminLayout>
  );
}
