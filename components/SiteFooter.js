'use client';

import Link from 'next/link';
import Logo from './Logo';
import Icon from './Icon';
import { useDB } from '@/lib/hooks';

export default function SiteFooter() {
  const db = useDB();
  const s = db?.settings;
  return (
    <footer id="support" className="mt-16 bg-brand-950 text-brand-100">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <Logo size={38} tagline />
          <p className="mt-4 max-w-xs text-sm text-brand-200/80">
            A modern, mobile-first store. This is a DEMO website - no real orders, payments or SMS/e-mail are processed.
          </p>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-bold uppercase tracking-wide text-white">Quick links</h4>
          <ul className="space-y-2 text-sm">
            <li><Link className="hover:text-white" href="/">Home</Link></li>
            <li><Link className="hover:text-white" href="/orders">My Orders</Link></li>
            <li><Link className="hover:text-white" href="/login">Login</Link></li>
            <li><Link className="hover:text-white" href="/signup">Create account</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-bold uppercase tracking-wide text-white">Support</h4>
          <ul className="space-y-2 text-sm">
            <li className="flex items-center gap-2"><Icon name="headset" size={16} className="text-accent-400" /> {s?.supportPhone || '+880 1700-000000'}</li>
            <li className="flex items-center gap-2"><Icon name="mail" size={16} className="text-accent-400" /> {s?.supportEmail || 'support@xshop.demo'}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-brand-300">
        © 2026 XShop (demo) · Shop Smart, Live Better ·{' '}
        <Link href="/admin" className="underline-offset-2 hover:text-white hover:underline">Admin Panel (demo)</Link>
      </div>
    </footer>
  );
}
