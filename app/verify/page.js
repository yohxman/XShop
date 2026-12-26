'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AuthShell from '@/components/AuthShell';
import OtpInput from '@/components/OtpInput';
import { ConfirmDemoBanner } from '@/components/ui';
import { useToast } from '@/components/Toast';
import { useCountdown } from '@/lib/hooks';
import { cancelSignup, getDB, getPendingSignup, maskIdentifier, resendSignupOtp, verifySignupOtp } from '@/lib/db';

export default function VerifyPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, setPending] = useState(null);
  const [ready, setReady] = useState(false);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [resendSecs, setResendSecs] = useState(60);
  const [left, restart] = useCountdown(60);

  useEffect(() => {
    const p = getPendingSignup();
    if (!p) {
      router.replace('/signup');
      return;
    }
    const secs = getDB().settings.otpResendSeconds || 60;
    setResendSecs(secs);
    restart(secs);
    setPending(p);
    setReady(true);
  }, [router, restart]);

  const verify = (ev) => {
    ev?.preventDefault();
    if (code.length !== 6) {
      setError('Please enter the 6-digit code.');
      return;
    }
    setBusy(true);
    try {
      verifySignupOtp(code);
      toast('Account verified! Please log in.', 'success');
      router.push('/login?registered=1');
    } catch (err) {
      setError(err.message);
      setPending(getPendingSignup());
      setBusy(false);
      setCode('');
    }
  };

  const resend = () => {
    try {
      const p = resendSignupOtp();
      setPending(p);
      setCode('');
      setError('');
      restart(resendSecs);
      toast('A new code has been sent (demo).', 'success');
    } catch (err) {
      toast(err.message, 'error');
      router.replace('/signup');
    }
  };

  const back = () => {
    cancelSignup();
    router.push('/signup');
  };

  if (!ready) return <AuthShell title="Verification" backHref="/signup"><div className="py-16" /></AuthShell>;

  const mm = String(Math.floor(left / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');

  return (
    <AuthShell
      title="Verify your account"
      subtitle={'Enter the 6-digit code sent to ' + maskIdentifier(pending.identifier)}
      icon="phone"
      onBack={back}
    >
      <form onSubmit={verify} className="space-y-6">
        <ConfirmDemoBanner>
          <p className="font-bold">Demo mode - no real SMS or email is sent.</p>
          <p className="mt-1">
            Your verification code is{' '}
            <span className="select-all rounded-lg bg-white px-2 py-0.5 font-mono text-base font-extrabold tracking-[0.25em] text-brand-700 ring-1 ring-amber-200">{pending.otp}</span>
          </p>
          <button type="button" onClick={() => setCode(pending.otp)} className="mt-2 text-xs font-bold text-brand-600 underline underline-offset-2">
            Auto-fill code
          </button>
        </ConfirmDemoBanner>

        <div>
          <p className="mb-3 text-center text-sm font-semibold text-slate-600">Enter OTP</p>
          <OtpInput
            value={code}
            onChange={(v) => {
              setCode(v);
              setError('');
            }}
            error={!!error}
          />
          {error && <p className="mt-3 text-center text-sm font-semibold text-rose-600">{error}</p>}
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="inline-flex items-center gap-2 rounded-xl bg-brand-50 px-3 py-1.5 font-mono font-bold text-brand-700">
            {mm}:{ss}
          </span>
          <button
            type="button"
            onClick={resend}
            disabled={left > 0}
            className={'font-bold ' + (left > 0 ? 'cursor-not-allowed text-slate-400' : 'text-brand-600 hover:underline')}
          >
            Resend Code
          </button>
        </div>

        <button type="submit" disabled={busy || code.length !== 6} className="btn-accent w-full">
          Verify OTP
        </button>
        <button type="button" onClick={back} className="w-full text-center text-sm font-semibold text-brand-600 hover:underline">
          Change email / number
        </button>
      </form>
    </AuthShell>
  );
}
