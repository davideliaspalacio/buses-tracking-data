import type { Transaction, User } from "./types";
import { CATEGORY_MAP } from "./constants";

function esc(value: string): string {
  const v = value.replace(/"/g, '""');
  return /[";\n]/.test(value) ? `"${v}"` : v;
}

/** Exporta a CSV con separador `;` (compatible con Excel en español). */
export function transactionsToCSV(txs: Transaction[], users: User[]): string {
  const name = (id: string) => users.find((u) => u.id === id)?.name ?? id;
  const header = ["Fecha", "Tipo", "Categoría", "Monto", "Nota", "Responsable"];
  const lines = [header.join(";")];
  for (const t of txs) {
    lines.push(
      [
        t.date,
        t.type === "ingreso" ? "Ingreso" : "Gasto",
        CATEGORY_MAP[t.category]?.label ?? t.category,
        String(t.amount),
        esc(t.note),
        esc(name(t.driverId)),
      ].join(";"),
    );
  }
  return lines.join("\n");
}

export function downloadCSV(filename: string, csv: string): void {
  // BOM para que Excel detecte UTF-8 (tildes correctas).
  const blob = new Blob(["﻿" + csv], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
