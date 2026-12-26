'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import Logo from './Logo';
import { useCustomer, useDB } from '@/lib/hooks';
import { logoutUser } from '@/lib/db';
import { initials } from '@/lib/utils';
import { useToast } from './Toast';

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/#product', label: 'Product' },
  { href: '/orders', label: 'My Orders' },
  { href: '/#support', label: 'Support' },
];

export default function SiteHeader() {
  const router = useRouter();
  const { toast } = useToast();
  const db = useDB();
  const { user } = useCustomer();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [q, setQ] = useState('');
  const box = useRef(null);

  useEffect(() => {
    const onDoc = (e) => {
      if (box.current && !box.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const results = db && q.trim() ? db.products.filter((p) => (p.name + ' ' + p.tagline).toLowerCase().includes(q.trim().toLowerCase())) : [];

  const logout = () => {
    logoutUser();
    setMenuOpen(false);
    toast('You have been logged out.', 'info');
    router.push('/');
  };

  return (
    <header className="sticky top-0 z-40 hero-bg text-white shadow-soft">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <button className="rounded-xl p-2 hover:bg-white/10 md:hidden" onClick={() => setOpen((o) => !o)} aria-label="Menu">
            <Icon name={open ? 'x' : 'menu'} size={22} />
          </button>
          <Link href="/" aria-label="XShop home">
            <Logo size={34} />
          </Link>
        </div>

        <nav className="hidden items-center gap-1 md:flex">
          {NAV.map((n) => (
            <Link key={n.label} href={n.href} className="rounded-xl px-3.5 py-2 text-sm font-semibold text-brand-100 transition hover:bg-white/10 hover:text-white">
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <button className="rounded-xl p-2.5 hover:bg-white/10" onClick={() => setSearchOpen((s) => !s)} aria-label="Search">
            <Icon name="search" size={21} />
          </button>
          <Link href="/checkout" className="relative rounded-xl p-2.5 hover:bg-white/10" aria-label="Cart / Checkout">
            <Icon name="cart" size={21} />
            {db && db.products[0]?.available && <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-accent-400 ring-2 ring-brand-800" />}
          </Link>

          {user ? (
            <div className="relative" ref={box}>
              <button onClick={() => setMenuOpen((m) => !m)} className="ml-1 flex items-center gap-2 rounded-xl p-1 hover:bg-white/10" aria-label="Account menu">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-500 text-sm font-bold text-white">{initials(user.name)}</span>
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-60 animate-fade-up overflow-hidden rounded-2xl bg-white text-slate-700 shadow-soft ring-1 ring-brand-100">
                  <div className="border-b border-brand-100 px-4 py-3">
                    <p className="truncate text-sm font-bold text-brand-900">{user.name}</p>
                    <p className="truncate text-xs text-slate-500">{user.email || user.phone}</p>
                  </div>
                  <Link href="/orders" onClick={() => setMenuOpen(false)} className="flex items-center gap-2.5 px-4 py-3 text-sm font-medium hover:bg-brand-50">
                    <Icon name="receipt" size={18} className="text-brand-600" /> My Orders
                  </Link>
                  <button onClick={logout} className="flex w-full items-center gap-2.5 px-4 py-3 text-left text-sm font-medium text-rose-600 hover:bg-rose-50">
                    <Icon name="logout" size={18} /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link href="/login" className="ml-1 rounded-xl bg-accent-500 px-4 py-2 text-sm font-bold text-white shadow-glow transition hover:bg-accent-600">
              Login
            </Link>
          )}
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-white/10 bg-brand-900/60 px-4 py-3 backdrop-blur sm:px-6">
          <div className="relative mx-auto max-w-2xl">
            <Icon name="search" size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search products..."
              className="w-full rounded-2xl border-0 bg-white py-3 pl-11 pr-4 text-sm text-slate-800 outline-none ring-2 ring-transparent focus:ring-accent-400"
            />
            {q.trim() && (
              <div className="absolute inset-x-0 top-full z-10 mt-2 overflow-hidden rounded-2xl bg-white text-slate-700 shadow-soft">
                {results.length === 0 ? (
                  <p className="px-4 py-3 text-sm text-slate-500">No products found for “{q}”.</p>
                ) : (
                  results.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => {
                        setSearchOpen(false);
                        setQ('');
                        router.push('/#product');
                      }}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-brand-50"
                    >
                      <img src={p.images[0]} alt="" className="h-12 w-12 rounded-xl object-cover" />
                      <span>
                        <span className="block text-sm font-bold text-brand-900">{p.name}</span>
                        <span className="block text-xs text-slate-500">৳{p.price.toLocaleString('en-US')}</span>
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {open && (
        <nav className="border-t border-white/10 bg-brand-900/70 px-4 pb-4 pt-2 backdrop-blur md:hidden">
          {NAV.map((n) => (
            <Link key={n.label} href={n.href} onClick={() => setOpen(false)} className="block rounded-xl px-3 py-3 text-[15px] font-semibold text-brand-100 hover:bg-white/10 hover:text-white">
              {n.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
