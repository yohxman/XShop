'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import SiteShell from '@/components/SiteShell';
import Icon from '@/components/Icon';
import { EmptyState, Field, MethodBadge, PageLoader, StatusBadge } from '@/components/ui';
import { HistoryList, InfoRow, OrderProgress } from '@/components/OrderParts';
import { useToast } from '@/components/Toast';
import { useCustomer, useDB } from '@/lib/hooks';
import { fileToDataUrl, formatDate, methodById, money, ordersForUser, paymentForOrder, productImage, resubmitPayment } from '@/lib/db';
import { getQueryParam } from '@/lib/utils';

function ResubmitForm({ order, payment }) {
  const { toast } = useToast();
  const fileRef = useRef(null);
  const [txn, setTxn] = useState('');
  const [payer, setPayer] = useState(payment.payerNumber || '');
  const [shot, setShot] = useState('');

  const submit = (e) => {
    e.preventDefault();
    try {
      resubmitPayment(order.id, { method: payment.method, payerNumber: payer, txnId: txn, screenshot: shot });
      toast('Payment re-submitted for review.', 'success');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  return (
    <form onSubmit={submit} className="mt-4 space-y-3 rounded-2xl bg-rose-50 p-4 ring-1 ring-rose-200">
      <p className="text-sm font-bold text-rose-800">Payment rejected - submit correct details</p>
      {payment.note && <p className="text-sm text-rose-700">Reason: {payment.note}</p>}
      <Field label="Your payment number / wallet">
        <input className="input" value={payer} onChange={(e) => setPayer(e.target.value)} />
      </Field>
      <Field label="New Transaction ID">
        <input className="input font-mono" value={txn} onChange={(e) => setTxn(e.target.value)} placeholder="Enter the correct Transaction ID" />
      </Field>
      <div>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={async (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          try { setShot(await fileToDataUrl(f, 800, 0.7)); } catch (err) { toast(err.message, 'error'); }
        }} />
        <button type="button" onClick={() => fileRef.current?.click()} className="btn-outline btn-sm">
          <Icon name="upload" size={16} /> {shot ? 'Screenshot attached ✓' : 'Attach screenshot (optional)'}
        </button>
      </div>
      <button className="btn-primary btn-sm" type="submit">Re-submit payment</button>
    </form>
  );
}

function OrderCard({ db, order, open, onToggle }) {
  const payment = paymentForOrder(db, order);
  return (
    <article id={'order-' + order.id} className="card overflow-hidden">
      <button onClick={onToggle} className="flex w-full items-center gap-4 p-4 text-left sm:p-5" aria-expanded={open}>
        <img src={productImage(db, order)} alt="" className="h-16 w-16 shrink-0 rounded-2xl object-cover sm:h-20 sm:w-20" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-mono text-sm font-extrabold text-brand-800">{order.id}</span>
            <StatusBadge status={order.status} />
          </div>
          <p className="mt-1 truncate text-sm font-semibold text-slate-800">{order.product.name} × {order.qty}</p>
          <p className="text-xs text-slate-500">{formatDate(order.createdAt)}</p>
        </div>
        <div className="text-right">
          <p className="text-base font-extrabold text-brand-700">{money(order.total)}</p>
          {payment && <p className="mt-1 text-xs text-slate-500">Payment: <span className="font-bold">{payment.status}</span></p>}
        </div>
        <Icon name="chevronDown" size={20} className={'shrink-0 text-slate-400 transition ' + (open ? 'rotate-180' : '')} />
      </button>

      {open && (
        <div className="space-y-6 border-t border-brand-100 bg-brand-50/40 p-4 sm:p-6">
          <OrderProgress status={order.status} />

          <div className="grid gap-5 md:grid-cols-2">
            <div className="rounded-2xl bg-white p-4 ring-1 ring-brand-100">
              <h4 className="mb-1 text-sm font-extrabold text-brand-900">Delivery details</h4>
              <div className="divide-y divide-brand-100">
                <InfoRow label="Name">{order.customer.name}</InfoRow>
                <InfoRow label="Phone">{order.customer.phone}</InfoRow>
                <InfoRow label="Email">{order.customer.email}</InfoRow>
                <InfoRow label="Location">{order.customer.division}</InfoRow>
                <InfoRow label="Address"><span className="font-medium">{order.customer.address}</span></InfoRow>
              </div>
            </div>
            <div className="rounded-2xl bg-white p-4 ring-1 ring-brand-100">
              <h4 className="mb-1 text-sm font-extrabold text-brand-900">Price details</h4>
              <div className="divide-y divide-brand-100">
                <InfoRow label={'Subtotal (' + order.qty + ' item)'}>{money(order.subtotal)}</InfoRow>
                <InfoRow label="Delivery">{money(order.delivery)}</InfoRow>
                <InfoRow label="Total"><span className="text-base font-extrabold text-brand-700">{money(order.total)}</span></InfoRow>
              </div>
            </div>
          </div>

          {payment && (
            <div className="rounded-2xl bg-white p-4 ring-1 ring-brand-100">
              <h4 className="mb-1 text-sm font-extrabold text-brand-900">Payment</h4>
              <div className="divide-y divide-brand-100">
                <InfoRow label="Payment ID">{payment.id}</InfoRow>
                <InfoRow label="Method"><span className="inline-flex items-center gap-2"><MethodBadge id={payment.method} size="sm" />{methodById(payment.method).name}</span></InfoRow>
                <InfoRow label="Transaction ID"><span className="font-mono">{payment.txnId}</span></InfoRow>
                <InfoRow label="Status"><StatusBadge status={payment.status} /></InfoRow>
                {payment.note && <InfoRow label="Admin note"><span className="font-medium">{payment.note}</span></InfoRow>}
              </div>
              {payment.status === 'Rejected' && order.status !== 'Cancelled' && <ResubmitForm order={order} payment={payment} />}
            </div>
          )}

          <div className="rounded-2xl bg-white p-4 ring-1 ring-brand-100">
            <h4 className="mb-3 text-sm font-extrabold text-brand-900">Order history</h4>
            <HistoryList history={order.history} />
          </div>
        </div>
      )}
    </article>
  );
}

export default function OrdersPage() {
  const db = useDB();
  const { ready, user } = useCustomer();
  const router = useRouter();
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    if (ready && !user) router.replace('/login?next=/orders');
  }, [ready, user, router]);

  useEffect(() => {
    const id = getQueryParam('id');
    if (id) setOpenId(id);
  }, []);

  if (!db || !user) {
    return (
      <SiteShell footer={false}>
        <PageLoader />
      </SiteShell>
    );
  }

  const orders = ordersForUser(db, user.id);

  return (
    <SiteShell>
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <div className="mb-6">
          <h1 className="text-2xl font-extrabold text-brand-900">My Orders</h1>
          <p className="text-sm text-slate-500">Orders placed with {user.email || user.phone}</p>
        </div>
        {orders.length === 0 ? (
          <div className="card">
            <EmptyState icon="receipt" title="No orders yet" text="When you place an order it will show up here with live status updates." action={<Link href="/" className="btn-accent">Start shopping</Link>} />
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((o) => (
              <OrderCard key={o.id} db={db} order={o} open={openId === o.id} onToggle={() => setOpenId(openId === o.id ? null : o.id)} />
            ))}
          </div>
        )}
      </div>
    </SiteShell>
  );
}
