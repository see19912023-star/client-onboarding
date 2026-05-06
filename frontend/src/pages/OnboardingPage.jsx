import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm, FormProvider } from 'react-hook-form';
import toast from 'react-hot-toast';
import { ArrowLeft, ArrowRight, Send, Lock, Zap } from 'lucide-react';
import api from '../utils/api';
import { StepIndicator } from '../components/form/StepIndicator';
import Step1BasicInfo from '../components/form/Step1BasicInfo';
import { Step2ProjectDetails, Step3FileUpload, Step4Agreement } from '../components/form/Steps';

const STEP_FIELDS = {
  1: ['first_name', 'last_name', 'email', 'company'],
  2: ['services', 'budget_range', 'timeline'],
  3: [],
  4: ['signature_name', 'agreed_to_terms'],
};

// Shown when the business hasn't subscribed yet
function FormPaywall() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-ink-950 via-ink-900 to-ink-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md text-center animate-fade-up">
        <div className="card p-10 shadow-2xl">
          <div className="w-20 h-20 rounded-3xl bg-violet-50 flex items-center justify-center mx-auto mb-6 border-2 border-violet/20">
            <Lock className="w-10 h-10 text-violet" />
          </div>
          <h1 className="font-display text-2xl font-bold text-ink-950 mb-3">
            This form isn't active yet
          </h1>
          <p className="text-ink-500 leading-relaxed mb-8">
            The owner of this onboarding form needs to activate their subscription before clients can submit responses.
          </p>
          <div className="bg-ink-50 rounded-xl p-4 text-sm text-ink-600 mb-6">
            Are you the business owner?{' '}
            <Link to="/admin/login" className="text-violet font-semibold hover:underline">Sign in here</Link>
            {' '}and subscribe to activate your form.
          </div>
          <Link to="/pricing" className="btn-primary w-full justify-center">
            <Zap className="w-4 h-4" /> View Pricing Plans
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function OnboardingPage() {
  const navigate = useNavigate();
  const [formActive,  setFormActive]  = useState(null); // null = loading
  const [step,        setStep]        = useState(1);
  const [files,       setFiles]       = useState([]);
  const [submitting,  setSubmitting]  = useState(false);

  // Check if the subscription is active before showing the form
  useEffect(() => {
    api.get('/subscriptions/status')
      .then(r => setFormActive(r.data.active))
      .catch(() => setFormActive(false));
  }, []);

  const methods = useForm({
    defaultValues: {
      first_name: '', last_name: '', email: '', phone: '',
      company: '', job_title: '', services: [],
      budget_range: '', timeline: '', project_desc: '',
      signature_name: '', agreed_to_terms: false,
    },
    mode: 'onTouched',
  });
  const { handleSubmit, trigger } = methods;

  async function next() {
    const ok = await trigger(STEP_FIELDS[step]);
    if (!ok) return;
    if (step === 1) {
      const vals = methods.getValues();
      api.post('/clients/draft', { email: vals.email, draft_data: vals, draft_step: 2 }).catch(() => {});
    }
    setStep(s => s + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function back() {
    setStep(s => s - 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function onSubmit(data) {
    setSubmitting(true);
    try {
      const res = await api.post('/clients/submit', {
        ...data,
        agreed_to_terms: String(data.agreed_to_terms),
      });
      const clientId = res.data.clientId;
      if (files.length > 0 && clientId) {
        const fd = new FormData();
        files.forEach(f => fd.append('files', f));
        await api.post(`/clients/${clientId}/files`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }
      navigate('/success');
    } catch (err) {
      const e = err.response?.data;
      if (e?.error === 'submission_limit_reached') {
        toast.error(`Monthly limit reached (${e.used}/${e.limit}). Please contact us.`);
      } else if (e?.error === 'subscription_required' || e?.error === 'subscription_inactive') {
        setFormActive(false);
      } else {
        toast.error(e?.error || e?.errors?.[0]?.msg || 'Something went wrong. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  // Loading state
  if (formActive === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ink-50">
        <div className="w-8 h-8 border-4 border-violet border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Subscription inactive — show paywall
  if (!formActive) return <FormPaywall />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-ink-50 via-violet-50/30 to-ink-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-violet-100/20 via-transparent to-transparent pointer-events-none" />
      <div className="w-full max-w-lg animate-fade-up">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full border border-ink-100 shadow-sm mb-5">
            <div className="w-2 h-2 rounded-full bg-violet animate-pulse" />
            <span className="text-xs font-semibold text-ink-600 tracking-wide uppercase">Client Onboarding</span>
          </div>
          <h1 className="font-display text-3xl font-bold text-ink-950">Get Started</h1>
          <p className="text-ink-400 text-sm mt-2">Complete the form and we'll be in touch within 48 hours.</p>
        </div>

        <div className="card p-8 shadow-xl shadow-ink-100/50">
          <StepIndicator currentStep={step} />
          <div className="mt-8">
            <FormProvider {...methods}>
              <form onSubmit={handleSubmit(onSubmit)}>
                {step === 1 && <Step1BasicInfo />}
                {step === 2 && <Step2ProjectDetails />}
                {step === 3 && <Step3FileUpload files={files} onFilesChange={setFiles} />}
                {step === 4 && <Step4Agreement files={files} />}

                <div className="flex items-center justify-between mt-8 pt-6 border-t border-ink-100">
                  {step > 1 ? (
                    <button type="button" onClick={back} className="btn-ghost">
                      <ArrowLeft className="w-4 h-4" /> Back
                    </button>
                  ) : <div />}

                  {step < 4 ? (
                    <button type="button" onClick={next} className="btn-primary">
                      Continue <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button type="submit" disabled={submitting} className="btn-primary min-w-[140px]">
                      {submitting
                        ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        : <><Send className="w-4 h-4" /> Submit</>}
                    </button>
                  )}
                </div>
              </form>
            </FormProvider>
          </div>
        </div>
        <p className="text-center text-xs text-ink-300 mt-6">Your data is encrypted and stored securely.</p>
      </div>
    </div>
  );
}
