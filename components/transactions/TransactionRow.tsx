import type { Transaction } from "@/lib/types";
import { CATEGORY_MAP } from "@/lib/constants";
import { formatCOP, relativeDay } from "@/lib/format";
import { cn } from "@/lib/utils";

export function TransactionRow({
  tx,
  driverName,
  showDate = false,
  onClick,
}: {
  tx: Transaction;
  driverName?: string;
  showDate?: boolean;
  onClick?: () => void;
}) {
  const meta = CATEGORY_MAP[tx.category];
  const bits: string[] = [];
  if (showDate) bits.push(relativeDay(tx.date));
  if (tx.note) bits.push(tx.note);
  else if (driverName) bits.push(driverName);

  const content = (
    <>
      <span
        className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-lg"
        style={{ background: `${meta.color}1f` }}
        aria-hidden
      >
        {meta.emoji}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{meta.label}</p>
        {bits.length > 0 && (
          <p className="truncate text-xs text-muted-foreground">
            {bits.join(" · ")}
          </p>
        )}
      </div>
      <p
        className={cn(
          "shrink-0 text-sm font-bold tabular",
          tx.type === "ingreso" ? "text-income" : "text-expense",
        )}
      >
        {tx.type === "ingreso" ? "+" : "−"}
        {formatCOP(tx.amount)}
      </p>
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition hover:bg-muted"
      >
        {content}
      </button>
    );
  }

  return <div className="flex items-center gap-3 px-2 py-2">{content}</div>;
}
