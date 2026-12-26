'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import SiteShell from '@/components/SiteShell';
import Icon from '@/components/Icon';
import { PageLoader } from '@/components/ui';
import { useToast } from '@/components/Toast';
import { useCustomer, useDB } from '@/lib/hooks';
import { discountPercent, getMainProduct, money } from '@/lib/db';

function Stars({ value }) {
  return (
    <span className="inline-flex items-center gap-0.5 text-accent-500">
      {[1, 2, 3, 4, 5].map((i) => (
        <Icon key={i} name="star" size={16} className={i <= Math.round(value) ? 'fill-current' : 'text-slate-300'} />
      ))}
    </span>
  );
}

export default function HomePage() {
  const db = useDB();
  const { user } = useCustomer();
  const router = useRouter();
  const { toast } = useToast();
  const [active, setActive] = useState(0);

  const product = db ? getMainProduct(db) : null;

  useEffect(() => {
    if (product && active >= product.images.length) setActive(0);
  }, [product, active]);

  if (!db || !product) {
    return (
      <SiteShell footer={false}>
        <PageLoader />
      </SiteShell>
    );
  }

  const disc = discountPercent(product);
  const saved = Math.max(0, product.originalPrice - product.price);
  const inStock = product.available && product.stock > 0;
  const n = product.images.length;

  const orderNow = () => {
    if (!inStock) return;
    if (!user) {
      toast('Please log in to place your order.', 'info');
      router.push('/login?next=/checkout');
      return;
    }
    router.push('/checkout');
  };

  return (
    <SiteShell>
      {/* hero */}
      <section className="hero-bg relative overflow-hidden text-white">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full border-[22px] border-white/5" />
        <div className="pointer-events-none absolute -left-16 bottom-0 h-48 w-48 rounded-full border-[16px] border-white/5" />
        <div className="relative mx-auto max-w-6xl px-4 pb-24 pt-8 sm:px-6 sm:pt-12">
          <span className="chip bg-accent-500/20 text-accent-300 ring-1 ring-accent-400/40">
            <Icon name="sparkle" size={14} /> {db.settings.tagline}
          </span>
          <h1 className="mt-4 max-w-2xl text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            {product.name}
            <span className="block text-brand-200">now at an unbeatable price.</span>
          </h1>
          <p className="mt-3 max-w-xl text-sm text-brand-100 sm:text-base">{product.tagline}</p>
        </div>
        <span className="pointer-events-none absolute inset-x-0 bottom-0 h-10 rounded-t-[2.5rem] bg-brand-50" />
      </section>

      {/* product */}
      <section id="product" className="relative mx-auto -mt-16 max-w-6xl scroll-mt-20 px-4 sm:px-6">
        <div className="card grid gap-8 p-4 sm:p-7 lg:grid-cols-2">
          {/* gallery */}
          <div>
            <div className="relative overflow-hidden rounded-3xl bg-brand-100">
              <img src={product.images[active]} alt={product.name + ' image ' + (active + 1)} className="aspect-square w-full object-cover" />
              {disc > 0 && (
                <span className="absolute left-4 top-4 rounded-2xl bg-accent-500 px-3 py-1.5 text-sm font-extrabold text-white shadow-glow">-{disc}% OFF</span>
              )}
              {n > 1 && (
                <>
                  <button onClick={() => setActive((a) => (a - 1 + n) % n)} className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-brand-700 shadow-card hover:bg-white" aria-label="Previous image">
                    <Icon name="arrowLeft" size={18} />
                  </button>
                  <button onClick={() => setActive((a) => (a + 1) % n)} className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-brand-700 shadow-card hover:bg-white" aria-label="Next image">
                    <Icon name="arrowRight" size={18} />
                  </button>
                </>
              )}
            </div>
            <div className="scroll-thin mt-3 flex gap-3 overflow-x-auto pb-1">
              {product.images.map((src, i) => (
                <button
                  key={i}
                  onClick={() => setActive(i)}
                  className={'h-20 w-20 shrink-0 overflow-hidden rounded-2xl ring-2 transition ' + (i === active ? 'ring-brand-600' : 'ring-transparent opacity-70 hover:opacity-100')}
                  aria-label={'Show image ' + (i + 1)}
                >
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
            <p className="mt-2 text-[11px] text-slate-400">Illustrative demo images - not official product photos.</p>
          </div>

          {/* info */}
          <div className="flex flex-col">
            <div className="flex flex-wrap items-center gap-3">
              <Stars value={product.rating} />
              <span className="text-sm font-semibold text-slate-600">{product.rating} · {product.reviews} reviews</span>
              <span className={'chip ' + (inStock ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800')}>
                {inStock ? (product.stock <= 5 ? 'Only ' + product.stock + ' left' : 'In stock') : 'Out of stock'}
              </span>
            </div>

            <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-brand-900 sm:text-3xl">{product.name}</h2>
            <p className="mt-1 text-sm text-slate-500">{product.tagline}</p>

            <div className="mt-5 flex flex-wrap items-end gap-3 rounded-2xl bg-brand-50 p-4">
              <span className="text-3xl font-extrabold text-brand-700 sm:text-4xl">{money(product.price)}</span>
              {product.originalPrice > product.price && (
                <span className="pb-1 text-lg font-semibold text-slate-400 line-through">{money(product.originalPrice)}</span>
              )}
              {disc > 0 && <span className="chip mb-1.5 bg-accent-500 text-white">Save {money(saved)}</span>}
            </div>

            <p className="mt-5 text-[15px] leading-relaxed text-slate-600">{product.description}</p>

            <div className="mt-5 grid grid-cols-3 gap-3 text-center text-xs font-semibold text-slate-600">
              {[
                ['truck', 'Fast delivery'],
                ['shield', 'Secure checkout'],
                ['refresh', 'Easy support'],
              ].map(([icon, label]) => (
                <div key={label} className="rounded-2xl bg-brand-50 px-2 py-3">
                  <Icon name={icon} size={22} className="mx-auto mb-1.5 text-brand-600" />
                  {label}
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button onClick={orderNow} disabled={!inStock} className="btn-accent flex-1 py-4 text-base">
                <Icon name="cart" size={20} /> {inStock ? 'Order Now' : 'Currently Unavailable'}
              </button>
              {!user && (
                <Link href="/login" className="btn-outline py-4">
                  Login
                </Link>
              )}
            </div>
            <p className="mt-3 text-center text-xs text-slate-400">Prepayment required · Cash on Delivery is not available</p>
          </div>
        </div>

        {/* details */}
        <div className="mt-8 grid gap-6 lg:grid-cols-5">
          <div className="card p-5 sm:p-7 lg:col-span-3">
            <h3 className="mb-4 text-xl font-extrabold text-brand-900">Product Details</h3>
            <dl className="divide-y divide-brand-100">
              {product.details.map((d, i) => (
                <div key={i} className="grid grid-cols-3 gap-3 py-3 text-sm">
                  <dt className="font-semibold text-slate-500">{d.label}</dt>
                  <dd className="col-span-2 font-medium text-slate-800">{d.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="card p-5 sm:p-7 lg:col-span-2">
            <h3 className="mb-4 text-xl font-extrabold text-brand-900">How ordering works</h3>
            <ol className="space-y-4">
              {[
                ['Create an account', 'Sign up and verify with a 6-digit code.'],
                ['Place your order', 'Fill in delivery details and choose a payment method.'],
                ['Send payment', 'Submit your Transaction ID as proof of payment.'],
                ['We verify & deliver', 'Track the status any time from My Orders.'],
              ].map(([t, d], i) => (
                <li key={t} className="flex gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-sm font-bold text-white">{i + 1}</span>
                  <span>
                    <span className="block text-sm font-bold text-brand-900">{t}</span>
                    <span className="block text-sm text-slate-500">{d}</span>
                  </span>
                </li>
              ))}
            </ol>
            <button onClick={orderNow} disabled={!inStock} className="btn-primary mt-6 w-full">
              Order Now <Icon name="arrowRight" size={18} />
            </button>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
