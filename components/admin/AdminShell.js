'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Icon from '../Icon';
import Logo from '../Logo';
import { PageLoader } from '../ui';
import { useToast } from '../Toast';
import { useAdmin, useDB } from '@/lib/hooks';
import { adminLogout } from '@/lib/db';
import { initials } from '@/lib/utils';

const NAV = [
  { href: '/admin', label: 'Dashboard', icon: 'dashboard' },
  { href: '/admin/orders', label: 'Orders', icon: 'receipt', badge: 'orders' },
  { href: '/admin/products', label: 'Products', icon: 'box' },
  { href: '/admin/customers', label: 'Users / Customers', icon: 'users' },
  { href: '/admin/payments', label: 'Payments', icon: 'card', badge: 'payments' },
  { href: '/admin/payment-settings', label: 'Payment Settings', icon: 'wallet' },
  { href: '/admin/settings', label: 'General Settings', icon: 'sliders' },
];

// Wraps every /admin page. /admin/login is rendered without the shell or the guard.
export default function AdminShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();
  const db = useDB();
  const { ready, admin } = useAdmin();
  const [open, setOpen] = useState(false);

  const isLogin = pathname === '/admin/login';

  useEffect(() => {
    if (!isLogin && ready && !admin) router.replace('/admin/login');
  }, [isLogin, ready, admin, router]);

  useEffect(() => setOpen(false), [pathname]);

  if (isLogin) return children;
  if (!ready || !admin || !db) return <div className="min-h-screen bg-brand-50"><PageLoader /></div>;

  const badges = {
    orders: db.orders.filter((o) => o.status === 'Pending').length,
    payments: db.payments.filter((p) => p.status === 'Pending').length,
  };
  const current = NAV.find((n) => (n.href === '/admin' ? pathname === '/admin' : pathname.startsWith(n.href)));

  const logout = () => {
    adminLogout();
    toast('Admin logged out.', 'info');
    router.push('/admin/login');
  };

  const sidebar = (
    <div className="flex h-full flex-col bg-gradient-to-b from-brand-800 via-brand-900 to-brand-950 text-brand-100">
      <div className="flex h-16 items-center px-5">
        <Link href="/admin"><Logo size={34} /></Link>
        <span className="ml-2 rounded-lg bg-accent-500 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-white">Admin</span>
      </div>
      <nav className="scroll-thin flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {NAV.map((n) => {
          const active = current?.href === n.href;
          const count = n.badge ? badges[n.badge] : 0;
          return (
            <Link
              key={n.href}
              href={n.href}
              className={'flex items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-semibold transition ' + (active ? 'bg-white text-brand-800 shadow-card' : 'hover:bg-white/10 hover:text-white')}
            >
              <Icon name={n.icon} size={19} className={active ? 'text-brand-600' : ''} />
              <span className="flex-1">{n.label}</span>
              {count > 0 && <span className={'rounded-full px-2 py-0.5 text-[11px] font-extrabold ' + (active ? 'bg-accent-500 text-white' : 'bg-accent-500 text-white')}>{count}</span>}
            </Link>
          );
        })}
        <button onClick={logout} className="mt-2 flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-left text-sm font-semibold text-rose-200 transition hover:bg-rose-500/20 hover:text-white">
          <Icon name="logout" size={19} /> Logout
        </button>
      </nav>
      <div className="border-t border-white/10 p-4">
        <Link href="/" className="flex items-center justify-center gap-2 rounded-2xl bg-white/10 px-3 py-2.5 text-sm font-semibold hover:bg-white/20">
          <Icon name="externalLink" size={16} /> View store
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-brand-50">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">{sidebar}</aside>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-brand-950/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 animate-fade-up shadow-2xl">{sidebar}</div>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-brand-100 bg-white/90 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button className="rounded-xl p-2 text-brand-700 hover:bg-brand-50 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
              <Icon name="menu" size={22} />
            </button>
            <h1 className="text-lg font-extrabold text-brand-900">{current?.label || 'Admin'}</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800 sm:inline">DEMO MODE</span>
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-sm font-bold text-white">{initials(admin.name)}</span>
              <span className="hidden leading-tight sm:block">
                <span className="block text-sm font-bold text-brand-900">{admin.name}</span>
                <span className="block text-xs text-slate-500">{admin.role}</span>
              </span>
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-7xl p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
