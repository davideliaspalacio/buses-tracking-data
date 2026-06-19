import { cn } from "@/lib/utils";

export interface BarItem {
  label: string;
  value: number;
  color: string;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
}

/** Lista de barras horizontales (desglose por categoría / por conductor). */
export function BarRow({
  items,
  format,
  className,
}: {
  items: BarItem[];
  format: (value: number) => string;
  className?: string;
}) {
  const max = Math.max(1, ...items.map((i) => i.value));

  return (
    <div className={cn("space-y-3", className)}>
      {items.map((item, idx) => (
        <div key={idx}>
          <div className="flex items-center justify-between gap-2 text-sm">
            <span className="flex min-w-0 items-center gap-1.5">
              {item.leading}
              <span className="truncate font-medium">{item.label}</span>
            </span>
            <span className="shrink-0 font-semibold tabular">
              {item.trailing ?? format(item.value)}
            </span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full transition-[width] duration-500"
              style={{ width: `${(item.value / max) * 100}%`, background: item.color }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
