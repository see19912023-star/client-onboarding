// ─── Step 2: Project Details ──────────────────────────────────────────────────
import { useFormContext } from 'react-hook-form';
import { Select, Textarea } from '../ui';
import clsx from 'clsx';

const SERVICES = ['Web Development','Mobile App','UX/UI Design','Brand Strategy','Logo & Identity','Marketing','SEO & Analytics','E-commerce','Consulting'];
const BUDGETS  = ['Under £5,000','£5,000–£10,000','£10,000–£25,000','£25,000–£50,000','£50,000–£100,000','£100,000+'];
const TIMELINES = ['ASAP / Urgent','2–4 weeks','1–2 months','3 months','3–6 months','6+ months'];

export function Step2ProjectDetails() {
  const { register, watch, setValue, formState: { errors } } = useFormContext();
  const selected = watch('services') || [];
  function toggle(s) {
    setValue('services', selected.includes(s) ? selected.filter(x => x !== s) : [...selected, s], { shouldValidate: true });
  }
  return (
    <div className="space-y-6 step-enter">
      <div>
        <h2 className="font-display text-2xl font-bold text-ink-900">Project Details</h2>
        <p className="text-sm text-ink-400 mt-1">Help us understand what you need.</p>
      </div>
      <div className="space-y-2">
        <label className="label">Services needed <span className="text-rose-400">*</span></label>
        <div className="flex flex-wrap gap-2">
          {SERVICES.map(s => (
            <button key={s} type="button" onClick={() => toggle(s)}
              className={clsx('px-3 py-2 rounded-xl text-sm font-medium border transition-all duration-150',
                selected.includes(s) ? 'bg-violet text-white border-violet shadow-sm' : 'bg-white text-ink-600 border-ink-200 hover:border-violet/40')}>
              {s}
            </button>
          ))}
        </div>
        <input type="hidden" {...register('services', { validate: v => (v&&v.length>0) || 'Select at least one service' })} />
        {errors.services && <p className="text-xs text-rose-500">{errors.services.message}</p>}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Select label="Budget range" error={errors.budget_range?.message} {...register('budget_range', { required: 'Required' })}>
          <option value="">Select…</option>
          {BUDGETS.map(b => <option key={b} value={b}>{b}</option>)}
        </Select>
        <Select label="Timeline" error={errors.timeline?.message} {...register('timeline', { required: 'Required' })}>
          <option value="">Select…</option>
          {TIMELINES.map(t => <option key={t} value={t}>{t}</option>)}
        </Select>
      </div>
      <Textarea label="Project description (optional)" placeholder="Tell us more about your goals and requirements…" {...register('project_desc')} />
    </div>
  );
}

// ─── Step 3: File Upload ──────────────────────────────────────────────────────
import { useState, useRef } from 'react';
import { Upload, X, FileText, Image, File } from 'lucide-react';

function fileIcon(mime) {
  if (mime?.startsWith('image/')) return Image;
  if (mime === 'application/pdf')  return FileText;
  return File;
}
function formatBytes(b) {
  if (b < 1024) return `${b} B`;
  if (b < 1024*1024) return `${(b/1024).toFixed(1)} KB`;
  return `${(b/1024/1024).toFixed(1)} MB`;
}

export function Step3FileUpload({ files, onFilesChange }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  function handleFiles(incoming) {
    const valid = Array.from(incoming).filter(f => f.size <= 10*1024*1024);
    onFilesChange(prev => {
      const ex = new Set(prev.map(f => f.name+f.size));
      return [...prev, ...valid.filter(f => !ex.has(f.name+f.size))];
    });
  }

  return (
    <div className="space-y-5 step-enter">
      <div>
        <h2 className="font-display text-2xl font-bold text-ink-900">Upload Files</h2>
        <p className="text-sm text-ink-400 mt-1">Attach briefs, references, or documents. Optional but helpful.</p>
      </div>
      <div
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={e => { e.preventDefault(); setDragging(false); handleFiles(e.dataTransfer.files); }}
        onClick={() => inputRef.current?.click()}
        className={clsx('border-2 border-dashed rounded-2xl p-10 flex flex-col items-center gap-3 cursor-pointer transition-all duration-200',
          dragging ? 'border-violet bg-violet-50 scale-[1.01]' : 'border-ink-200 bg-ink-50/50 hover:border-violet/50')}>
        <div className={clsx('w-12 h-12 rounded-2xl flex items-center justify-center transition-colors', dragging ? 'bg-violet text-white' : 'bg-white text-ink-400 border border-ink-200')}>
          <Upload className="w-5 h-5" />
        </div>
        <div className="text-center">
          <p className="text-sm font-medium text-ink-700">{dragging ? 'Drop files here' : 'Click or drag files to upload'}</p>
          <p className="text-xs text-ink-400 mt-1">PDF, Word, images, ZIP · Max 10 MB each</p>
        </div>
        <input ref={inputRef} type="file" multiple className="sr-only"
          accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif,.webp,.zip"
          onChange={e => handleFiles(e.target.files)} />
      </div>
      {files.length > 0 && (
        <div className="space-y-2">
          {files.map((file, i) => {
            const Icon = fileIcon(file.type);
            return (
              <div key={i} className="flex items-center gap-3 p-3 bg-white rounded-xl border border-ink-100 animate-fade-in">
                <div className="w-9 h-9 rounded-lg bg-ink-50 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-4 h-4 text-ink-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-ink-800 truncate">{file.name}</p>
                  <p className="text-xs text-ink-400">{formatBytes(file.size)}</p>
                </div>
                <button type="button" onClick={() => onFilesChange(prev => prev.filter((_,j)=>j!==i))}
                  className="w-7 h-7 rounded-lg hover:bg-rose-50 hover:text-rose-500 flex items-center justify-center text-ink-300 transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
      {files.length === 0 && <p className="text-center text-sm text-ink-400 italic">No files selected · you can skip this step</p>}
    </div>
  );
}

// ─── Step 4: Agreement ────────────────────────────────────────────────────────
import { Checkbox, Input as FormInput } from '../ui';
import { CheckCircle2, Building2, Briefcase, Calendar, DollarSign } from 'lucide-react';

function ReviewRow({ icon: Icon, label, value }) {
  if (!value || (Array.isArray(value) && !value.length)) return null;
  return (
    <div className="flex gap-3 py-3 border-b border-ink-50 last:border-0">
      <div className="w-8 h-8 rounded-lg bg-ink-50 flex items-center justify-center flex-shrink-0">
        <Icon className="w-4 h-4 text-ink-400" />
      </div>
      <div>
        <p className="text-xs text-ink-400 font-medium uppercase tracking-wide">{label}</p>
        <p className="text-sm text-ink-800 mt-0.5 font-medium">{Array.isArray(value) ? value.join(', ') : value}</p>
      </div>
    </div>
  );
}

export function Step4Agreement({ files }) {
  const { register, watch, formState: { errors } } = useFormContext();
  const v = watch();
  return (
    <div className="space-y-6 step-enter">
      <div>
        <h2 className="font-display text-2xl font-bold text-ink-900">Review & Sign</h2>
        <p className="text-sm text-ink-400 mt-1">Confirm your details and agree to our terms.</p>
      </div>
      <div className="card p-4 space-y-0">
        <ReviewRow icon={CheckCircle2} label="Name"     value={[v.first_name, v.last_name].filter(Boolean).join(' ')} />
        <ReviewRow icon={Building2}   label="Company"  value={v.company} />
        <ReviewRow icon={Briefcase}   label="Services" value={v.services} />
        <ReviewRow icon={DollarSign}  label="Budget"   value={v.budget_range} />
        <ReviewRow icon={Calendar}    label="Timeline" value={v.timeline} />
        {files?.length > 0 && (
          <div className="flex gap-3 py-3">
            <div className="w-8 h-8 rounded-lg bg-ink-50 flex items-center justify-center flex-shrink-0">
              <CheckCircle2 className="w-4 h-4 text-ink-400" />
            </div>
            <div><p className="text-xs text-ink-400 font-medium uppercase tracking-wide">Files</p>
            <p className="text-sm text-ink-800 mt-0.5">{files.length} file(s) attached</p></div>
          </div>
        )}
      </div>
      <FormInput label="Digital signature (type your full name)" placeholder="Sarah Mitchell"
        error={errors.signature_name?.message}
        {...register('signature_name', { required: 'Please type your full name as a signature' })} />
      <div className="bg-ink-50 rounded-2xl p-4">
        <Checkbox
          label={<span>I agree to the <a href="#" className="text-violet underline underline-offset-2">Terms of Service</a> and <a href="#" className="text-violet underline underline-offset-2">Privacy Policy</a>. I confirm the information is accurate.</span>}
          error={errors.agreed_to_terms?.message}
          {...register('agreed_to_terms', { required: 'You must agree to proceed' })} />
      </div>
    </div>
  );
}
