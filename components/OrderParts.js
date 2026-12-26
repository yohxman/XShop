'use client';

import Icon from './Icon';
import { StatusBadge } from './ui';
import { formatDate } from '@/lib/db';

const STEPS = ['Pending', 'Processing', 'Confirmed', 'Shipped', 'Delivered'];

// Horizontal progress tracker for an order's status.
export function OrderProgress({ status }) {
  if (status === 'Cancelled') {
    return (
      <div className="flex items-center gap-2 rounded-2xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 ring-1 ring-rose-200">
        <Icon name="xcircle" size={18} /> This order was cancelled.
      </div>
    );
  }
  const idx = STEPS.indexOf(status);
  return (
    <ol className="flex items-start">
      {STEPS.map((s, i) => {
        const done = i <= idx;
        return (
          <li key={s} className="relative flex flex-1 flex-col items-center text-center">
            {i > 0 && <span className={'absolute right-1/2 top-3.5 h-1 w-full -translate-y-1/2 ' + (i <= idx ? 'bg-brand-500' : 'bg-brand-100')} />}
            <span className={'relative z-10 flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ' + (done ? 'bg-brand-600 text-white' : 'bg-brand-100 text-brand-400')}>
              {done ? <Icon name="check" size={14} strokeWidth={3} /> : i + 1}
            </span>
            <span className={'mt-1.5 text-[10px] font-semibold sm:text-xs ' + (done ? 'text-brand-700' : 'text-slate-400')}>{s}</span>
          </li>
        );
      })}
    </ol>
  );
}

export function HistoryList({ history }) {
  return (
    <ul className="space-y-2.5">
      {[...history].reverse().map((h, i) => (
        <li key={i} className="flex items-center justify-between gap-3 text-sm">
          <span className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-brand-500" />
            <StatusBadge status={h.status} />
          </span>
          <span className="text-xs text-slate-500">{formatDate(h.at)}</span>
        </li>
      ))}
    </ul>
  );
}

export function InfoRow({ label, children }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2 text-sm">
      <span className="shrink-0 text-slate-500">{label}</span>
      <span className="text-right font-semibold text-slate-800">{children}</span>
    </div>
  );
}
