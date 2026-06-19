"use client";

import { useMemo, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useData } from "@/components/providers/DataProvider";
import { Avatar, Card, EmptyState, SectionTitle, StatCard } from "@/components/ui/Card";
import { Segmented } from "@/components/ui/Field";
import { BarRow } from "@/components/charts/BarRow";
import {
  IconArrowDown,
  IconArrowUp,
  IconCalendar,
  IconChart,
  IconSpark,
  IconTrendDown,
  IconTrendUp,
  IconWallet,
} from "@/components/ui/icons";
import {
  addDaysISO,
  endOfMonthISO,
  formatCOP,
  formatDate,
  formatMonth,
  formatPercent,
  startOfMonthISO,
  todayISO,
} from "@/lib/format";
import {
  avgRecaudoPerDay,
  bestWorstDay,
  byCategory,
  byDriver,
  dailySeries,
  filterRange,
  monthlySeries,
  totals,
  workingDays,
} from "@/lib/metrics";
import { cn } from "@/lib/utils";

type Period = "mes" | "mes_ant" | "3m" | "todo";

const minISO = (a: string, b: string) => (a < b ? a : b);

function Delta({
  current,
  previous,
  goodWhenUp,
}: {
  current: number;
  previous: number;
  goodWhenUp: boolean;
}) {
  if (previous === 0) {
    return <span className="text-xs text-muted-foreground">— sin comparativo</span>;
  }
  const d = (current - previous) / Math.abs(previous);
  const up = d >= 0;
  const good = up === goodWhenUp;
  return (
    <span className="flex items-center gap-1 text-xs">
      <span
        className={cn(
          "inline-flex items-center gap-0.5 font-semibold",
          good ? "text-income" : "text-expense",
        )}
      >
        {up ? (
          <IconTrendUp className="h-3.5 w-3.5" />
        ) : (
          <IconTrendDown className="h-3.5 w-3.5" />
        )}
        {formatPercent(Math.abs(d))}
      </span>
      <span className="text-muted-foreground">vs ant.</span>
    </span>
  );
}

export function Metricas() {
  const { users } = useAuth();
  const { transactions } = useData();
  const [period, setPeriod] = useState<Period>("mes");

  const m = useMemo(() => {
    const today = todayISO();
    let from = "1970-01-01";
    let to = today;
    let prevFrom: string | null = null;
    let prevTo: string | null = null;

    if (period === "mes") {
      from = startOfMonthISO(today);
      to = today;
      const dayN = new Date().getDate();
      prevFrom = startOfMonthISO(addDaysISO(from, -1));
      prevTo = minISO(addDaysISO(prevFrom, dayN - 1), endOfMonthISO(prevFrom));
    } else if (period === "mes_ant") {
      const lastAnchor = addDaysISO(startOfMonthISO(today), -1);
      from = startOfMonthISO(lastAnchor);
      to = endOfMonthISO(lastAnchor);
      const beforeAnchor = addDaysISO(from, -1);
      prevFrom = startOfMonthISO(beforeAnchor);
      prevTo = endOfMonthISO(beforeAnchor);
    } else if (period === "3m") {
      from = addDaysISO(today, -89);
      to = today;
      prevTo = addDaysISO(from, -1);
      prevFrom = addDaysISO(prevTo, -89);
    }

    const tx = filterRange(transactions, from, to);
    const prev =
      prevFrom && prevTo ? totals(filterRange(transactions, prevFrom, prevTo)) : null;
    const series = dailySeries(tx, from === "1970-01-01" ? to : from, to);
    const { best, worst } = bestWorstDay(series);

    return {
      tx,
      t: totals(tx),
      prev,
      gastos: byCategory(tx, "gasto"),
      drivers: byDriver(tx, users),
      dias: workingDays(tx),
      avg: avgRecaudoPerDay(tx),
      best,
      worst,
      months: monthlySeries(transactions).slice(-6).reverse(),
    };
  }, [transactions, users, period]);

  if (transactions.length === 0) {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-extrabold tracking-tight">Métricas</h1>
        <EmptyState
          icon={<IconChart className="h-6 w-6" />}
          title="Sin datos para analizar"
          subtitle="Registra movimientos para ver las métricas del negocio."
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-extrabold tracking-tight">Métricas</h1>
        <p className="text-sm text-muted-foreground">
          Analiza el rendimiento del bus
        </p>
      </div>

      <Segmented
        value={period}
        onChange={setPeriod}
        options={[
          { value: "mes", label: "Este mes" },
          { value: "mes_ant", label: "Mes pasado" },
          { value: "3m", label: "90 días" },
          { value: "todo", label: "Todo" },
        ]}
      />

      {/* KPIs con comparativo */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard
          label="Ingresos"
          value={formatCOP(m.t.ingresos, { compact: true })}
          tone="income"
          icon={<IconArrowUp className="h-4 w-4" />}
          hint={m.prev && <Delta current={m.t.ingresos} previous={m.prev.ingresos} goodWhenUp />}
        />
        <StatCard
          label="Gastos"
          value={formatCOP(m.t.gastos, { compact: true })}
          tone="expense"
          icon={<IconArrowDown className="h-4 w-4" />}
          hint={m.prev && <Delta current={m.t.gastos} previous={m.prev.gastos} goodWhenUp={false} />}
        />
        <StatCard
          label="Utilidad"
          value={formatCOP(m.t.neto, { compact: true })}
          tone={m.t.neto >= 0 ? "income" : "expense"}
          icon={<IconWallet className="h-4 w-4" />}
          hint={m.prev && <Delta current={m.t.neto} previous={m.prev.neto} goodWhenUp />}
        />
        <StatCard
          label="Margen"
          value={formatPercent(m.t.margen)}
          tone="primary"
          hint={<span className="text-xs text-muted-foreground">utilidad / ingresos</span>}
        />
      </div>

      {/* Operación */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard
          label="Días trabajados"
          value={String(m.dias)}
          icon={<IconCalendar className="h-4 w-4" />}
        />
        <StatCard
          label="Recaudo / día"
          value={formatCOP(m.avg, { compact: true })}
          tone="income"
          icon={<IconSpark className="h-4 w-4" />}
        />
        <StatCard
          label="Mejor día"
          value={m.best ? formatCOP(m.best.neto, { compact: true }) : "—"}
          tone="income"
          hint={m.best && <span className="text-xs text-muted-foreground">{formatDate(m.best.date, "weekday")}</span>}
        />
        <StatCard
          label="Día más flojo"
          value={m.worst ? formatCOP(m.worst.neto, { compact: true }) : "—"}
          tone={m.worst && m.worst.neto < 0 ? "expense" : "neutral"}
          hint={m.worst && <span className="text-xs text-muted-foreground">{formatDate(m.worst.date, "weekday")}</span>}
        />
      </div>

      {/* Resultado por mes */}
      <Card className="p-4">
        <SectionTitle title="Resultado por mes" subtitle="Últimos meses" className="mb-3" />
        <div className="space-y-1">
          <div className="grid grid-cols-[1fr_auto_auto_auto] gap-3 px-1 pb-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            <span>Mes</span>
            <span className="text-right">Ingresos</span>
            <span className="text-right">Gastos</span>
            <span className="text-right">Utilidad</span>
          </div>
          {m.months.map((row) => (
            <div
              key={row.month}
              className="grid grid-cols-[1fr_auto_auto_auto] items-center gap-3 rounded-lg px-1 py-1.5 text-sm odd:bg-muted/40"
            >
              <span className="font-semibold capitalize">
                {formatMonth(`${row.month}-01`)}
              </span>
              <span className="text-right tabular text-income">
                {formatCOP(row.ingreso, { compact: true })}
              </span>
              <span className="text-right tabular text-expense">
                {formatCOP(row.gasto, { compact: true })}
              </span>
              <span
                className={cn(
                  "text-right font-bold tabular",
                  row.neto >= 0 ? "text-income" : "text-expense",
                )}
              >
                {formatCOP(row.neto, { compact: true })}
              </span>
            </div>
          ))}
        </div>
      </Card>

      {/* Gastos por categoría */}
      <Card className="p-4">
        <SectionTitle title="Gastos por categoría" className="mb-3" />
        {m.gastos.length > 0 ? (
          <BarRow
            format={(v) => formatCOP(v, { compact: true })}
            items={m.gastos.map((g) => ({
              label: g.meta.label,
              value: g.total,
              color: g.meta.color,
              leading: <span aria-hidden>{g.meta.emoji}</span>,
              trailing: (
                <span className="tabular">
                  {formatCOP(g.total, { compact: true })}
                  <span className="ml-1 text-xs font-normal text-muted-foreground">
                    {formatPercent(g.pct)}
                  </span>
                </span>
              ),
            }))}
          />
        ) : (
          <p className="text-sm text-muted-foreground">Sin gastos en el periodo.</p>
        )}
      </Card>

      {/* Por conductor */}
      {m.drivers.length > 0 && (
        <Card className="p-4">
          <SectionTitle title="Por conductor" subtitle="Aporte de cada uno" className="mb-3" />
          <div className="space-y-3">
            {m.drivers.map((d) => (
              <div
                key={d.user.id}
                className="flex items-center gap-3 rounded-xl border border-border p-3"
              >
                <Avatar name={d.user.name} color={d.user.color} size={40} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{d.user.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {d.dias} día{d.dias === 1 ? "" : "s"} con recaudo
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold tabular text-income">
                    {formatCOP(d.ingresos, { compact: true })}
                  </p>
                  <p className="text-xs text-muted-foreground tabular">
                    gastos {formatCOP(d.gastos, { compact: true })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
