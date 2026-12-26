'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Logo from '@/components/Logo';
import Icon from '@/components/Icon';
import { Field, PasswordInput } from '@/components/ui';
import { useToast } from '@/components/Toast';
import { adminLogin, getAdminSession } from '@/lib/db';

export default function AdminLoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    if (getAdminSession()) router.replace('/admin');
  }, [router]);

  const submit = (e) => {
    e.preventDefault();
    try {
      const admin = adminLogin(form.email, form.password);
      toast('Welcome, ' + admin.name + '!', 'success');
      router.push('/admin');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="auth-bg relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      <div className="pointer-events-none absolute -left-24 top-20 h-72 w-72 rounded-full border-[20px] border-white/5" />
      <div className="pointer-events-none absolute -right-20 bottom-10 h-72 w-72 rounded-full border-[20px] border-white/5" />
      <div className="relative w-full max-w-md">
        <div className="mb-6 flex flex-col items-center text-white">
          <Logo size={48} tagline />
          <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-xs font-bold uppercase tracking-wider">
            <Icon name="shield" size={14} className="text-accent-400" /> Admin Panel
          </span>
        </div>
        <div className="rounded-[2rem] bg-white p-6 shadow-2xl sm:p-8">
          <h1 className="text-2xl font-extrabold text-brand-900">Admin login</h1>
          <p className="mb-6 mt-1 text-sm text-slate-500">Restricted area - authorized staff only.</p>
          <form onSubmit={submit} className="space-y-4" noValidate>
            <Field label="Admin Email">
              <input className={'input ' + (error ? 'input-error' : '')} value={form.email} onChange={(e) => { setForm({ ...form, email: e.target.value }); setError(''); }} placeholder="admin@xshop.com" autoComplete="username" />
            </Field>
            <Field label="Password" error={error}>
              <PasswordInput value={form.password} onChange={(e) => { setForm({ ...form, password: e.target.value }); setError(''); }} error={!!error} />
            </Field>
            <button className="btn-accent w-full" type="submit">Login to Admin</button>
          </form>

          <div className="mt-5 rounded-2xl border border-dashed border-brand-200 bg-brand-50/60 p-4 text-[13px] text-slate-600">
            <p className="font-bold text-brand-800">Demo admin credentials</p>
            <p className="mt-1"><span className="font-mono">admin@xshop.com</span> / <span className="font-mono">Admin@123</span></p>
            <button type="button" onClick={() => setForm({ email: 'admin@xshop.com', password: 'Admin@123' })} className="mt-2 text-xs font-bold text-brand-600 underline underline-offset-2">
              Fill demo credentials
            </button>
          </div>
        </div>
        <p className="mt-5 text-center text-sm text-brand-200">
          <Link href="/" className="font-semibold hover:text-white">← Back to store</Link>
        </p>
      </div>
    </div>
  );
}
