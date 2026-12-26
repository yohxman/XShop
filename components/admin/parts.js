'use client';

import { useState } from 'react';
import Icon from '../Icon';
import { MethodBadge, Modal, StatusBadge } from '../ui';
import { HistoryList, InfoRow, OrderProgress } from '../OrderParts';
import { useToast } from '../Toast';
import {
  ORDER_STATUSES,
  formatDate,
  methodById,
  money,
  paymentForOrder,
  productImage,
  reviewPayment,
  updateOrderStatus,
} from '@/lib/db';

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="text-2xl font-extrabold text-brand-900">{title}</h2>
        {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
      </div>
      {actions}
    </div>
  );
}

export function StatCard({ label, value, icon, tone = 'brand', hint }) {
  const tones = {
    brand: 'from-brand-600 to-brand-800',
    accent: 'from-accent-500 to-accent-600',
    emerald: 'from-emerald-500 to-emerald-700',
    sky: 'from-sky-500 to-indigo-600',
  };
  return (
    <div className="card relative overflow-hidden p-5">
      <span className={'absolute right-4 top-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-soft ' + tones[tone]}>
        <Icon name={icon} size={22} />
      </span>
      <p className="text-sm font-semibold text-slate-500">{label}</p>
      <p className="mt-2 text-3xl font-extrabold tracking-tight text-brand-900">{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

function short(n) {
  if (n >= 100000) return '৳' + (n / 100000).toFixed(1).replace(/\.0$/, '') + 'L';
  if (n >= 1000) return '৳' + (n / 1000).toFixed(0) + 'k';
  return '৳' + n;
}

// Dependency-free SVG bar chart: revenue for the last 7 days.
export function RevenueChart({ days }) {
  const W = 640;
  const H = 240;
  const pad = { l: 46, r: 12, t: 16, b: 34 };
  const max = Math.max(1, ...days.map((d) => d.revenue));
  const nice = Math.ceil(max / 50000) * 50000 || 50000;
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  const bw = (iw / days.length) * 0.56;
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Revenue for the last 7 days">
      <defs>
        <linearGradient id="barg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9a68f0" />
          <stop offset="1" stopColor="#6429c4" />
        </linearGradient>
      </defs>
      {ticks.map((t) => {
        const y = pad.t + ih - ih * t;
        return (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y} y2={y} stroke="#ece2ff" strokeDasharray={t === 0 ? '0' : '4 4'} />
            <text x={pad.l - 8} y={y + 4} textAnchor="end" fontSize="11" fill="#8b8ba3">{short(nice * t)}</text>
          </g>
        );
      })}
      {days.map((d, i) => {
        const slot = iw / days.length;
        const x = pad.l + slot * i + (slot - bw) / 2;
        const h = (d.revenue / nice) * ih;
        const y = pad.t + ih - h;
        const today = i === days.length - 1;
        return (
          <g key={d.key}>
            <title>{d.label}: ৳{d.revenue.toLocaleString('en-US')} · {d.orders} order(s)</title>
            <rect x={x} y={pad.t} width={bw} height={ih} rx="10" fill="#f6f1ff" />
            {d.revenue > 0 && <rect x={x} y={y} width={bw} height={Math.max(h, 4)} rx="10" fill={today ? '#f5a02a' : 'url(#barg)'} />}
            {d.revenue > 0 && (
              <text x={x + bw / 2} y={y - 6} textAnchor="middle" fontSize="11" fontWeight="700" fill="#3f1980">{short(d.revenue)}</text>
            )}
            <text x={x + bw / 2} y={H - 12} textAnchor="middle" fontSize="12" fontWeight={today ? 700 : 500} fill={today ? '#3f1980' : '#6b7280'}>{today ? 'Today' : d.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

export function ScreenshotView({ src }) {
  const [big, setBig] = useState(false);
  if (!src) return <p className="rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-500">No screenshot uploaded.</p>;
  return (
    <>
      <button type="button" onClick={() => setBig(true)} className="group relative overflow-hidden rounded-2xl ring-1 ring-brand-100">
        <img src={src} alt="Payment screenshot" className="max-h-52 w-auto object-contain" />
        <span className="absolute inset-0 flex items-center justify-center bg-brand-950/0 text-xs font-bold text-white opacity-0 transition group-hover:bg-brand-950/50 group-hover:opacity-100">Click to enlarge</span>
      </button>
      <Modal open={big} onClose={() => setBig(false)} title="Payment screenshot">
        <img src={src} alt="Payment screenshot enlarged" className="mx-auto max-h-[70vh] w-auto rounded-xl" />
      </Modal>
    </>
  );
}

// Approve / reject block used in both the payment modal and the order modal.
export function PaymentReview({ payment, adminName }) {
  const { toast } = useToast();
  const [note, setNote] = useState(payment.note || '');

  const decide = (decision) => {
    try {
      reviewPayment(payment.id, decision, note.trim(), adminName);
      toast('Payment ' + decision.toLowerCase() + '.', decision === 'Approved' ? 'success' : 'info');
    } catch (e) {
      toast(e.message, 'error');
    }
  };

  return (
    <div className="space-y-3 rounded-2xl bg-brand-50 p-4">
      <label className="label">Review note {payment.status === 'Pending' ? '(optional - shown to customer)' : ''}</label>
      <input className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Transaction ID verified" />
      <div className="flex flex-wrap gap-3">
        <button onClick={() => decide('Approved')} disabled={payment.status === 'Approved'} className="btn-success btn-sm">
          <Icon name="checkCircle" size={16} /> Approve payment
        </button>
        <button onClick={() => decide('Rejected')} disabled={payment.status === 'Rejected'} className="btn-danger btn-sm">
          <Icon name="xcircle" size={16} /> Reject payment
        </button>
      </div>
      {payment.reviewedAt && (
        <p className="text-xs text-slate-500">Last reviewed by {payment.reviewedBy} on {formatDate(payment.reviewedAt)}</p>
      )}
    </div>
  );
}

export function PaymentInfo({ payment }) {
  const m = methodById(payment.method);
  const crypto = m.kind === 'crypto';
  return (
    <div className="divide-y divide-brand-100">
      <InfoRow label="Payment ID">{payment.id}</InfoRow>
      <InfoRow label="Method"><span className="inline-flex items-center gap-2"><MethodBadge id={payment.method} size="sm" />{m.name}</span></InfoRow>
      <InfoRow label="Amount">{money(payment.amount)}</InfoRow>
      <InfoRow label={crypto ? 'Customer wallet / ID' : 'Customer number'}><span className="break-all font-mono text-xs sm:text-sm">{payment.payerNumber || '-'}</span></InfoRow>
      <InfoRow label="Transaction ID / hash"><span className="break-all font-mono text-xs sm:text-sm">{payment.txnId}</span></InfoRow>
      <InfoRow label="Submitted">{formatDate(payment.createdAt)}</InfoRow>
      <InfoRow label="Status"><StatusBadge status={payment.status} /></InfoRow>
      {payment.note && <InfoRow label="Note"><span className="font-medium">{payment.note}</span></InfoRow>}
    </div>
  );
}

export function PaymentModal({ db, paymentId, admin, onClose }) {
  const payment = db.payments.find((p) => p.id === paymentId);
  if (!payment) return null;
  const order = db.orders.find((o) => o.id === payment.orderId);
  return (
    <Modal open onClose={onClose} title={'Payment ' + payment.id} wide>
      <div className="space-y-5">
        <PaymentInfo payment={payment} />
        <div>
          <p className="label">Uploaded screenshot</p>
          <ScreenshotView src={payment.screenshot} />
        </div>
        {order && (
          <p className="rounded-2xl bg-white px-4 py-3 text-sm ring-1 ring-brand-100">
            For order <b className="font-mono">{order.id}</b> · {order.customer.name} · order status <StatusBadge status={order.status} />
          </p>
        )}
        <PaymentReview payment={payment} adminName={admin.name} />
        <p className="text-xs text-slate-400">Demo approval only - nothing here moves real money.</p>
      </div>
    </Modal>
  );
}

export function OrderModal({ db, orderId, admin, onClose }) {
  const { toast } = useToast();
  const order = db.orders.find((o) => o.id === orderId);
  const [next, setNext] = useState(order ? order.status : 'Pending');
  if (!order) return null;
  const payment = paymentForOrder(db, order);

  const apply = () => {
    try {
      updateOrderStatus(order.id, next, admin.name);
      toast('Order ' + order.id + ' set to ' + next + '.', 'success');
    } catch (e) {
      toast(e.message, 'error');
    }
  };

  return (
    <Modal open onClose={onClose} title={'Order ' + order.id} wide>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img src={productImage(db, order)} alt="" className="h-16 w-16 rounded-2xl object-cover" />
            <div>
              <p className="font-bold text-brand-900">{order.product.name} × {order.qty}</p>
              <p className="text-sm text-slate-500">{formatDate(order.createdAt)}</p>
            </div>
          </div>
          <StatusBadge status={order.status} />
        </div>

        <OrderProgress status={order.status} />

        <div className="rounded-2xl bg-brand-50 p-4">
          <label className="label">Update order status</label>
          <div className="flex flex-wrap gap-3">
            <select className="input max-w-[220px] flex-1" value={next} onChange={(e) => setNext(e.target.value)}>
              {ORDER_STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <button onClick={apply} disabled={next === order.status} className="btn-primary btn-sm">Update status</button>
          </div>
          {next === 'Cancelled' && order.status !== 'Cancelled' && <p className="mt-2 text-xs text-amber-700">Cancelling returns the units to stock.</p>}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl bg-white p-4 ring-1 ring-brand-100">
            <h4 className="mb-1 text-sm font-extrabold text-brand-900">Customer</h4>
            <div className="divide-y divide-brand-100">
              <InfoRow label="Name">{order.customer.name}</InfoRow>
              <InfoRow label="Phone">{order.customer.phone}</InfoRow>
              <InfoRow label="Email">{order.customer.email}</InfoRow>
              <InfoRow label="Location">{order.customer.division}</InfoRow>
              <InfoRow label="Address"><span className="font-medium">{order.customer.address}</span></InfoRow>
            </div>
          </div>
          <div className="rounded-2xl bg-white p-4 ring-1 ring-brand-100">
            <h4 className="mb-1 text-sm font-extrabold text-brand-900">Product &amp; totals</h4>
            <div className="divide-y divide-brand-100">
              <InfoRow label="Product">{order.product.name}</InfoRow>
              <InfoRow label="Unit price">{money(order.product.price)}</InfoRow>
              <InfoRow label="Quantity">{order.qty}</InfoRow>
              <InfoRow label="Subtotal">{money(order.subtotal)}</InfoRow>
              <InfoRow label="Delivery">{money(order.delivery)}</InfoRow>
              <InfoRow label="Total"><span className="text-base font-extrabold text-brand-700">{money(order.total)}</span></InfoRow>
            </div>
          </div>
        </div>

        {payment && (
          <div className="rounded-2xl bg-white p-4 ring-1 ring-brand-100">
            <h4 className="mb-1 text-sm font-extrabold text-brand-900">Payment</h4>
            <PaymentInfo payment={payment} />
            <div className="mt-3">
              <p className="label">Screenshot</p>
              <ScreenshotView src={payment.screenshot} />
            </div>
            <div className="mt-4">
              <PaymentReview payment={payment} adminName={admin.name} />
            </div>
          </div>
        )}

        <div className="rounded-2xl bg-white p-4 ring-1 ring-brand-100">
          <h4 className="mb-3 text-sm font-extrabold text-brand-900">Status history</h4>
          <HistoryList history={order.history} />
        </div>
      </div>
    </Modal>
  );
}
