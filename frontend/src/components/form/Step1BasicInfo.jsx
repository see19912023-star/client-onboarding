import { useFormContext } from 'react-hook-form';
import { Input } from '../ui';

export default function Step1BasicInfo() {
  const { register, formState: { errors } } = useFormContext();
  return (
    <div className="space-y-5 step-enter">
      <div>
        <h2 className="font-display text-2xl font-bold text-ink-900">Let's get started</h2>
        <p className="text-sm text-ink-400 mt-1">Tell us about you and your company.</p>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Input label="First name" placeholder="Sarah" error={errors.first_name?.message} {...register('first_name', { required: 'Required' })} />
        <Input label="Last name"  placeholder="Mitchell" error={errors.last_name?.message} {...register('last_name',  { required: 'Required' })} />
      </div>
      <Input label="Work email" type="email" placeholder="sarah@company.com" error={errors.email?.message}
        {...register('email', { required: 'Required', pattern: { value:/^[^\s@]+@[^\s@]+\.[^\s@]+$/, message:'Valid email required' } })} />
      <Input label="Phone (optional)" type="tel" placeholder="+44 7700 900000" {...register('phone')} />
      <Input label="Company" placeholder="Acme Ltd" error={errors.company?.message} {...register('company', { required: 'Required' })} />
      <Input label="Job title (optional)" placeholder="CTO, Founder…" {...register('job_title')} />
    </div>
  );
}
