import { formatCOP, formatDate, parseISODate } from "@/lib/format";
import type { DayPoint } from "@/lib/metrics";
import { cn } from "@/lib/utils";

/** Barras diarias pareadas: ingreso (verde) vs gasto (rojo). */
export function TrendBars({
  data,
  height = 150,
  className,
}: {
  data: DayPoint[];
  height?: number;
  className?: string;
}) {
  const max = Math.max(1, ...data.map((d) => Math.max(d.ingreso, d.gasto)));

  return (
    <div className={className}>
      <div className="mb-3 flex items-center gap-4 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-income" /> Ingresos
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-expense" /> Gastos
        </span>
        <span className="ml-auto tabular">Máx {formatCOP(max, { compact: true })}</span>
      </div>
      <div className="flex items-end gap-[3px]" style={{ height }}>
        {data.map((d, i) => (
          <div
            key={d.date}
            className="group relative flex h-full flex-1 items-end justify-center gap-[2px]"
          >
            <div
              title={`${formatDate(d.date, "weekday")} · Ingresos ${formatCOP(d.ingreso)}`}
              className="w-1/2 origin-bottom rounded-t-sm bg-income/85 transition group-hover:bg-income"
              style={{
                height: `${(d.ingreso / max) * 100}%`,
                animation: "growBar .4s ease-out both",
                animationDelay: `${i * 12}ms`,
              }}
            />
            <div
              title={`${formatDate(d.date, "weekday")} · Gastos ${formatCOP(d.gasto)}`}
              className="w-1/2 origin-bottom rounded-t-sm bg-expense/80 transition group-hover:bg-expense"
              style={{
                height: `${(d.gasto / max) * 100}%`,
                animation: "growBar .4s ease-out both",
                animationDelay: `${i * 12 + 60}ms`,
              }}
            />
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex gap-[3px]">
        {data.map((d, i) => (
          <span
            key={d.date}
            className={cn(
              "flex-1 text-center text-[9px] leading-none text-muted-foreground tabular",
              data.length > 16 && i % 2 === 1 && "opacity-0",
            )}
          >
            {parseISODate(d.date).getDate()}
          </span>
        ))}
      </div>
    </div>
  );
}
