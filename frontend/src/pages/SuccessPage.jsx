import { Link } from 'react-router-dom';
import { CheckCircle2, ArrowLeft } from 'lucide-react';

export default function SuccessPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50/60 via-ink-50 to-violet-50/30 flex items-center justify-center p-4">
      <div className="w-full max-w-md text-center animate-fade-up">
        <div className="card p-10 shadow-xl shadow-ink-100/50">
          <div className="w-20 h-20 rounded-full bg-emerald-50 border-4 border-emerald-100 flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10 text-emerald-500" />
          </div>
          <h1 className="font-display text-3xl font-bold text-ink-950 mb-3">You're all set!</h1>
          <p className="text-ink-500 leading-relaxed mb-8">
            Thank you for completing your onboarding. Our team will review your submission and reach out within <strong className="text-ink-700">1–2 business days</strong>.
          </p>
          <div className="bg-ink-50 rounded-xl p-4 text-left space-y-2 mb-8">
            <p className="text-sm font-semibold text-ink-700">What happens next?</p>
            {['Our team reviews your project details','We prepare a tailored proposal','You\'ll receive an email to schedule a call'].map((s,i) => (
              <div key={i} className="flex items-start gap-2.5">
                <div className="w-5 h-5 rounded-full bg-violet text-white text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">{i+1}</div>
                <p className="text-sm text-ink-600">{s}</p>
              </div>
            ))}
          </div>
          <Link to="/" className="btn-secondary w-full justify-center"><ArrowLeft className="w-4 h-4" /> Back to home</Link>
        </div>
      </div>
    </div>
  );
}
