export function LogoMark({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <linearGradient id="xsg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#9a68f0" />
          <stop offset="1" stopColor="#5120a1" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="14" fill="url(#xsg)" />
      <path d="M19.5 19v-2.5a4.5 4.5 0 0 1 9 0V19" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M14.5 19h19l-1.5 16.2a2 2 0 0 1-2 1.8H18a2 2 0 0 1-2-1.8L14.5 19Z" fill="#fff" />
      <path d="m20.5 25 7 8m0-8-7 8" stroke="#f5a02a" strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  );
}

export default function Logo({ size = 40, tagline = false, dark = false, className = '' }) {
  return (
    <span className={'inline-flex items-center gap-2.5 ' + className}>
      <LogoMark size={size} />
      <span className="leading-none">
        <span className={'block text-[22px] font-extrabold tracking-tight ' + (dark ? 'text-brand-900' : 'text-white')}>
          X<span className="text-accent-400">Shop</span>
        </span>
        {tagline && (
          <span className={'mt-1 block text-[11px] font-medium tracking-wide ' + (dark ? 'text-slate-500' : 'text-brand-200')}>
            Shop Smart, Live Better
          </span>
        )}
      </span>
    </span>
  );
}
