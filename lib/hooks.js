'use client';

import { useEffect, useState, useCallback } from 'react';
import { getDB, getSessionUser, getAdminSession, DB_EVENT } from './db';

// Re-reads the demo database whenever it changes (this tab or another tab).
export function useDB() {
  const [db, setDb] = useState(null);
  useEffect(() => {
    const refresh = () => setDb({ ...getDB() });
    refresh();
    window.addEventListener(DB_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(DB_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);
  return db;
}

// Customer session. `ready` is false until the first client-side read finishes.
export function useCustomer() {
  const [state, setState] = useState({ ready: false, user: null });
  useEffect(() => {
    const refresh = () => setState({ ready: true, user: getSessionUser() });
    refresh();
    window.addEventListener(DB_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(DB_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);
  return state;
}

// Admin session (completely separate from the customer session).
export function useAdmin() {
  const [state, setState] = useState({ ready: false, admin: null });
  useEffect(() => {
    const refresh = () => setState({ ready: true, admin: getAdminSession() });
    refresh();
    window.addEventListener(DB_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(DB_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);
  return state;
}

// Simple countdown (seconds). Returns [secondsLeft, restart]
export function useCountdown(initial) {
  const [left, setLeft] = useState(initial);
  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  const restart = useCallback((n) => setLeft(n), []);
  return [left, restart];
}
