'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import SiteShell from '@/components/SiteShell';
import Icon from '@/components/Icon';
import { PageLoader, StatusBadge, MethodBadge, CopyButton } from '@/components/ui';
import { InfoRow } from '@/components/OrderParts';
import { useCustomer, useDB } from '@/lib/hooks';
import { formatDate, methodById, money, paymentForOrder } from '@/lib/db';
import { getQueryParam } from '@/lib/utils';

export default function SuccessPage() {
  const db = useDB();
  const { ready, user } = useCustomer();
  const router = useRouter();
  const [id, setId] = useState(null);

  useEffect(() => {
    setId(getQueryParam('id') || '');
  }, []);

  useEffect(() => {
    if (ready && !user) router.replace('/login');
  }, [ready, user, router]);

  const order = db && user && id ? db.orders.find((o) => o.id === id && o.userId === user.id) : null;

  useEffect(() => {
    // unknown / foreign order id -> send the customer to their own orders
    if (db && user && id !== null && !order) router.replace('/orders');
  }, [db, user, id, order, router]);

  if (!db || id === null || !user || !order) {
    return (
      <SiteShell footer={false}>
        <PageLoader />
      </SiteShell>
    );
  }

  const payment = paymentForOrder(db, order);

  return (
    <SiteShell>
      <div className="mx-auto max-w-lg px-4 py-10 sm:px-6">
        <div className="overflow-hidden rounded-[2rem] bg-white text-center shadow-soft ring-1 ring-brand-100">
          <div className="hero-bg relative px-6 pb-14 pt-10 text-white">
            <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full border-[14px] border-white/5" />
            <svg className="mx-auto animate-pop" width="96" height="96" viewBox="0 0 96 96" aria-hidden="true">
              <circle cx="48" cy="48" r="44" fill="#fff" opacity=".12" />
              <circle className="checkmark-circle" cx="48" cy="48" r="36" fill="none" stroke="#ffb547" strokeWidth="6" strokeLinecap="round" />
              <path className="checkmark-tick" d="m30 49 13 13 24-27" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <h1 className="mt-5 text-2xl font-extrabold">Order Placed Successfully!</h1>
            <p className="mt-1.5 text-sm text-brand-100">Thank you, {order.customer.name.split(' ')[0]}. We have received your order and payment details.</p>
          </div>

          <div className="-mt-8 px-5 pb-7 sm:px-7">
            <div className="rounded-3xl bg-white p-5 text-left shadow-card ring-1 ring-brand-100">
              <div className="flex items-center justify-between rounded-2xl bg-brand-50 px-4 py-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Order ID</p>
                  <p className="font-mono text-lg font-extrabold text-brand-800">{order.id}</p>
                </div>
                <CopyButton text={order.id} />
              </div>
              <div className="mt-2 divide-y divide-brand-100">
                <InfoRow label="Product">{order.product.name} × {order.qty}</InfoRow>
                <InfoRow label="Total paid">{money(order.total)}</InfoRow>
                <InfoRow label="Payment method">
                  <span className="inline-flex items-center gap-2"><MethodBadge id={payment.method} size="sm" />{methodById(payment.method).name}</span>
                </InfoRow>
                <InfoRow label="Payment status"><StatusBadge status={payment.status} /></InfoRow>
                <InfoRow label="Order status"><StatusBadge status={order.status} /></InfoRow>
                <InfoRow label="Placed on">{formatDate(order.createdAt)}</InfoRow>
              </div>
              <p className="mt-3 rounded-2xl bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
                Your payment is <b>pending verification</b>. We will confirm your order once an admin approves it. Track progress in My Orders.
              </p>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <Link href="/orders" className="btn-accent">
                <Icon name="receipt" size={18} /> View My Orders
              </Link>
              <Link href="/" className="btn-outline">
                <Icon name="home" size={18} /> Go to Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
