'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import SiteShell from '@/components/SiteShell';
import Icon from '@/components/Icon';
import { Field, MethodBadge, PageLoader, EmptyState } from '@/components/ui';
import { useToast } from '@/components/Toast';
import { useCustomer, useDB } from '@/lib/hooks';
import {
  DIVISIONS,
  PAYMENT_METHODS,
  deliveryCharge,
  discountPercent,
  getCheckoutDraft,
  getMainProduct,
  isBdPhone,
  isEmail,
  money,
  normalizePhone,
  saveCheckoutDraft,
} from '@/lib/db';

export default function CheckoutPage() {
  const db = useDB();
  const { ready, user } = useCustomer();
  const router = useRouter();
  const { toast } = useToast();
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!ready) return;
    if (!user) {
      router.replace('/login?next=/checkout');
      return;
    }
    const draft = getCheckoutDraft();
    setForm({
      qty: draft?.qty || 1,
      name: draft?.customer?.name || user.name || '',
      phone: draft?.customer?.phone || user.phone || '',
      email: draft?.customer?.email || user.email || '',
      division: draft?.customer?.division || '',
      address: draft?.customer?.address || '',
      method: draft?.method || '',
    });
  }, [ready, user, router]);

  if (!db || !form) {
    return (
      <SiteShell footer={false}>
        <PageLoader />
      </SiteShell>
    );
  }

  const product = getMainProduct(db);
  if (!product || !product.available || product.stock < 1) {
    return (
      <SiteShell>
        <EmptyState icon="alert" title="Product unavailable" text="Sorry, this product is currently out of stock." action={<Link href="/" className="btn-primary">Back to home</Link>} />
      </SiteShell>
    );
  }

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: undefined }));
  };
  const qty = Math.min(Math.max(1, Number(form.qty) || 1), product.stock);
  const subtotal = product.price * qty;
  const delivery = form.division ? deliveryCharge(db, form.division) : 0;
  const total = subtotal + delivery;
  const enabledMethods = PAYMENT_METHODS.filter((m) => db.paymentSettings[m.id]?.enabled);

  const setQty = (n) => setForm((f) => ({ ...f, qty: Math.min(Math.max(1, n), product.stock) }));

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = 'Enter your full name.';
    if (!isBdPhone(form.phone)) e.phone = 'Enter a valid mobile number (01XXXXXXXXX).';
    if (!isEmail(form.email)) e.email = 'Enter a valid email address.';
    if (!form.division) e.division = 'Select your location.';
    if (form.address.trim().length < 10) e.address = 'Enter your full delivery address (house, road, area, district).';
    if (!form.method) e.method = 'Select a payment method to continue.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const proceed = (ev) => {
    ev.preventDefault();
    if (!validate()) {
      toast('Please complete the highlighted fields.', 'error');
      return;
    }
    saveCheckoutDraft({
      qty,
      method: form.method,
      customer: {
        name: form.name.trim(),
        phone: normalizePhone(form.phone),
        email: form.email.trim().toLowerCase(),
        division: form.division,
        address: form.address.trim(),
      },
    });
    router.push('/payment');
  };

  return (
    <SiteShell>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex items-center gap-3">
          <Link href="/" className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-brand-700 shadow-card" aria-label="Back to product">
            <Icon name="arrowLeft" size={20} />
          </Link>
          <div>
            <h1 className="text-2xl font-extrabold text-brand-900">Checkout</h1>
            <p className="text-sm text-slate-500">Step 1 of 2 · Delivery &amp; payment method</p>
          </div>
        </div>

        <form onSubmit={proceed} noValidate className="grid gap-6 lg:grid-cols-5">
          <div className="space-y-6 lg:col-span-3">
            {/* product */}
            <div className="card flex items-center gap-4 p-4">
              <img src={product.images[0]} alt="" className="h-24 w-24 rounded-2xl object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-base font-bold text-brand-900">{product.name}</p>
                <p className="mt-0.5 flex items-center gap-2 text-sm">
                  <span className="font-bold text-brand-700">{money(product.price)}</span>
                  <span className="text-slate-400 line-through">{money(product.originalPrice)}</span>
                  {discountPercent(product) > 0 && <span className="chip bg-accent-500/15 text-accent-600">-{discountPercent(product)}%</span>}
                </p>
                <div className="mt-2 inline-flex items-center rounded-xl bg-brand-50">
                  <button type="button" onClick={() => setQty(qty - 1)} className="p-2.5 text-brand-700 disabled:opacity-40" disabled={qty <= 1} aria-label="Decrease quantity">
                    <Icon name="minus" size={16} />
                  </button>
                  <span className="min-w-8 text-center text-sm font-bold">{qty}</span>
                  <button type="button" onClick={() => setQty(qty + 1)} className="p-2.5 text-brand-700 disabled:opacity-40" disabled={qty >= product.stock} aria-label="Increase quantity">
                    <Icon name="plus" size={16} />
                  </button>
                </div>
              </div>
            </div>

            {/* customer details */}
            <div className="card space-y-4 p-5 sm:p-6">
              <h2 className="flex items-center gap-2 text-lg font-extrabold text-brand-900">
                <Icon name="user" size={20} className="text-brand-600" /> Customer details
              </h2>
              <Field label="Full Name" error={errors.name}>
                <input className={'input ' + (errors.name ? 'input-error' : '')} value={form.name} onChange={set('name')} placeholder="Your full name" autoComplete="name" />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Phone Number" error={errors.phone}>
                  <input className={'input ' + (errors.phone ? 'input-error' : '')} value={form.phone} onChange={set('phone')} placeholder="01XXXXXXXXX" inputMode="tel" autoComplete="tel" />
                </Field>
                <Field label="Email Address" error={errors.email}>
                  <input className={'input ' + (errors.email ? 'input-error' : '')} value={form.email} onChange={set('email')} placeholder="you@example.com" inputMode="email" autoComplete="email" />
                </Field>
              </div>
              <Field label="Location" error={errors.division}>
                <div className="relative">
                  <select className={'input appearance-none pr-10 ' + (errors.division ? 'input-error' : '')} value={form.division} onChange={set('division')}>
                    <option value="">Select your division</option>
                    {DIVISIONS.map((d) => (
                      <option key={d} value={d}>
                        {d} {d === 'Dhaka' ? '(inside Dhaka)' : '(outside Dhaka)'}
                      </option>
                    ))}
                  </select>
                  <Icon name="chevronDown" size={18} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" />
                </div>
              </Field>
              <Field label="Full Delivery Address" error={errors.address}>
                <textarea className={'input min-h-[96px] resize-none ' + (errors.address ? 'input-error' : '')} value={form.address} onChange={set('address')} placeholder="House / flat, road, area, district" />
              </Field>
            </div>

            {/* payment */}
            <div className="card p-5 sm:p-6">
              <h2 className="mb-1 flex items-center gap-2 text-lg font-extrabold text-brand-900">
                <Icon name="wallet" size={20} className="text-brand-600" /> Payment method
              </h2>
              <p className="mb-4 text-sm text-slate-500">Prepayment is required. All methods are demo-only.</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {enabledMethods.map((m) => {
                  const selected = form.method === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setForm((f) => ({ ...f, method: m.id }));
                        setErrors((er) => ({ ...er, method: undefined }));
                      }}
                      aria-pressed={selected}
                      className={'flex items-center gap-3 rounded-2xl border-2 p-3.5 text-left transition ' + (selected ? 'border-brand-600 bg-brand-50 shadow-card' : 'border-slate-200 bg-white hover:border-brand-300')}
                    >
                      <MethodBadge id={m.id} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-bold text-brand-900">{m.name}</span>
                        <span className="block text-xs text-slate-500">{m.hint}</span>
                      </span>
                      <span className={'flex h-6 w-6 items-center justify-center rounded-full border-2 ' + (selected ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300')}>
                        {selected && <Icon name="check" size={14} strokeWidth={3} />}
                      </span>
                    </button>
                  );
                })}
              </div>
              {errors.method && <p className="field-error">{errors.method}</p>}
            </div>
          </div>

          {/* summary */}
          <aside className="lg:col-span-2">
            <div className="card sticky top-24 p-5 sm:p-6">
              <h2 className="mb-4 text-lg font-extrabold text-brand-900">Order summary</h2>
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between"><dt className="text-slate-500">Product subtotal ({qty} × {money(product.price)})</dt><dd className="font-semibold">{money(subtotal)}</dd></div>
                <div className="flex justify-between"><dt className="text-slate-500">Delivery charge</dt><dd className="font-semibold">{form.division ? money(delivery) : 'Select location'}</dd></div>
                <div className="flex items-center justify-between border-t border-dashed border-brand-200 pt-4 text-base">
                  <dt className="font-bold text-brand-900">Total amount</dt>
                  <dd className="text-2xl font-extrabold text-brand-700">{money(total)}</dd>
                </div>
              </dl>
              <button type="submit" className="btn-accent mt-6 w-full py-4 text-base">
                Proceed to Payment <Icon name="arrowRight" size={18} />
              </button>
              <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-slate-400">
                <Icon name="lock" size={13} /> Demo checkout · no real payment is taken
              </p>
            </div>
          </aside>
        </form>
      </div>
    </SiteShell>
  );
}
