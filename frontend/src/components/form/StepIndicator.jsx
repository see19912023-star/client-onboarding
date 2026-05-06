// ─── StepIndicator ───────────────────────────────────────────────────────────
import clsx from 'clsx';

const STEPS = [{ n:1, label:'Basic Info' },{ n:2, label:'Project' },{ n:3, label:'Files' },{ n:4, label:'Agreement' }];

export function StepIndicator({ currentStep }) {
  return (
    <div className="w-full">
      <div className="relative h-1 bg-ink-100 rounded-full mb-6 overflow-hidden">
        <div className="absolute left-0 top-0 h-full bg-gradient-to-r from-violet-500 to-violet rounded-full transition-all duration-500 ease-out"
          style={{ width: `${((currentStep - 1) / (STEPS.length - 1)) * 100}%` }} />
      </div>
      <div className="flex justify-between">
        {STEPS.map(({ n, label }) => {
          const done = n < currentStep, active = n === currentStep, pending = n > currentStep;
          return (
            <div key={n} className="flex flex-col items-center gap-1.5">
              <div className={clsx('w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300',
                done && 'bg-violet text-white', active && 'bg-violet text-white ring-4 ring-violet/20', pending && 'bg-ink-100 text-ink-400')}>
                {done ? <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none"><path d="M3 8l3.5 3.5L13 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg> : n}
              </div>
              <span className={clsx('text-xs font-medium hidden sm:block transition-colors', active && 'text-violet', done && 'text-ink-500', pending && 'text-ink-300')}>{label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
