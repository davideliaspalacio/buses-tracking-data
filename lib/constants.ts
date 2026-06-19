import type { CategoryId, TxType } from "./types";

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  type: TxType;
  emoji: string;
  /** Color hex para gráficas. */
  color: string;
}

export const CATEGORIES: CategoryMeta[] = [
  { id: "recaudo", label: "Recaudo", type: "ingreso", emoji: "🎟️", color: "#059669" },
  { id: "otros_ingresos", label: "Otros ingresos", type: "ingreso", emoji: "💵", color: "#10b981" },
  { id: "combustible", label: "Combustible", type: "gasto", emoji: "⛽", color: "#e11d48" },
  { id: "peajes", label: "Peajes", type: "gasto", emoji: "🛣️", color: "#fb7185" },
  { id: "mantenimiento", label: "Mantenimiento", type: "gasto", emoji: "🔧", color: "#f97316" },
  { id: "repuestos", label: "Repuestos", type: "gasto", emoji: "⚙️", color: "#f59e0b" },
  { id: "salario", label: "Salario conductor", type: "gasto", emoji: "👤", color: "#8b5cf6" },
  { id: "seguro", label: "Seguro (SOAT)", type: "gasto", emoji: "🛡️", color: "#6366f1" },
  { id: "impuestos", label: "Impuestos", type: "gasto", emoji: "🏛️", color: "#0ea5e9" },
  { id: "lavado", label: "Lavado", type: "gasto", emoji: "🧼", color: "#14b8a6" },
  { id: "multas", label: "Multas", type: "gasto", emoji: "🚨", color: "#ef4444" },
  { id: "otros_gastos", label: "Otros gastos", type: "gasto", emoji: "📦", color: "#94a3b8" },
];

export const CATEGORY_MAP: Record<CategoryId, CategoryMeta> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c]),
) as Record<CategoryId, CategoryMeta>;

export const INCOME_CATEGORIES = CATEGORIES.filter((c) => c.type === "ingreso");
export const EXPENSE_CATEGORIES = CATEGORIES.filter((c) => c.type === "gasto");

export function categoryLabel(id: CategoryId): string {
  return CATEGORY_MAP[id]?.label ?? id;
}
