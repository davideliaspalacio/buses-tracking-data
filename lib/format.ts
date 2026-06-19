// Formateo de moneda y fechas para Colombia (COP, es-CO).

const copFormatter = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat("es-CO");

/** Formatea un monto en pesos colombianos. `compact` abrevia (ej. $1,2M). */
export function formatCOP(amount: number, opts?: { compact?: boolean }): string {
  const value = Math.round(amount);
  if (opts?.compact) {
    const abs = Math.abs(value);
    const sign = value < 0 ? "-" : "";
    if (abs >= 1_000_000) {
      return `${sign}$${(abs / 1_000_000).toFixed(abs >= 10_000_000 ? 0 : 1).replace(".", ",")}M`;
    }
    if (abs >= 1_000) {
      return `${sign}$${Math.round(abs / 1_000)}k`;
    }
  }
  return copFormatter.format(value);
}

export function formatNumber(n: number): string {
  return numberFormatter.format(n);
}

export function formatPercent(ratio: number, digits = 0): string {
  return `${(ratio * 100).toFixed(digits).replace(".", ",")}%`;
}

/* ----------------------- Helpers de fecha (YYYY-MM-DD) ---------------------- */

/** Parsea una fecha YYYY-MM-DD como fecha local (evita corrimientos de zona). */
export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function todayISO(): string {
  return toISODate(new Date());
}

/** Suma (o resta) días a una fecha ISO y devuelve ISO. */
export function addDaysISO(iso: string, days: number): string {
  const d = parseISODate(iso);
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

export function startOfMonthISO(iso: string): string {
  const d = parseISODate(iso);
  return toISODate(new Date(d.getFullYear(), d.getMonth(), 1));
}

export function endOfMonthISO(iso: string): string {
  const d = parseISODate(iso);
  return toISODate(new Date(d.getFullYear(), d.getMonth() + 1, 0));
}

const dateShort = new Intl.DateTimeFormat("es-CO", { day: "2-digit", month: "short" });
const dateLong = new Intl.DateTimeFormat("es-CO", {
  day: "numeric",
  month: "long",
  year: "numeric",
});
const dateWeekday = new Intl.DateTimeFormat("es-CO", {
  weekday: "short",
  day: "numeric",
  month: "short",
});
const monthLabel = new Intl.DateTimeFormat("es-CO", { month: "short", year: "2-digit" });

export function formatDate(
  iso: string,
  style: "short" | "long" | "weekday" = "short",
): string {
  const d = parseISODate(iso);
  if (style === "long") return dateLong.format(d);
  if (style === "weekday") return cap(dateWeekday.format(d));
  return cap(dateShort.format(d));
}

export function formatMonth(iso: string): string {
  return cap(monthLabel.format(parseISODate(iso)));
}

/** "hoy", "ayer" o la fecha corta. */
export function relativeDay(iso: string): string {
  const t = todayISO();
  if (iso === t) return "Hoy";
  if (iso === addDaysISO(t, -1)) return "Ayer";
  return formatDate(iso, "weekday");
}

function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
