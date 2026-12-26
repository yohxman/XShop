'use client';

import { useState } from 'react';
import Icon from '@/components/Icon';
import { EmptyState, MethodBadge, StatusBadge } from '@/components/ui';
import { OrderModal, PageHeader } from '@/components/admin/parts';
import { useAdmin, useDB } from '@/lib/hooks';
import { ORDER_STATUSES, PAYMENT_STATUSES, formatDate, money, paymentForOrder, productImage } from '@/lib/db';

export default function AdminOrders() {
  const db = useDB();
  const { admin } = useAdmin();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('All');
  const [pay, setPay] = useState('All');
  const [openId, setOpenId] = useState(null);
  if (!db || !admin) return null;

  const term = q.trim().toLowerCase();
  const rows = db.orders.filter((o) => {
    const p = paymentForOrder(db, o);
    if (status !== 'All' && o.status !== status) return false;
    if (pay !== 'All' && p?.status !== pay) return false;
    if (!term) return true;
    return [o.id, o.customer.name, o.customer.phone, o.customer.email, p?.txnId, p?.id].some((v) => String(v || '').toLowerCase().includes(term));
  });

  return (
    <>
      <PageHeader title="Orders" subtitle={rows.length + ' of ' + db.orders.length + ' orders'} />

      <div className="card mb-5 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative sm:col-span-2">
          <Icon name="search" size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input pl-11" placeholder="Search order ID, customer, phone, email or transaction ID" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className="input" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by order status">
          <option value="All">All order statuses</option>
          {ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select className="input" value={pay} onChange={(e) => setPay(e.target.value)} aria-label="Filter by payment status">
          <option value="All">All payment statuses</option>
          {PAYMENT_STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      <div className="card overflow-hidden">
        {rows.length === 0 ? (
          <EmptyState icon="receipt" title="No orders found" text="Try a different search or filter." />
        ) : (
          <div className="scroll-thin overflow-x-auto">
            <table className="w-full min-w-[820px]">
              <thead className="bg-brand-50">
                <tr>
                  <th className="table-th">Order</th>
                  <th className="table-th">Customer</th>
                  <th className="table-th">Product</th>
                  <th className="table-th">Payment</th>
                  <th className="table-th">Total</th>
                  <th className="table-th">Status</th>
                  <th className="table-th" />
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-100">
                {rows.map((o) => {
                  const p = paymentForOrder(db, o);
                  return (
                    <tr key={o.id} className="cursor-pointer hover:bg-brand-50/60" onClick={() => setOpenId(o.id)}>
                      <td className="table-td"><span className="font-mono font-bold text-brand-800">{o.id}</span><span className="block text-xs text-slate-400">{formatDate(o.createdAt)}</span></td>
                      <td className="table-td"><span className="font-semibold">{o.customer.name}</span><span className="block text-xs text-slate-400">{o.customer.phone}</span></td>
                      <td className="table-td"><span className="flex items-center gap-2"><img src={productImage(db, o)} alt="" className="h-9 w-9 rounded-lg object-cover" />{o.product.name} × {o.qty}</span></td>
                      <td className="table-td">{p && <span className="flex items-center gap-2"><MethodBadge id={p.method} size="sm" /><StatusBadge status={p.status} /></span>}</td>
                      <td className="table-td font-bold">{money(o.total)}</td>
                      <td className="table-td"><StatusBadge status={o.status} /></td>
                      <td className="table-td text-right"><span className="btn-soft btn-sm">View</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {openId && <OrderModal db={db} orderId={openId} admin={admin} onClose={() => setOpenId(null)} />}
    </>
  );
}
