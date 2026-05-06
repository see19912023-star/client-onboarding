import clsx from 'clsx';
import { Zap, Sparkles, AlertCircle } from 'lucide-react';

export function Input({ label, error, className, ...props }) {
  return (
    <div className="space-y-1.5">
      {label && <label className="label">{label}</label>}
      <input className={clsx('input', error && 'input-error', className)} {...props} />
      {error && <p className="text-xs text-rose-500 mt-1">{error}</p>}
    </div>
  );
}

export function Textarea({ label, error, className, ...props }) {
  return (
    <div className="space-y-1.5">
      {label && <label className="label">{label}</label>}
      <textarea className={clsx('input resize-none', error && 'input-error', className)} rows={4} {...props} />
      {error && <p className="text-xs text-rose-500 mt-1">{error}</p>}
    </div>
  );
}

export function Select({ label, error, children, className, ...props }) {
  return (
    <div className="space-y-1.5">
      {label && <label className="label">{label}</label>}
      <select className={clsx('input bg-white appearance-none cursor-pointer', error && 'input-error', className)} {...props}>
        {children}
      </select>
      {error && <p className="text-xs text-rose-500 mt-1">{error}</p>}
    </div>
  );
}

export function Checkbox({ label, error, ...props }) {
  return (
    <div className="space-y-1">
      <label className="flex items-start gap-3 cursor-pointer group">
        <div className="relative mt-0.5 flex-shrink-0">
          <input type="checkbox" className="sr-only peer" {...props} />
          <div className={clsx(
            'w-5 h-5 rounded-md border-2 border-ink-200 bg-white transition-all',
            'peer-checked:bg-violet peer-checked:border-violet group-hover:border-violet/50',
            error && 'border-rose-400',
          )} />
          <svg className="absolute inset-0 m-auto w-3 h-3 text-white opacity-0 peer-checked:opacity-100 pointer-events-none" viewBox="0 0 12 12" fill="none">
            <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <span className="text-sm text-ink-700 leading-relaxed">{label}</span>
      </label>
      {error && <p className="text-xs text-rose-500 mt-1">{error}</p>}
    </div>
  );
}

export function StatusBadge({ status }) {
  const map  = { 'New': 'badge-new', 'In Progress': 'badge-progress', 'Completed': 'badge-completed' };
  const dots = { 'New': 'bg-violet-500', 'In Progress': 'bg-amber-500', 'Completed': 'bg-emerald-500' };
  return (
    <span className={map[status] || 'badge bg-ink-100 text-ink-600'}>
      <span className={clsx('w-1.5 h-1.5 rounded-full', dots[status] || 'bg-ink-400')} />
      {status}
    </span>
  );
}

// Pro / Enterprise badge — no free tier
export function PlanBadge({ plan, size = 'sm' }) {
  const configs = {
    pro:        { label: 'Pro',        cls: 'bg-violet-100 text-violet-700',                         icon: Zap      },
    enterprise: { label: 'Enterprise', cls: 'bg-amber-50 text-amber-700 border border-amber-200',    icon: Sparkles },
  };
  const cfg = configs[plan] || configs.pro;
  const Icon = cfg.icon;
  return (
    <span className={clsx(
      'inline-flex items-center gap-1 rounded-full font-semibold',
      cfg.cls,
      size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-sm',
    )}>
      <Icon className="w-3 h-3" />
      {cfg.label}
    </span>
  );
}

export function Spinner({ size = 'md' }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-8 h-8' };
  return <div className={clsx('border-2 border-violet border-t-transparent rounded-full animate-spin', sizes[size])} />;
}

export function EmptyState({ icon: Icon, title, description }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      {Icon && (
        <div className="w-12 h-12 rounded-2xl bg-ink-100 flex items-center justify-center mb-4">
          <Icon className="w-6 h-6 text-ink-400" />
        </div>
      )}
      <h3 className="font-semibold text-ink-800 mb-1">{title}</h3>
      {description && <p className="text-sm text-ink-400 max-w-xs">{description}</p>}
    </div>
  );
}

// Subscription inactive banner — shown when billing needs attention
export function InactiveBanner() {
  return (
    <div className="bg-amber-50 border-b border-amber-200 px-6 py-3 flex items-center gap-3">
      <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
      <p className="text-sm text-amber-800 font-medium">
        Your subscription needs attention.{' '}
        <a href="/admin/billing" className="underline underline-offset-2 hover:text-amber-900">Update billing →</a>
      </p>
    </div>
  );
}
