'use client';

import { useEffect, useState } from 'react';
import Icon from '@/components/Icon';
import { ConfirmDemoBanner, Field } from '@/components/ui';
import { PageHeader } from '@/components/admin/parts';
import { useToast } from '@/components/Toast';
import { useAdmin, useDB } from '@/lib/hooks';
import { resetDemoData, saveGeneralSettings } from '@/lib/db';

export default function AdminSettings() {
  const db = useDB();
  const { admin } = useAdmin();
  const { toast } = useToast();
  const [f, setF] = useState(null);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (db && !f) setF({ ...db.settings, deliveryInsideDhaka: String(db.settings.deliveryInsideDhaka), deliveryOutsideDhaka: String(db.settings.deliveryOutsideDhaka), usdtRate: String(db.settings.usdtRate), otpResendSeconds: String(db.settings.otpResendSeconds), otpValidMinutes: String(db.settings.otpValidMinutes) });
  }, [db, f]);

  if (!db || !admin || !f) return null;

  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  const save = (e) => {
    e.preventDefault();
    const er = {};
    if (!f.storeName.trim()) er.storeName = 'Required.';
    ['deliveryInsideDhaka', 'deliveryOutsideDhaka', 'usdtRate', 'otpResendSeconds', 'otpValidMinutes'].forEach((k) => {
      if (!(Number(f[k]) >= 0) || f[k] === '') er[k] = 'Enter a valid number.';
    });
    if (Number(f.usdtRate) <= 0) er.usdtRate = 'Must be greater than 0.';
    setErrors(er);
    if (Object.keys(er).length) return toast('Please fix the highlighted fields.', 'error');
    saveGeneralSettings(
      {
        ...f,
        deliveryInsideDhaka: Number(f.deliveryInsideDhaka),
        deliveryOutsideDhaka: Number(f.deliveryOutsideDhaka),
        usdtRate: Number(f.usdtRate),
        otpResendSeconds: Number(f.otpResendSeconds),
        otpValidMinutes: Number(f.otpValidMinutes),
      },
      admin.name
    );
    toast('Settings saved.', 'success');
  };

  const reset = () => {
    if (!window.confirm('Reset ALL demo data (users, orders, payments, product, settings) to the original sample data? You will be logged out.')) return;
    resetDemoData();
    window.location.href = '/admin/login';
  };

  const E = (k) => errors[k];

  return (
    <>
      <PageHeader title="General Settings" subtitle="Store information, delivery charges and demo options" />
      <form onSubmit={save} noValidate className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="card space-y-4 p-5 sm:p-6">
            <h3 className="text-lg font-extrabold text-brand-900">Store</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Store name" error={E('storeName')}><input className="input" value={f.storeName} onChange={set('storeName')} /></Field>
              <Field label="Tagline"><input className="input" value={f.tagline} onChange={set('tagline')} /></Field>
              <Field label="Support phone"><input className="input" value={f.supportPhone} onChange={set('supportPhone')} /></Field>
              <Field label="Support email"><input className="input" value={f.supportEmail} onChange={set('supportEmail')} /></Field>
            </div>
          </div>
          <div className="card space-y-4 p-5 sm:p-6">
            <h3 className="text-lg font-extrabold text-brand-900">Delivery &amp; currency</h3>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Inside Dhaka (৳)" error={E('deliveryInsideDhaka')}><input className="input" inputMode="numeric" value={f.deliveryInsideDhaka} onChange={set('deliveryInsideDhaka')} /></Field>
              <Field label="Outside Dhaka (৳)" error={E('deliveryOutsideDhaka')}><input className="input" inputMode="numeric" value={f.deliveryOutsideDhaka} onChange={set('deliveryOutsideDhaka')} /></Field>
              <Field label="Demo USDT rate (৳ per 1 USDT)" error={E('usdtRate')}><input className="input" inputMode="decimal" value={f.usdtRate} onChange={set('usdtRate')} /></Field>
            </div>
          </div>
          <div className="card space-y-4 p-5 sm:p-6">
            <h3 className="text-lg font-extrabold text-brand-900">OTP (demo)</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Resend countdown (seconds)" error={E('otpResendSeconds')}><input className="input" inputMode="numeric" value={f.otpResendSeconds} onChange={set('otpResendSeconds')} /></Field>
              <Field label="Code validity (minutes)" error={E('otpValidMinutes')}><input className="input" inputMode="numeric" value={f.otpValidMinutes} onChange={set('otpValidMinutes')} /></Field>
            </div>
          </div>
          <button type="submit" className="btn-accent"><Icon name="check" size={18} /> Save settings</button>
        </div>

        <div className="space-y-6">
          <div className="card space-y-3 p-5 sm:p-6">
            <h3 className="text-lg font-extrabold text-brand-900">Demo data</h3>
            <ConfirmDemoBanner>All data is stored in this browser only (localStorage). Clearing site data or switching browsers starts fresh.</ConfirmDemoBanner>
            <button type="button" onClick={reset} className="btn-danger w-full"><Icon name="refresh" size={18} /> Reset demo data</button>
          </div>
          <div className="card space-y-2 p-5 text-sm text-slate-600 sm:p-6">
            <h3 className="text-lg font-extrabold text-brand-900">Recent admin activity</h3>
            {db.auditLogs.length === 0 && <p className="text-slate-500">No activity yet.</p>}
            <ul className="divide-y divide-brand-100">
              {db.auditLogs.slice(0, 8).map((l) => (
                <li key={l.id} className="py-2">
                  <span className="block font-semibold text-slate-800">{l.action}</span>
                  <span className="block text-xs text-slate-500">{l.target} · {l.actor} · {new Date(l.at).toLocaleString('en-GB')}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </form>
    </>
  );
}
