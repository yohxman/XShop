'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import SiteShell from '@/components/SiteShell';
import Icon from '@/components/Icon';
import { ConfirmDemoBanner, CopyButton, Field, MethodBadge, PageLoader } from '@/components/ui';
import { useToast } from '@/components/Toast';
import { useCustomer, useDB } from '@/lib/hooks';
import { clearCheckoutDraft, createOrder, deliveryCharge, fileToDataUrl, getCheckoutDraft, getMainProduct, methodById, money, usdtAmount } from '@/lib/db';

export default function PaymentPage() {
  const db = useDB();
  const { ready, user } = useCustomer();
  const router = useRouter();
  const { toast } = useToast();
  const fileRef = useRef(null);
  const [draft, setDraft] = useState(null);
  const [form, setForm] = useState({ payer: '', txn: '' });
  const [shot, setShot] = useState('');
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  // read the draft once on mount (the draft is cleared on successful submit)
  useEffect(() => {
    if (!ready) return;
    if (!user) {
      router.replace('/login?next=/checkout');
      return;
    }
    const d = getCheckoutDraft();
    if (!d) {
      router.replace('/checkout');
      return;
    }
    setDraft(d);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  if (!db || !draft) {
    return (
      <SiteShell footer={false}>
        <PageLoader />
      </SiteShell>
    );
  }

  const product = getMainProduct(db);
  const method = methodById(draft.method);
  const cfg = db.paymentSettings[draft.method];
  const subtotal = product.price * draft.qty;
  const delivery = deliveryCharge(db, draft.customer.division);
  const total = subtotal + delivery;
  const crypto = method.kind === 'crypto';
  const steps = (cfg?.instructions || '').split('\n').filter(Boolean);

  const pickFile = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      setShot(await fileToDataUrl(f, 800, 0.7));
    } catch (err) {
      toast(err.message, 'error');
    }
    e.target.value = '';
  };

  const submit = (ev) => {
    ev.preventDefault();
    const e = {};
    if (!form.payer.trim()) e.payer = crypto ? 'Enter your wallet address / Binance ID.' : 'Enter the number you paid from.';
    else if (!crypto && !/^\d{10,14}$/.test(form.payer.replace(/[\s-+]/g, ''))) e.payer = 'Enter a valid mobile wallet number.';
    if (form.txn.trim().length < 6) e.txn = 'Enter a valid Transaction ID (at least 6 characters).';
    setErrors(e);
    if (Object.keys(e).length) return toast('Please complete the payment details.', 'error');

    setBusy(true);
    try {
      const { order } = createOrder({
        customer: draft.customer,
        qty: draft.qty,
        method: draft.method,
        payerNumber: form.payer.trim(),
        txnId: form.txn.trim(),
        screenshot: shot,
      });
      clearCheckoutDraft();
      router.push('/success?id=' + encodeURIComponent(order.id));
    } catch (err) {
      toast(err.message, 'error');
      setBusy(false);
    }
  };

  return (
    <SiteShell>
      <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex items-center gap-3">
          <Link href="/checkout" className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-brand-700 shadow-card" aria-label="Back to checkout">
            <Icon name="arrowLeft" size={20} />
          </Link>
          <div>
            <h1 className="text-2xl font-extrabold text-brand-900">Payment details</h1>
            <p className="text-sm text-slate-500">Step 2 of 2 · Send payment &amp; submit proof</p>
          </div>
        </div>

        <div className="space-y-5">
          {/* method + amount */}
          <div className="overflow-hidden rounded-3xl shadow-soft">
            <div className="hero-bg flex items-center gap-4 p-5 text-white">
              <MethodBadge id={method.id} />
              <div className="flex-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-brand-200">Selected method</p>
                <p className="text-lg font-extrabold">{method.name}</p>
              </div>
              <Link href="/checkout" className="rounded-xl bg-white/15 px-3 py-1.5 text-xs font-bold hover:bg-white/25">Change</Link>
            </div>
            <div className="bg-white p-5">
              <p className="text-sm text-slate-500">Amount to pay</p>
              <p className="text-3xl font-extrabold text-brand-700">{money(total)}</p>
              {crypto && (
                <p className="mt-1 text-sm font-semibold text-slate-600">
                  ≈ {usdtAmount(db, total)} USDT <span className="font-normal text-slate-400">(demo rate: ৳{db.settings.usdtRate} = 1 USDT)</span>
                </p>
              )}
              <p className="mt-1 text-xs text-slate-400">{product.name} × {draft.qty} + delivery {money(delivery)}</p>
            </div>
          </div>

          {/* instructions */}
          <div className="card space-y-4 p-5 sm:p-6">
            <h2 className="text-lg font-extrabold text-brand-900">Payment instructions</h2>
            <div className="rounded-2xl bg-brand-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                {crypto ? (method.id === 'usdt' ? 'Wallet address (BEP20)' : 'Binance Pay ID') : cfg?.accountType + ' number'}
              </p>
              <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                <p className="break-all font-mono text-base font-bold text-brand-800">{cfg?.number}</p>
                <CopyButton text={cfg?.number || ''} />
              </div>
            </div>
            <ol className="space-y-2.5">
              {steps.map((s, i) => (
                <li key={i} className="flex gap-3 text-sm text-slate-700">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-brand-100 text-xs font-bold text-brand-700">{i + 1}</span>
                  <span>{s.replace(/^\d+\.\s*/, '')}</span>
                </li>
              ))}
            </ol>
            <ConfirmDemoBanner>{cfg?.note || 'DEMO ONLY - no real money is transferred.'}</ConfirmDemoBanner>
          </div>

          {/* proof form */}
          <form onSubmit={submit} noValidate className="card space-y-4 p-5 sm:p-6">
            <h2 className="text-lg font-extrabold text-brand-900">Submit your payment</h2>
            <Field label={crypto ? 'Your wallet address / Binance ID' : 'Your ' + method.name + ' number'} error={errors.payer}>
              <input className={'input ' + (errors.payer ? 'input-error' : '')} value={form.payer} onChange={(e) => { setForm({ ...form, payer: e.target.value }); setErrors({ ...errors, payer: undefined }); }} placeholder={crypto ? '0x… or Binance ID' : '01XXXXXXXXX'} inputMode={crypto ? 'text' : 'tel'} />
            </Field>
            <Field label={crypto && method.id === 'usdt' ? 'Transaction hash (TxHash)' : 'Transaction ID'} error={errors.txn} hint="For the demo, type any ID with 6+ characters, e.g. DEMO123456.">
              <input className={'input font-mono ' + (errors.txn ? 'input-error' : '')} value={form.txn} onChange={(e) => { setForm({ ...form, txn: e.target.value }); setErrors({ ...errors, txn: undefined }); }} placeholder="e.g. 9A7B3KD82X" />
            </Field>

            <div>
              <label className="label">Payment screenshot <span className="font-normal text-slate-400">(optional)</span></label>
              <input ref={fileRef} type="file" accept="image/*" onChange={pickFile} className="hidden" />
              {shot ? (
                <div className="flex items-center gap-4 rounded-2xl bg-brand-50 p-3">
                  <img src={shot} alt="Payment screenshot preview" className="h-20 w-20 rounded-xl object-cover" />
                  <div className="flex-1 text-sm font-semibold text-slate-700">Screenshot attached</div>
                  <button type="button" onClick={() => setShot('')} className="btn-outline btn-sm text-rose-600">Remove</button>
                </div>
              ) : (
                <button type="button" onClick={() => fileRef.current?.click()} className="flex w-full flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-brand-200 bg-brand-50/60 px-4 py-6 text-sm font-semibold text-brand-700 transition hover:bg-brand-50">
                  <Icon name="upload" size={24} /> Tap to upload screenshot
                </button>
              )}
            </div>

            <p className="rounded-2xl bg-amber-50 px-4 py-3 text-xs text-amber-900">
              Your payment will be <b>Pending</b> until an admin verifies it. Submitting a Transaction ID or screenshot alone does not mark the payment as verified.
            </p>

            <button type="submit" disabled={busy} className="btn-accent w-full py-4 text-base">
              {busy ? 'Submitting…' : 'Submit Payment'} <Icon name="check" size={18} />
            </button>
          </form>
        </div>
      </div>
    </SiteShell>
  );
}
