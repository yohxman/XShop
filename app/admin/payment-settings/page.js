'use client';

import { useEffect, useState } from 'react';
import Icon from '@/components/Icon';
import { ConfirmDemoBanner, Field, MethodBadge } from '@/components/ui';
import { PageHeader } from '@/components/admin/parts';
import { useToast } from '@/components/Toast';
import { useAdmin, useDB } from '@/lib/hooks';
import { PAYMENT_METHODS, savePaymentSettings } from '@/lib/db';

export default function AdminPaymentSettings() {
  const db = useDB();
  const { admin } = useAdmin();
  const { toast } = useToast();
  const [s, setS] = useState(null);
  const [tab, setTab] = useState('bkash');
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (db && !s) setS(JSON.parse(JSON.stringify(db.paymentSettings)));
  }, [db, s]);

  if (!db || !admin || !s) return null;

  const m = PAYMENT_METHODS.find((x) => x.id === tab);
  const c = s[tab];
  const upd = (k, v) => {
    setS((p) => ({ ...p, [tab]: { ...p[tab], [k]: v } }));
    setDirty(true);
  };

  const save = () => {
    for (const x of PAYMENT_METHODS) {
      if (s[x.id].enabled && !s[x.id].number.trim()) {
        setTab(x.id);
        return toast(x.name + ' is enabled but has no number/address.', 'error');
      }
    }
    if (!PAYMENT_METHODS.some((x) => s[x.id].enabled)) return toast('Enable at least one payment method.', 'error');
    savePaymentSettings(s, admin.name);
    setDirty(false);
    toast('Payment settings saved.', 'success');
  };

  return (
    <>
      <PageHeader
        title="Payment Settings"
        subtitle="Demo instructions and placeholder details shown on the payment page"
        actions={<button onClick={save} disabled={!dirty} className="btn-accent btn-sm"><Icon name="check" size={16} /> Save changes</button>}
      />
      <div className="mb-5"><ConfirmDemoBanner>These settings only change on-screen text. They never initiate a real transaction - use placeholder numbers only.</ConfirmDemoBanner></div>

      <div className="grid gap-6 lg:grid-cols-4">
        <nav className="card scroll-thin flex gap-2 overflow-x-auto p-3 lg:flex-col lg:overflow-visible">
          {PAYMENT_METHODS.map((x) => (
            <button key={x.id} onClick={() => setTab(x.id)} className={'flex shrink-0 items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-sm font-bold transition ' + (tab === x.id ? 'bg-brand-600 text-white shadow-soft' : 'text-brand-900 hover:bg-brand-50')}>
              <MethodBadge id={x.id} size="sm" />
              <span className="flex-1 whitespace-nowrap">{x.name}</span>
              <span className={'h-2.5 w-2.5 rounded-full ' + (s[x.id].enabled ? 'bg-emerald-400' : 'bg-slate-300')} title={s[x.id].enabled ? 'Enabled' : 'Disabled'} />
            </button>
          ))}
        </nav>

        <div className="card space-y-5 p-5 sm:p-6 lg:col-span-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <MethodBadge id={m.id} />
              <div>
                <h3 className="text-lg font-extrabold text-brand-900">{m.name}</h3>
                <p className="text-xs text-slate-500">{m.hint}</p>
              </div>
            </div>
            <label className="flex cursor-pointer items-center gap-3 text-sm font-bold text-slate-700">
              {c.enabled ? 'Enabled' : 'Disabled'}
              <span className={'relative inline-flex h-7 w-12 items-center rounded-full transition ' + (c.enabled ? 'bg-emerald-500' : 'bg-slate-300')}>
                <input type="checkbox" className="sr-only" checked={c.enabled} onChange={(e) => upd('enabled', e.target.checked)} />
                <span className={'inline-block h-5 w-5 rounded-full bg-white shadow transition ' + (c.enabled ? 'translate-x-6' : 'translate-x-1')} />
              </span>
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={m.kind === 'crypto' ? (m.id === 'usdt' ? 'Network / type' : 'Account type') : 'Account type'}>
              <input className="input" value={c.accountType} onChange={(e) => upd('accountType', e.target.value)} />
            </Field>
            <Field label={m.id === 'usdt' ? 'Placeholder wallet address' : m.id === 'binance' ? 'Placeholder Pay ID' : 'Placeholder payment number'}>
              <input className="input font-mono" value={c.number} onChange={(e) => upd('number', e.target.value)} />
            </Field>
          </div>
          <Field label="Payment instructions" hint="One step per line. Numbering is added automatically on the customer page.">
            <textarea className="input min-h-[170px] resize-y" value={c.instructions} onChange={(e) => upd('instructions', e.target.value)} />
          </Field>
          <Field label="Demo notice shown to customer">
            <input className="input" value={c.note} onChange={(e) => upd('note', e.target.value)} />
          </Field>

          <div className="rounded-2xl bg-brand-50 p-4">
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">Customer preview</p>
            <p className="break-all font-mono text-sm font-bold text-brand-800">{c.number || '-'}</p>
            <ol className="mt-2 space-y-1 text-sm text-slate-700">
              {c.instructions.split('\n').filter(Boolean).map((l, i) => <li key={i}>{i + 1}. {l.replace(/^\d+\.\s*/, '')}</li>)}
            </ol>
          </div>
        </div>
      </div>
    </>
  );
}
