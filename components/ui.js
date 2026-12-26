'use client';

import { useState } from 'react';
import Icon from './Icon';
import { methodById } from '@/lib/db';

export function Spinner({ className = '' }) {
  return <span className={'inline-block h-5 w-5 animate-spin rounded-full border-2 border-brand-200 border-t-brand-600 ' + className} />;
}

export function PageLoader() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <Spinner className="h-8 w-8" />
    </div>
  );
}

const ORDER_COLORS = {
  Pending: 'bg-amber-100 text-amber-800',
  Processing: 'bg-sky-100 text-sky-800',
  Confirmed: 'bg-indigo-100 text-indigo-800',
  Shipped: 'bg-violet-100 text-violet-800',
  Delivered: 'bg-emerald-100 text-emerald-800',
  Cancelled: 'bg-rose-100 text-rose-800',
  Approved: 'bg-emerald-100 text-emerald-800',
  Rejected: 'bg-rose-100 text-rose-800',
};

export function StatusBadge({ status }) {
  return <span className={'chip ' + (ORDER_COLORS[status] || 'bg-slate-100 text-slate-700')}>{status}</span>;
}

export function MethodBadge({ id, size = 'md' }) {
  const m = methodById(id);
  const dim = size === 'sm' ? 'h-7 w-7 text-[11px]' : 'h-10 w-10 text-sm';
  return (
    <span className={'inline-flex shrink-0 items-center justify-center rounded-xl font-bold text-white ' + dim} style={{ background: m.color }}>
      {m.short}
    </span>
  );
}

export function Field({ label, error, children, hint }) {
  return (
    <div>
      {label && <label className="label">{label}</label>}
      {children}
      {hint && !error && <p className="mt-1.5 text-xs text-slate-500">{hint}</p>}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}

export function PasswordInput({ value, onChange, placeholder = 'Password', error, autoComplete = 'current-password', id }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        type={show ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className={'input pr-12 ' + (error ? 'input-error' : '')}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:text-brand-600"
        aria-label={show ? 'Hide password' : 'Show password'}
      >
        <Icon name={show ? 'eyeOff' : 'eye'} size={19} />
      </button>
    </div>
  );
}

export function Modal({ open, onClose, title, children, wide = false, footer }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-brand-950/60 backdrop-blur-sm" onClick={onClose} />
      <div
        className={
          'relative flex max-h-[92vh] w-full animate-fade-up flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl ' +
          (wide ? 'sm:max-w-3xl' : 'sm:max-w-lg')
        }
      >
        <div className="flex items-center justify-between border-b border-brand-100 px-5 py-4">
          <h3 className="text-lg font-bold text-brand-900">{title}</h3>
          <button onClick={onClose} className="rounded-xl p-2 text-slate-500 hover:bg-brand-50" aria-label="Close">
            <Icon name="x" size={20} />
          </button>
        </div>
        <div className="scroll-thin overflow-y-auto p-5">{children}</div>
        {footer && <div className="border-t border-brand-100 bg-brand-50/50 px-5 py-3">{footer}</div>}
      </div>
    </div>
  );
}

export function EmptyState({ icon = 'box', title, text, action }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <span className="mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-brand-100 text-brand-600">
        <Icon name={icon} size={30} />
      </span>
      <h3 className="text-lg font-bold text-brand-900">{title}</h3>
      {text && <p className="mt-1 max-w-sm text-sm text-slate-500">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function CopyButton({ text, label = 'Copy' }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
      } catch (err) {}
      document.body.removeChild(ta);
    }
    setDone(true);
    setTimeout(() => setDone(false), 1600);
  };
  return (
    <button type="button" onClick={copy} className="inline-flex items-center gap-1.5 rounded-lg bg-brand-100 px-2.5 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-200">
      <Icon name={done ? 'check' : 'copy'} size={14} />
      {done ? 'Copied' : label}
    </button>
  );
}

export function ConfirmDemoBanner({ children }) {
  return (
    <div className="flex items-start gap-2.5 rounded-2xl border border-accent-300 bg-amber-50 px-4 py-3 text-[13px] text-amber-900">
      <Icon name="info" size={18} className="mt-0.5 shrink-0 text-accent-600" />
      <div>{children}</div>
    </div>
  );
}
