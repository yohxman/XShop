'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Icon from './Icon';
import Logo from './Logo';

// Purple header + white rounded sheet, modelled on the UI reference image.
export default function AuthShell({ title, subtitle, backHref, onBack, icon, children, tabs }) {
  const router = useRouter();
  const goBack = () => {
    if (onBack) onBack();
    else if (backHref) router.push(backHref);
    else router.back();
  };

  return (
    <div className="auth-bg relative min-h-screen overflow-hidden">
      {/* decorative shapes (as in the reference artwork) */}
      <div className="pointer-events-none absolute -left-24 top-28 h-64 w-64 rounded-full border-[18px] border-white/5" />
      <div className="pointer-events-none absolute -right-16 top-10 h-56 w-56 rounded-full border-[14px] border-white/5" />
      <div className="pointer-events-none absolute right-8 top-44 h-3 w-16 rotate-[-25deg] rounded-full bg-white/10" />
      <div className="pointer-events-none absolute left-10 top-64 h-3 w-10 rotate-[-25deg] rounded-full bg-accent-400/40" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-md flex-col sm:min-h-0 sm:py-10">
        <div className="relative px-6 pb-9 pt-6 text-white">
          <div className="flex items-center justify-between">
            <button
              onClick={goBack}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur transition hover:bg-white/25"
              aria-label="Go back"
            >
              <Icon name="arrowLeft" size={20} />
            </button>
            <Link href="/" aria-label="XShop home">
              <Logo size={36} />
            </Link>
          </div>
          <div className="mt-7 flex items-end justify-between gap-4">
            <div>
              <h1 className="text-[28px] font-extrabold leading-tight tracking-tight">{title}</h1>
              {subtitle && <p className="mt-1.5 max-w-[260px] text-sm text-brand-100">{subtitle}</p>}
            </div>
            {icon && (
              <span className="flex h-16 w-16 shrink-0 animate-floaty items-center justify-center rounded-2xl bg-white/15 backdrop-blur">
                <Icon name={icon} size={32} className="text-accent-400" />
              </span>
            )}
          </div>
          {/* amber arc like the reference */}
          <span className="pointer-events-none absolute -bottom-[2px] left-0 right-0 h-8 overflow-hidden">
            <span className="absolute -bottom-10 -left-10 h-24 w-[130%] rounded-[50%] border-t-[5px] border-accent-500" />
          </span>
        </div>

        <div className="flex-1 rounded-t-[2rem] bg-white px-6 pb-10 pt-7 shadow-2xl sm:flex-none sm:rounded-b-[2rem] sm:pb-8">
          {tabs}
          {children}
        </div>
      </div>
    </div>
  );
}

export function AuthTabs({ active }) {
  const base = 'flex-1 rounded-xl py-2.5 text-center text-sm font-bold transition';
  return (
    <div className="mb-6 flex rounded-2xl bg-brand-50 p-1">
      <Link href="/login" className={base + (active === 'login' ? ' bg-white text-brand-700 shadow-card' : ' text-slate-500 hover:text-brand-600')}>
        Login
      </Link>
      <Link href="/signup" className={base + (active === 'signup' ? ' bg-white text-brand-700 shadow-card' : ' text-slate-500 hover:text-brand-600')}>
        Sign Up
      </Link>
    </div>
  );
}
