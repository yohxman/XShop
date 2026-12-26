'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AuthShell, { AuthTabs } from '@/components/AuthShell';
import { GoogleIcon } from '@/components/Icon';
import { Field, PasswordInput } from '@/components/ui';
import { useToast } from '@/components/Toast';
import { getSessionUser, loginUser, loginWithGoogleDemo } from '@/lib/db';
import { getQueryParam, safeNext } from '@/lib/utils';

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [form, setForm] = useState({ identifier: '', password: '' });
  const [error, setError] = useState('');
  const [registered, setRegistered] = useState(false);
  const [busy, setBusy] = useState(false);
  const [next, setNext] = useState('/');

  useEffect(() => {
    const n = safeNext(getQueryParam('next'), '/');
    setNext(n);
    setRegistered(getQueryParam('registered') === '1');
    if (getSessionUser()) router.replace(n);
  }, [router]);

  const submit = (e) => {
    e.preventDefault();
    if (!form.identifier.trim() || !form.password) {
      setError('Please enter your email/mobile number and password.');
      return;
    }
    setBusy(true);
    try {
      const user = loginUser(form.identifier, form.password);
      toast('Welcome back, ' + user.name.split(' ')[0] + '!', 'success');
      router.push(next);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  const google = () => {
    const user = loginWithGoogleDemo();
    toast('Signed in with Google (demo) as ' + user.name, 'success');
    router.push(next);
  };

  return (
    <AuthShell title="Welcome back" subtitle="Log in to continue shopping" backHref="/" tabs={<AuthTabs active="login" />}>
      {registered && (
        <div className="mb-5 flex items-center gap-2.5 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800 ring-1 ring-emerald-200">
          ✓ Account created and verified. Please log in.
        </div>
      )}
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Email or Mobile Number">
          <input
            className={'input ' + (error ? 'input-error' : '')}
            placeholder="you@example.com or 01XXXXXXXXX"
            value={form.identifier}
            onChange={(e) => {
              setForm({ ...form, identifier: e.target.value });
              setError('');
            }}
            autoComplete="username"
          />
        </Field>
        <Field label="Password">
          <PasswordInput
            value={form.password}
            onChange={(e) => {
              setForm({ ...form, password: e.target.value });
              setError('');
            }}
            error={!!error}
          />
        </Field>
        {error && <p className="field-error">{error}</p>}

        <div className="text-right">
          <Link href="/forgot-password" className="text-sm font-bold text-brand-600 hover:underline">
            Forgot Password?
          </Link>
        </div>

        <button type="submit" disabled={busy} className="btn-accent w-full">
          Login
        </button>

        <div className="flex items-center gap-3 py-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
          <span className="h-px flex-1 bg-slate-200" /> or <span className="h-px flex-1 bg-slate-200" />
        </div>

        <button type="button" onClick={google} className="btn-outline w-full border-slate-200 text-slate-700">
          <GoogleIcon /> Continue with Google
        </button>
        <p className="text-center text-[11px] text-slate-400">Google login is visual/demo only - no real Google account is used.</p>

        <p className="pt-1 text-center text-sm text-slate-500">
          New to XShop?{' '}
          <Link href="/signup" className="font-bold text-brand-600 hover:underline">
            Sign Up
          </Link>
        </p>
      </form>

      <div className="mt-6 rounded-2xl border border-dashed border-brand-200 bg-brand-50/60 p-4 text-[13px] text-slate-600">
        <p className="font-bold text-brand-800">Demo customer account</p>
        <p className="mt-1">
          <span className="font-mono">demo@xshop.com</span> / <span className="font-mono">Demo@123</span>
        </p>
        <button type="button" onClick={() => setForm({ identifier: 'demo@xshop.com', password: 'Demo@123' })} className="mt-2 text-xs font-bold text-brand-600 underline underline-offset-2">
          Fill demo credentials
        </button>
      </div>
    </AuthShell>
  );
}
