// ============================================================================
// BreatheSafe - Client Session & Demo Account Persistence Helpers
// ============================================================================

import type { SessionUser } from '@/types';

export const DEMO_SESSION_STORAGE_KEY = 'breathesafe_demo_user';
export const AUTH_CHANGE_EVENT = 'breathesafe_auth_change';

export const DEMO_ACCOUNT = {
  name: 'Alex & Jordan (Demo Family)',
  email: 'demo@breathesafe.org',
  password: 'DemoPassword123!',
} as const;

function parseSessionPayload(raw: string | null): SessionUser | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<SessionUser>;
    if (typeof parsed.name === 'string' && typeof parsed.email === 'string') {
      return { name: parsed.name, email: parsed.email };
    }
    return null;
  } catch (parseErr) {
    console.warn('[AuthSession] Invalid stored session JSON ignored:', parseErr);
    return null;
  }
}

/**
 * Reads the persisted demo family session from localStorage or cookie fallback.
 */
export function getDemoSession(): SessionUser | null {
  if (typeof window === 'undefined') return null;

  try {
    const fromStorage = parseSessionPayload(
      localStorage.getItem(DEMO_SESSION_STORAGE_KEY)
    );
    if (fromStorage) return fromStorage;
  } catch (storageErr) {
    console.warn('[AuthSession] localStorage read failed:', storageErr);
  }

  try {
    const cookieMatch = document.cookie.match(
      new RegExp(`${DEMO_SESSION_STORAGE_KEY}=([^;]+)`)
    );
    if (cookieMatch?.[1]) {
      return parseSessionPayload(decodeURIComponent(cookieMatch[1]));
    }
  } catch (cookieErr) {
    console.warn('[AuthSession] Cookie read failed:', cookieErr);
  }

  return null;
}

/**
 * Persists a demo family session to localStorage and cookies and notifies listeners.
 */
export function setDemoSession(user: SessionUser = {
  name: DEMO_ACCOUNT.name,
  email: DEMO_ACCOUNT.email,
}): void {
  if (typeof window === 'undefined') return;
  const serialized = JSON.stringify(user);

  try {
    localStorage.setItem(DEMO_SESSION_STORAGE_KEY, serialized);
  } catch (storageErr) {
    console.warn('[AuthSession] Failed to persist demo session in storage:', storageErr);
  }

  document.cookie = `${DEMO_SESSION_STORAGE_KEY}=${encodeURIComponent(
    serialized
  )}; path=/; max-age=604800; SameSite=Lax`;
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

/**
 * Clears the local demo session and broadcasts the change across components.
 */
export function clearDemoSession(): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.removeItem(DEMO_SESSION_STORAGE_KEY);
  } catch (storageErr) {
    console.warn('[AuthSession] Failed to clear demo session from storage:', storageErr);
  }

  document.cookie = `${DEMO_SESSION_STORAGE_KEY}=; path=/; max-age=0; SameSite=Lax`;
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}
