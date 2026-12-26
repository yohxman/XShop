'use client';

import { useState } from 'react';
import Icon from '@/components/Icon';
import { EmptyState, Modal, StatusBadge } from '@/components/ui';
import { InfoRow } from '@/components/OrderParts';
import { OrderModal, PageHeader } from '@/components/admin/parts';
import { useAdmin, useDB } from '@/lib/hooks';
import { countsRevenue, formatDate, money, ordersForUser } from '@/lib/db';
import { initials } from '@/lib/utils';

export default function AdminCustomers() {
  const db = useDB();
  const { admin } = useAdmin();
  const [q, setQ] = useState('');
  const [userId, setUserId] = useState(null);
  const [orderId, setOrderId] = useState(null);
  if (!db || !admin) return null;

  const term = q.trim().toLowerCase();
  const users = db.users.filter((u) => !term || [u.name, u.email, u.phone, u.id].some((v) => String(v || '').toLowerCase().includes(term)));
  const selected = db.users.find((u) => u.id === userId);

  const spent = (id) => ordersForUser(db, id).filter((o) => countsRevenue(db, o)).reduce((s, o) => s + o.total, 0);

  return (
    <>
      <PageHeader title="Customers" subtitle={users.length + ' of ' + db.users.length + ' registered customers'} />

      <div className="card mb-5 p-4">
        <div className="relative">
          <Icon name="search" size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input pl-11" placeholder="Search by name, email or phone" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>

      <div className="card overflow-hidden">
        {users.length === 0 ? (
          <EmptyState icon="users" title="No customers found" text="Try a different search." />
        ) : (
          <div className="scroll-thin overflow-x-auto">
            <table className="w-full min-w-[720px]">
              <thead className="bg-brand-50">
                <tr>
                  <th className="table-th">Customer</th>
                  <th className="table-th">Contact</th>
                  <th className="table-th">Joined</th>
                  <th className="table-th">Orders</th>
                  <th className="table-th">Total spent</th>
                  <th className="table-th" />
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-100">
                {users.map((u) => (
                  <tr key={u.id} className="cursor-pointer hover:bg-brand-50/60" onClick={() => setUserId(u.id)}>
                    <td className="table-td">
                      <span className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-100 text-xs font-bold text-brand-700">{initials(u.name)}</span>
                        <span className="font-semibold">{u.name}</span>
                      </span>
                    </td>
                    <td className="table-td"><span className="block">{u.email || '-'}</span><span className="block text-xs text-slate-400">{u.phone || '-'}</span></td>
                    <td className="table-td">{formatDate(u.createdAt, false)}</td>
                    <td className="table-td font-bold">{ordersForUser(db, u.id).length}</td>
                    <td className="table-td font-bold text-brand-700">{money(spent(u.id))}</td>
                    <td className="table-td text-right"><span className="btn-soft btn-sm">Details</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && !orderId && (
        <Modal open onClose={() => setUserId(null)} title="Customer details">
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600 text-lg font-extrabold text-white">{initials(selected.name)}</span>
              <div>
                <p className="text-lg font-extrabold text-brand-900">{selected.name}</p>
                <p className="text-sm text-slate-500">ID {selected.id}</p>
              </div>
            </div>
            <div className="divide-y divide-brand-100 rounded-2xl bg-brand-50/60 px-4">
              <InfoRow label="Email">{selected.email || '-'}</InfoRow>
              <InfoRow label="Phone">{selected.phone || '-'}</InfoRow>
              <InfoRow label="Joined">{formatDate(selected.createdAt)}</InfoRow>
              <InfoRow label="Sign-in method">{selected.provider === 'google-demo' ? 'Google (demo)' : 'Email / mobile + password'}</InfoRow>
              <InfoRow label="Total spent">{money(spent(selected.id))}</InfoRow>
            </div>
            <div>
              <h4 className="mb-2 text-sm font-extrabold text-brand-900">Order history</h4>
              {ordersForUser(db, selected.id).length === 0 ? (
                <p className="rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-500">This customer has not placed any orders.</p>
              ) : (
                <ul className="space-y-2">
                  {ordersForUser(db, selected.id).map((o) => (
                    <li key={o.id}>
                      <button onClick={() => setOrderId(o.id)} className="flex w-full items-center justify-between gap-3 rounded-2xl bg-white p-3 text-left ring-1 ring-brand-100 hover:bg-brand-50">
                        <span>
                          <span className="block font-mono text-sm font-bold text-brand-800">{o.id}</span>
                          <span className="block text-xs text-slate-500">{formatDate(o.createdAt)}</span>
                        </span>
                        <span className="flex items-center gap-3">
                          <span className="text-sm font-bold">{money(o.total)}</span>
                          <StatusBadge status={o.status} />
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </Modal>
      )}

      {orderId && <OrderModal db={db} orderId={orderId} admin={admin} onClose={() => setOrderId(null)} />}
    </>
  );
}
