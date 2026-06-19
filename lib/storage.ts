// Acceso seguro a localStorage (no rompe en SSR ni con JSON inválido).

const isBrowser = typeof window !== "undefined";

export const STORAGE_KEYS = {
  transactions: "bg.transactions.v1",
  buses: "bg.buses.v1",
  users: "bg.users.v1",
  session: "bg.session.v1",
  seeded: "bg.seeded.v1",
} as const;

export function readJSON<T>(key: string, fallback: T): T {
  if (!isBrowser) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJSON<T>(key: string, value: T): void {
  if (!isBrowser) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // cuota llena o modo privado: lo ignoramos silenciosamente
  }
}

export function readString(key: string): string | null {
  if (!isBrowser) return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeString(key: string, value: string): void {
  if (!isBrowser) return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* noop */
  }
}

export function removeKey(key: string): void {
  if (!isBrowser) return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* noop */
  }
}
