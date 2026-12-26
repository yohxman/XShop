'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import AuthShell from '@/components/AuthShell';
import OtpInput from '@/components/OtpInput';
import { ConfirmDemoBanner, Field, PasswordInput } from '@/components/ui';
import { useToast } from '@/components/Toast';
import { cancelReset, completePasswordReset, getPendingReset, startPasswordReset, verifyResetOtp } from '@/lib/db';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [step, setStep] = useState(1); // 1 identify, 2 otp, 3 new password
  const [identifier, setIdentifier] = useState('');
  const [pending, setPending] = useState(null);
  const [code, setCode] = useState('');
  const [pw, setPw] = useState({ a: '', b: '' });
  const [error, setError] = useState('');

  const sendCode = (e) => {
    e.preventDefault();
    try {
      const p = startPasswordReset(identifier);
      setPending(p);
      setError('');
      setStep(2);
      toast('Reset code sent (demo).', 'success');
    } catch (err) {
      setError(err.message);
    }
  };

  const verify = (e) => {
    e.preventDefault();
    try {
      verifyResetOtp(code);
      setError('');
      setStep(3);
    } catch (err) {
      setError(err.message);
      setCode('');
    }
  };

  const finish = (e) => {
    e.preventDefault();
    if (pw.a.length < 8 || !/[A-Za-z]/.test(pw.a) || !/\d/.test(pw.a)) return setError('Password must be 8+ characters with letters and numbers.');
    if (pw.a !== pw.b) return setError('Passwords do not match.');
    try {
      completePasswordReset(pw.a);
      toast('Password updated. Please log in.', 'success');
      router.push('/login');
    } catch (err) {
      setError(err.message);
    }
  };

  const back = () => {
    if (step === 1) router.push('/login');
    else {
      cancelReset();
      setStep(1);
      setCode('');
      setError('');
    }
  };

  return (
    <AuthShell
      title="Reset password"
      subtitle={step === 1 ? 'We will send a verification code' : step === 2 ? 'Enter the 6-digit code' : 'Choose a new password'}
      icon="lock"
      onBack={back}
    >
      {step === 1 && (
        <form onSubmit={sendCode} className="space-y-4">
          <Field label="Email or Mobile Number" error={error}>
            <input className={'input ' + (error ? 'input-error' : '')} value={identifier} onChange={(e) => { setIdentifier(e.target.value); setError(''); }} placeholder="you@example.com or 01XXXXXXXXX" />
          </Field>
          <button className="btn-accent w-full" type="submit">Send Code</button>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={verify} className="space-y-6">
          <ConfirmDemoBanner>
            <p className="font-bold">Demo mode - no real message is sent.</p>
            <p className="mt-1">
              Your reset code is <span className="select-all rounded-lg bg-white px-2 py-0.5 font-mono text-base font-extrabold tracking-[0.25em] text-brand-700 ring-1 ring-amber-200">{(pending || getPendingReset())?.otp}</span>
            </p>
          </ConfirmDemoBanner>
          <OtpInput value={code} onChange={(v) => { setCode(v); setError(''); }} error={!!error} />
          {error && <p className="text-center text-sm font-semibold text-rose-600">{error}</p>}
          <button className="btn-accent w-full" type="submit" disabled={code.length !== 6}>Verify OTP</button>
        </form>
      )}

      {step === 3 && (
        <form onSubmit={finish} className="space-y-4">
          <Field label="New Password">
            <PasswordInput value={pw.a} onChange={(e) => { setPw({ ...pw, a: e.target.value }); setError(''); }} placeholder="New password" autoComplete="new-password" />
          </Field>
          <Field label="Confirm New Password" error={error}>
            <PasswordInput value={pw.b} onChange={(e) => { setPw({ ...pw, b: e.target.value }); setError(''); }} placeholder="Re-enter password" autoComplete="new-password" />
          </Field>
          <button className="btn-accent w-full" type="submit">Update Password</button>
        </form>
      )}
    </AuthShell>
  );
}
