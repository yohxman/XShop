'use client';

import { useRef } from 'react';
import { cx } from '@/lib/utils';

// Six separate boxes that behave like one field (typing, backspace, arrows, paste).
export default function OtpInput({ value, onChange, length = 6, error = false, autoFocus = true }) {
  const refs = useRef([]);
  const focus = (i) => {
    const el = refs.current[Math.max(0, Math.min(length - 1, i))];
    if (el) el.focus();
  };

  const onInput = (i, e) => {
    const digit = e.target.value.replace(/\D/g, '').slice(-1);
    if (!digit) return;
    const pos = Math.min(i, value.length);
    const next = (value.slice(0, pos) + digit + value.slice(pos + 1)).slice(0, length);
    onChange(next);
    focus(pos + 1);
  };

  const onKeyDown = (i, e) => {
    if (e.key === 'Backspace') {
      e.preventDefault();
      if (value[i]) {
        onChange(value.slice(0, i) + value.slice(i + 1));
      } else if (i > 0) {
        onChange(value.slice(0, i - 1) + value.slice(i));
        focus(i - 1);
      }
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      focus(i - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      focus(i + 1);
    }
  };

  const onPaste = (e) => {
    const text = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, length);
    if (!text) return;
    e.preventDefault();
    onChange(text);
    focus(text.length >= length ? length - 1 : text.length);
  };

  return (
    <div className={cx('flex justify-center gap-2.5 sm:gap-3', error && 'animate-shake')}>
      {Array.from({ length }, (_, i) => {
        const filled = !!value[i];
        return (
          <input
            key={i}
            ref={(el) => (refs.current[i] = el)}
            value={value[i] || ''}
            onChange={(e) => onInput(i, e)}
            onKeyDown={(e) => onKeyDown(i, e)}
            onPaste={onPaste}
            onFocus={(e) => e.target.select()}
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete={i === 0 ? 'one-time-code' : 'off'}
            autoFocus={autoFocus && i === 0}
            aria-label={'Digit ' + (i + 1)}
            className={cx(
              'h-14 w-11 rounded-xl border-2 bg-white text-center text-xl font-bold outline-none transition sm:h-16 sm:w-12',
              error
                ? 'border-rose-400 text-rose-600'
                : filled
                ? 'border-brand-500 bg-brand-50 text-brand-700'
                : 'border-slate-200 text-slate-800 focus:border-brand-500 focus:ring-4 focus:ring-brand-100'
            )}
          />
        );
      })}
    </div>
  );
}
