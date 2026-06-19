"use client";

import { useMemo } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useData } from "@/components/providers/DataProvider";
import { Button } from "@/components/ui/Button";
import { Avatar, Card, EmptyState, SectionTitle, StatCard } from "@/components/ui/Card";
import { BarRow } from "@/components/charts/BarRow";
import { Donut } from "@/components/charts/Donut";
import { TrendBars } from "@/components/charts/TrendBars";
import { TransactionRow } from "@/components/transactions/TransactionRow";
import {
  IconArrowDown,
  IconArrowUp,
  IconChevronRight,
  IconPlus,
  IconReceipt,
  IconRoute,
  IconWallet,
} from "@/components/ui/icons";
import {
  addDaysISO,
  formatCOP,
  formatPercent,
  startOfMonthISO,
  todayISO,
} from "@/lib/format";
import {
  byCategory,
  dailySeries,
  filterRange,
  totals,
} from "@/lib/metrics";
import type { ViewProps } from "@/components/layout/nav";

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Buenos días";
  if (h < 19) return "Buenas tardes";
  return "Buenas noches";
}

export function Resumen({ onNavigate }: ViewProps) {
  const { currentUser, users } = useAuth();
  const { transactions, bus } = useData();

  const data = useMemo(() => {
    const today = todayISO();
    const monthStart = startOfMonthISO(today);
    const from14 = addDaysISO(today, -13);

    const monthTx = filterRange(transactions, monthStart, today);
    const todayTx = transactions.filter((t) => t.date === today);
    const series = dailySeries(
      filterRange(transactions, from14, today),
      from14,
      today,
    );
    const gastos = byCategory(monthTx, "gasto");

    return {
      month: totals(monthTx),
      today: totals(todayTx),
      series,
      gastos,
      gastoTotal: gastos.reduce((s, g) => s + g.total, 0),
      recent: transactions.slice(0, 6),
      hasData: transactions.length > 0,
    };
  }, [transactions]);

  const driverName = (id: string) =>
    users.find((u) => u.id === id)?.name ?? "—";

  return (
    <div className="space-y-5">
      {/* Saludo + bus */}
      <div className="flex items-center gap-3">
        {currentUser && (
          <Avatar name={currentUser.name} color={currentUser.color} size={44} />
        )}
        <div className="min-w-0 flex-1">
          <p className="text-sm text-muted-foreground">
            {greeting()},{" "}
            <span className="font-semibold text-foreground">
              {currentUser?.name.split(" ")[0]}
            </span>
          </p>
          <p className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
            <IconRoute className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              {bus.placa} · {bus.ruta}
            </span>
          </p>
        </div>
      </div>

      {/* Hoy */}
      <Card className="overflow-hidden">
        <div className="bg-gradient-to-br from-primary to-indigo-700 p-4 text-white">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wide text-white/70">
              Hoy
            </span>
            <span className="text-xs text-white/70">
              {new Intl.DateTimeFormat("es-CO", {
                weekday: "long",
                day: "numeric",
                month: "long",
              }).format(new Date())}
            </span>
          </div>
          <p className="mt-1 text-3xl font-extrabold tracking-tight tabular">
            {formatCOP(data.today.neto)}
          </p>
          <p className="text-xs text-white/70">Neto del día</p>
          <div className="mt-3 flex gap-4 text-sm">
            <span className="inline-flex items-center gap-1.5">
              <IconArrowUp className="h-4 w-4 text-emerald-300" />
              <span className="tabular font-semibold">
                {formatCOP(data.today.ingresos)}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <IconArrowDown className="h-4 w-4 text-rose-300" />
              <span className="tabular font-semibold">
                {formatCOP(data.today.gastos)}
              </span>
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate("registrar")}
          className="flex w-full items-center justify-center gap-2 py-3 text-sm font-semibold text-primary transition hover:bg-muted"
        >
          <IconPlus className="h-4 w-4" />
          Registrar movimiento de hoy
        </button>
      </Card>

      {!data.hasData ? (
        <EmptyState
          icon={<IconReceipt className="h-6 w-6" />}
          title="Aún no hay movimientos"
          subtitle="Empieza registrando el recaudo y los gastos del día."
          action={
            <Button onClick={() => onNavigate("registrar")}>
              <IconPlus className="h-4 w-4" /> Registrar
            </Button>
          }
        />
      ) : (
        <>
          {/* KPIs del mes */}
          <div>
            <SectionTitle
              title="Este mes"
              subtitle="Acumulado del mes en curso"
              className="mb-2.5"
            />
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <StatCard
                label="Ingresos"
                value={formatCOP(data.month.ingresos, { compact: true })}
                tone="income"
                icon={<IconArrowUp className="h-4 w-4" />}
              />
              <StatCard
                label="Gastos"
                value={formatCOP(data.month.gastos, { compact: true })}
                tone="expense"
                icon={<IconArrowDown className="h-4 w-4" />}
              />
              <StatCard
                label="Utilidad"
                value={formatCOP(data.month.neto, { compact: true })}
                tone={data.month.neto >= 0 ? "income" : "expense"}
                icon={<IconWallet className="h-4 w-4" />}
              />
              <StatCard
                label="Margen"
                value={formatPercent(data.month.margen)}
                tone="primary"
              />
            </div>
          </div>

          {/* Tendencia */}
          <Card className="p-4">
            <SectionTitle
              title="Ingresos vs gastos"
              subtitle="Últimos 14 días"
              className="mb-3"
            />
            <TrendBars data={data.series} />
          </Card>

          {/* Gastos por categoría */}
          <Card className="p-4">
            <SectionTitle title="¿En qué se va la plata?" subtitle="Gastos del mes" />
            {data.gastoTotal > 0 ? (
              <div className="mt-3 flex flex-col items-center gap-5 sm:flex-row sm:items-center">
                <Donut
                  segments={data.gastos.slice(0, 8).map((g) => ({
                    label: g.meta.label,
                    value: g.total,
                    color: g.meta.color,
                  }))}
                  centerTop="Total"
                  centervalue={formatCOP(data.gastoTotal, { compact: true })}
                />
                <BarRow
                  className="w-full flex-1"
                  format={(v) => formatCOP(v, { compact: true })}
                  items={data.gastos.slice(0, 5).map((g) => ({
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
              </div>
            ) : (
              <p className="mt-4 text-sm text-muted-foreground">
                Sin gastos registrados este mes.
              </p>
            )}
          </Card>

          {/* Movimientos recientes */}
          <Card className="p-2">
            <SectionTitle
              title="Movimientos recientes"
              className="px-2 pb-1 pt-2"
              action={
                <button
                  type="button"
                  onClick={() => onNavigate("movimientos")}
                  className="inline-flex items-center gap-0.5 text-xs font-semibold text-primary"
                >
                  Ver todos <IconChevronRight className="h-3.5 w-3.5" />
                </button>
              }
            />
            <div className="divide-y divide-border">
              {data.recent.map((tx) => (
                <TransactionRow
                  key={tx.id}
                  tx={tx}
                  showDate
                  driverName={driverName(tx.driverId)}
                />
              ))}
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
