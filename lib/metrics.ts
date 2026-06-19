import type { CategoryId, Transaction, TxType, User } from "./types";
import { CATEGORY_MAP, type CategoryMeta } from "./constants";
import { addDaysISO } from "./format";

export interface Totals {
  ingresos: number;
  gastos: number;
  neto: number;
  /** Utilidad / ingresos (0..1). */
  margen: number;
}

export function totals(txs: Transaction[]): Totals {
  let ingresos = 0;
  let gastos = 0;
  for (const t of txs) {
    if (t.type === "ingreso") ingresos += t.amount;
    else gastos += t.amount;
  }
  const neto = ingresos - gastos;
  return { ingresos, gastos, neto, margen: ingresos > 0 ? neto / ingresos : 0 };
}

export function filterRange(
  txs: Transaction[],
  from: string,
  to: string,
): Transaction[] {
  return txs.filter((t) => t.date >= from && t.date <= to);
}

export interface CategorySlice {
  category: CategoryId;
  meta: CategoryMeta;
  total: number;
  count: number;
  pct: number;
}

export function byCategory(txs: Transaction[], type: TxType): CategorySlice[] {
  const map = new Map<CategoryId, { total: number; count: number }>();
  let grand = 0;
  for (const t of txs) {
    if (t.type !== type) continue;
    const cur = map.get(t.category) ?? { total: 0, count: 0 };
    cur.total += t.amount;
    cur.count += 1;
    map.set(t.category, cur);
    grand += t.amount;
  }
  return [...map.entries()]
    .map(([category, v]) => ({
      category,
      meta: CATEGORY_MAP[category],
      total: v.total,
      count: v.count,
      pct: grand > 0 ? v.total / grand : 0,
    }))
    .sort((a, b) => b.total - a.total);
}

export interface DayPoint {
  date: string;
  ingreso: number;
  gasto: number;
  neto: number;
}

/** Serie diaria continua (rellena días sin movimientos con ceros). */
export function dailySeries(
  txs: Transaction[],
  fromISO: string,
  toISO: string,
): DayPoint[] {
  const byDate = new Map<string, DayPoint>();
  for (let d = fromISO; d <= toISO; d = addDaysISO(d, 1)) {
    byDate.set(d, { date: d, ingreso: 0, gasto: 0, neto: 0 });
  }
  for (const t of txs) {
    const p = byDate.get(t.date);
    if (!p) continue;
    if (t.type === "ingreso") p.ingreso += t.amount;
    else p.gasto += t.amount;
    p.neto = p.ingreso - p.gasto;
  }
  return [...byDate.values()];
}

export interface MonthPoint {
  month: string; // YYYY-MM
  ingreso: number;
  gasto: number;
  neto: number;
}

export function monthlySeries(txs: Transaction[]): MonthPoint[] {
  const map = new Map<string, MonthPoint>();
  for (const t of txs) {
    const month = t.date.slice(0, 7);
    const p = map.get(month) ?? { month, ingreso: 0, gasto: 0, neto: 0 };
    if (t.type === "ingreso") p.ingreso += t.amount;
    else p.gasto += t.amount;
    p.neto = p.ingreso - p.gasto;
    map.set(month, p);
  }
  return [...map.values()].sort((a, b) => (a.month < b.month ? -1 : 1));
}

export interface DriverStat {
  user: User;
  ingresos: number;
  gastos: number;
  neto: number;
  /** Días distintos con recaudo. */
  dias: number;
}

export function byDriver(txs: Transaction[], users: User[]): DriverStat[] {
  const acc = new Map<string, { ingresos: number; gastos: number; dias: Set<string> }>();
  for (const t of txs) {
    const cur = acc.get(t.driverId) ?? { ingresos: 0, gastos: 0, dias: new Set<string>() };
    if (t.type === "ingreso") {
      cur.ingresos += t.amount;
      if (t.category === "recaudo") cur.dias.add(t.date);
    } else {
      cur.gastos += t.amount;
    }
    acc.set(t.driverId, cur);
  }
  const stats: DriverStat[] = [];
  for (const [driverId, v] of acc) {
    const user = users.find((u) => u.id === driverId);
    if (!user) continue;
    stats.push({
      user,
      ingresos: v.ingresos,
      gastos: v.gastos,
      neto: v.ingresos - v.gastos,
      dias: v.dias.size,
    });
  }
  return stats.sort((a, b) => b.ingresos - a.ingresos);
}

/** Días distintos con recaudo (días trabajados). */
export function workingDays(txs: Transaction[]): number {
  const set = new Set<string>();
  for (const t of txs) if (t.category === "recaudo") set.add(t.date);
  return set.size;
}

export function avgRecaudoPerDay(txs: Transaction[]): number {
  const dias = workingDays(txs);
  if (dias === 0) return 0;
  const totalRecaudo = txs
    .filter((t) => t.category === "recaudo")
    .reduce((s, t) => s + t.amount, 0);
  return totalRecaudo / dias;
}

export function bestWorstDay(points: DayPoint[]): {
  best?: DayPoint;
  worst?: DayPoint;
} {
  const active = points.filter((p) => p.ingreso > 0 || p.gasto > 0);
  if (active.length === 0) return {};
  let best = active[0];
  let worst = active[0];
  for (const p of active) {
    if (p.neto > best.neto) best = p;
    if (p.neto < worst.neto) worst = p;
  }
  return { best, worst };
}

/** Variación relativa entre dos valores (para comparativos). */
export function delta(current: number, previous: number): number | null {
  if (previous === 0) return null;
  return (current - previous) / Math.abs(previous);
}
