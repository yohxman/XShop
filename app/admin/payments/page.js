'use client';

import { useState } from 'react';
import Icon from '@/components/Icon';
import { EmptyState, MethodBadge, StatusBadge } from '@/components/ui';
import { PageHeader, PaymentModal } from '@/components/admin/parts';
import { useAdmin, useDB } from '@/lib/hooks';
import { PAYMENT_METHODS, PAYMENT_STATUSES, formatDate, methodById, money } from '@/lib/db';

export default function AdminPayments() {
  const db = useDB();
  const { admin } = useAdmin();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('All');
  const [method, setMethod] = useState('All');
  const [openId, setOpenId] = useState(null);
  if (!db || !admin) return null;

  const term = q.trim().toLowerCase();
  const rows = db.payments.filter((p) => {
    if (status !== 'All' && p.status !== status) return false;
    if (method !== 'All' && p.method !== method) return false;
    if (!term) return true;
    const o = db.orders.find((x) => x.id === p.orderId);
    return [p.id, p.orderId, p.txnId, p.payerNumber, o?.customer.name].some((v) => String(v || '').toLowerCase().includes(term));
  });

  const count = (s) => db.payments.filter((p) => p.status === s).length;

  return (
    <>
      <PageHeader title="Payments" subtitle="Review the payment information customers submit (demo - no real transactions)" />

      <div className="mb-5 grid grid-cols-3 gap-3">
        {PAYMENT_STATUSES.map((s) => (
          <button key={s} onClick={() => setStatus(status === s ? 'All' : s)} className={'card p-4 text-left transition ' + (status === s ? 'ring-2 ring-brand-500' : '')}>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{s}</p>
            <p className="mt-1 text-2xl font-extrabold text-brand-900">{count(s)}</p>
          </button>
        ))}
      </div>

      <div className="card mb-5 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative sm:col-span-2">
          <Icon name="search" size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input pl-11" placeholder="Search payment, order, transaction ID, customer" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className="input" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="All">All statuses</option>
          {PAYMENT_STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select className="input" value={method} onChange={(e) => setMethod(e.target.value)} aria-label="Filter by method">
          <option value="All">All methods</option>
          {PAYMENT_METHODS.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
      </div>

      <div className="card overflow-hidden">
        {rows.length === 0 ? (
          <EmptyState icon="card" title="No payments found" text="Try a different search or filter." />
        ) : (
          <div className="scroll-thin overflow-x-auto">
            <table className="w-full min-w-[860px]">
              <thead className="bg-brand-50">
                <tr>
                  <th className="table-th">Payment</th>
                  <th className="table-th">Order / Customer</th>
                  <th className="table-th">Method</th>
                  <th className="table-th">Transaction ID</th>
                  <th className="table-th">Amount</th>
                  <th className="table-th">Proof</th>
                  <th className="table-th">Status</th>
                  <th className="table-th" />
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-100">
                {rows.map((p) => {
                  const o = db.orders.find((x) => x.id === p.orderId);
                  return (
                    <tr key={p.id} className="cursor-pointer hover:bg-brand-50/60" onClick={() => setOpenId(p.id)}>
                      <td className="table-td"><span className="font-mono font-bold text-brand-800">{p.id}</span><span className="block text-xs text-slate-400">{formatDate(p.createdAt)}</span></td>
                      <td className="table-td"><span className="font-mono text-xs font-bold">{p.orderId}</span><span className="block font-semibold">{o?.customer.name}</span></td>
                      <td className="table-td"><span className="flex items-center gap-2"><MethodBadge id={p.method} size="sm" />{methodById(p.method).name}</span></td>
                      <td className="table-td font-mono text-xs">{p.txnId}</td>
                      <td className="table-td font-bold">{money(p.amount)}</td>
                      <td className="table-td">{p.screenshot ? <span className="chip bg-sky-100 text-sky-800"><Icon name="image" size={13} /> Screenshot</span> : <span className="text-xs text-slate-400">None</span>}</td>
                      <td className="table-td"><StatusBadge status={p.status} /></td>
                      <td className="table-td text-right"><span className="btn-soft btn-sm">Review</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {openId && <PaymentModal db={db} paymentId={openId} admin={admin} onClose={() => setOpenId(null)} />}
    </>
  );
}
