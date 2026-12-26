'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AuthShell, { AuthTabs } from '@/components/AuthShell';
import Icon from '@/components/Icon';
import { Field, PasswordInput } from '@/components/ui';
import { useToast } from '@/components/Toast';
import { getSessionUser, isBdPhone, isEmail, startSignup, normalizePhone } from '@/lib/db';

export default function SignUpPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [mode, setMode] = useState('email'); // 'email' | 'phone'
  const [form, setForm] = useState({ name: '', identifier: '', password: '', confirm: '', terms: false });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (getSessionUser()) router.replace('/');
  }, [router]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = 'Please enter your full name.';
    if (mode === 'email') {
      if (!isEmail(form.identifier)) e.identifier = 'Enter a valid email address.';
    } else if (!isBdPhone(form.identifier)) {
      e.identifier = 'Enter a valid Bangladeshi mobile number (e.g. 017XXXXXXXX).';
    }
    if (form.password.length < 8) e.password = 'Password must be at least 8 characters.';
    else if (!/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) e.password = 'Use letters and numbers in your password.';
    if (form.confirm !== form.password) e.confirm = 'Passwords do not match.';
    if (!form.terms) e.terms = 'Please accept the Terms & Privacy Policy.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = (ev) => {
    ev?.preventDefault();
    if (!validate()) {
      toast('Please fix the highlighted fields.', 'error');
      return;
    }
    setBusy(true);
    try {
      const identifier = mode === 'phone' ? normalizePhone(form.identifier) : form.identifier;
      startSignup({ name: form.name, identifier, password: form.password });
      toast('Verification code sent (demo).', 'success');
      router.push('/verify');
    } catch (err) {
      setErrors({ identifier: err.message });
      toast(err.message, 'error');
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Create your account" subtitle="A hassle-free account creation" backHref="/" tabs={<AuthTabs active="signup" />}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Full Name" error={errors.name}>
          <input className={'input ' + (errors.name ? 'input-error' : '')} placeholder="e.g. Rahim Uddin" value={form.name} onChange={set('name')} autoComplete="name" />
        </Field>

        <div>
          <div className="mb-2 flex rounded-xl bg-brand-50 p-1">
            {[
              ['email', 'Email', 'mail'],
              ['phone', 'Mobile', 'phone'],
            ].map(([key, label, icon]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setMode(key);
                  setForm((f) => ({ ...f, identifier: '' }));
                  setErrors((e) => ({ ...e, identifier: undefined }));
                }}
                className={'flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-semibold transition ' + (mode === key ? 'bg-white text-brand-700 shadow-card' : 'text-slate-500')}
              >
                <Icon name={icon} size={16} /> {label}
              </button>
            ))}
          </div>
          <Field label={mode === 'email' ? 'Email Address' : 'Mobile Number'} error={errors.identifier}>
            <div className="relative">
              {mode === 'phone' && (
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[15px] font-semibold text-slate-500">+88</span>
              )}
              <input
                className={'input pr-28 ' + (mode === 'phone' ? 'pl-14 ' : '') + (errors.identifier ? 'input-error' : '')}
                placeholder={mode === 'email' ? 'you@example.com' : '01XXXXXXXXX'}
                inputMode={mode === 'email' ? 'email' : 'tel'}
                value={form.identifier}
                onChange={set('identifier')}
                autoComplete={mode === 'email' ? 'email' : 'tel'}
              />
              <button
                type="button"
                onClick={submit}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-xl bg-brand-100 px-3.5 py-2 text-xs font-bold text-brand-700 transition hover:bg-brand-200"
              >
                Get Code
              </button>
            </div>
          </Field>
        </div>

        <Field label="Password" error={errors.password} hint="At least 8 characters, with letters and numbers.">
          <PasswordInput value={form.password} onChange={set('password')} placeholder="Create a password" error={errors.password} autoComplete="new-password" />
        </Field>
        <Field label="Confirm Password" error={errors.confirm}>
          <PasswordInput value={form.confirm} onChange={set('confirm')} placeholder="Re-enter your password" error={errors.confirm} autoComplete="new-password" />
        </Field>

        <div>
          <label className="flex cursor-pointer items-start gap-3 text-[13px] leading-snug text-slate-600">
            <input type="checkbox" checked={form.terms} onChange={set('terms')} className="mt-0.5 h-5 w-5 rounded-md border-slate-300 accent-brand-600" />
            <span>
              By “continuing”, you agree to our <span className="font-semibold text-brand-600">Terms &amp; Conditions</span> and{' '}
              <span className="font-semibold text-brand-600">Privacy Policy</span>.
            </span>
          </label>
          {errors.terms && <p className="field-error">{errors.terms}</p>}
        </div>

        <button type="submit" disabled={busy} className="btn-accent w-full">
          {busy ? 'Please wait…' : 'Sign Up'}
        </button>

        <p className="pt-1 text-center text-sm text-slate-500">
          Already have an account?{' '}
          <Link href="/login" className="font-bold text-brand-600 hover:underline">
            Login
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
