// Reads a ?query parameter on the client (avoids useSearchParams + Suspense requirements).
export function getQueryParam(name) {
  if (typeof window === 'undefined') return null;
  return new URLSearchParams(window.location.search).get(name);
}

// Only allow internal redirects like "/checkout" (prevents open redirects).
export function safeNext(next, fallback = '/') {
  if (typeof next === 'string' && next.startsWith('/') && !next.startsWith('//')) return next;
  return fallback;
}

export function initials(name = '') {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase() || '')
      .join('') || 'U'
  );
}

export function cx(...a) {
  return a.filter(Boolean).join(' ');
}
