'use client';

import Link from 'next/link';
import { useState } from 'react';
import Icon from '@/components/Icon';
import { StatusBadge, MethodBadge } from '@/components/ui';
import { OrderModal, PageHeader, RevenueChart, StatCard } from '@/components/admin/parts';
import { useAdmin, useDB } from '@/lib/hooks';
import { ORDER_STATUSES, computeStats, formatDate, money, paymentForOrder } from '@/lib/db';

const BAR = {
  Pending: 'bg-amber-400',
  Processing: 'bg-sky-500',
  Confirmed: 'bg-indigo-500',
  Shipped: 'bg-violet-500',
  Delivered: 'bg-emerald-500',
  Cancelled: 'bg-rose-500',
};

export default function AdminDashboard() {
  const db = useDB();
  const { admin } = useAdmin();
  const [openId, setOpenId] = useState(null);
  if (!db || !admin) return null;

  const st = computeStats(db);
  const recent = db.orders.slice(0, 6);
  const product = db.products[0];

  return (
    <>
      <PageHeader title="Dashboard" subtitle={'Welcome back, ' + admin.name.split(' ')[0] + '. Here is what is happening in your store.'} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Orders" value={st.totalOrders} icon="receipt" tone="brand" hint={st.unitsSold + ' unit(s) sold'} />
        <StatCard label="Total Revenue" value={money(st.totalRevenue)} icon="trend" tone="emerald" hint="Approved payments, excl. cancelled" />
        <StatCard label="Total Users" value={st.totalUsers} icon="users" tone="sky" hint="Registered customers" />
        <StatCard label="Pending Orders" value={st.pendingOrders} icon="clock" tone="accent" hint={st.pendingPayments + ' payment(s) awaiting review'} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-lg font-extrabold text-brand-900">Revenue - last 7 days</h3>
            <span className="chip bg-brand-100 text-brand-700">BDT</span>
          </div>
          <RevenueChart days={st.days} />
        </div>

        <div className="card p-5">
          <h3 className="mb-4 text-lg font-extrabold text-brand-900">Order status overview</h3>
          <ul className="space-y-3.5">
            {ORDER_STATUSES.map((s) => {
              const n = st.statusCounts[s] || 0;
              const pct = st.totalOrders ? Math.round((n / st.totalOrders) * 100) : 0;
              return (
                <li key={s}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="font-semibold text-slate-700">{s}</span>
                    <span className="font-bold text-brand-900">{n}</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-brand-50">
                    <div className={'h-full rounded-full transition-all ' + BAR[s]} style={{ width: pct + '%' }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="card overflow-hidden lg:col-span-2">
          <div className="flex items-center justify-between px-5 py-4">
            <h3 className="text-lg font-extrabold text-brand-900">Recent orders</h3>
            <Link href="/admin/orders" className="text-sm font-bold text-brand-600 hover:underline">View all</Link>
          </div>
          <div className="scroll-thin overflow-x-auto">
            <table className="w-full min-w-[560px]">
              <thead className="bg-brand-50">
                <tr>
                  <th className="table-th">Order</th>
                  <th className="table-th">Customer</th>
                  <th className="table-th">Payment</th>
                  <th className="table-th">Total</th>
                  <th className="table-th">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-100">
                {recent.map((o) => {
                  const p = paymentForOrder(db, o);
                  return (
                    <tr key={o.id} onClick={() => setOpenId(o.id)} className="cursor-pointer hover:bg-brand-50/60">
                      <td className="table-td"><span className="font-mono font-bold text-brand-800">{o.id}</span><span className="block text-xs text-slate-400">{formatDate(o.createdAt, false)}</span></td>
                      <td className="table-td font-semibold">{o.customer.name}</td>
                      <td className="table-td">{p && <span className="flex items-center gap-2"><MethodBadge id={p.method} size="sm" /><StatusBadge status={p.status} /></span>}</td>
                      <td className="table-td font-bold">{money(o.total)}</td>
                      <td className="table-td"><StatusBadge status={o.status} /></td>
                    </tr>
                  );
                })}
                {recent.length === 0 && (
                  <tr><td colSpan={5} className="table-td py-10 text-center text-slate-500">No orders yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card p-5">
          <h3 className="mb-4 text-lg font-extrabold text-brand-900">Quick actions</h3>
          <div className="grid gap-3">
            {[
              { href: '/admin/payments', icon: 'card', label: 'Review payments', sub: st.pendingPayments + ' pending' },
              { href: '/admin/orders', icon: 'receipt', label: 'Manage orders', sub: st.pendingOrders + ' pending' },
              { href: '/admin/products', icon: 'box', label: 'Edit product', sub: product ? product.name + ' · ' + product.stock + ' in stock' : '' },
              { href: '/admin/payment-settings', icon: 'wallet', label: 'Payment settings', sub: 'Instructions & numbers' },
            ].map((a) => (
              <Link key={a.href} href={a.href} className="flex items-center gap-3 rounded-2xl bg-brand-50 p-3.5 transition hover:bg-brand-100">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-brand-600 shadow-card"><Icon name={a.icon} size={20} /></span>
                <span className="flex-1">
                  <span className="block text-sm font-bold text-brand-900">{a.label}</span>
                  <span className="block text-xs text-slate-500">{a.sub}</span>
                </span>
                <Icon name="chevronRight" size={18} className="text-slate-400" />
              </Link>
            ))}
          </div>
        </div>
      </div>

      {openId && <OrderModal db={db} orderId={openId} admin={admin} onClose={() => setOpenId(null)} />}
    </>
  );
}
