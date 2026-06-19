"use client";

import { useMemo, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useData } from "@/components/providers/DataProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { Button } from "@/components/ui/Button";
import { Card, EmptyState } from "@/components/ui/Card";
import { Field, Input, Segmented, Select } from "@/components/ui/Field";
import { Sheet, ConfirmDialog } from "@/components/ui/Sheet";
import { TransactionForm } from "@/components/forms/TransactionForm";
import { TransactionRow } from "@/components/transactions/TransactionRow";
import {
  IconDownload,
  IconFilter,
  IconReceipt,
  IconSearch,
  IconTrash,
} from "@/components/ui/icons";
import { CATEGORIES, categoryLabel } from "@/lib/constants";
import {
  addDaysISO,
  formatCOP,
  formatDate,
  startOfMonthISO,
  todayISO,
} from "@/lib/format";
import { totals } from "@/lib/metrics";
import { downloadCSV, transactionsToCSV } from "@/lib/export";
import type { CategoryId, NewTransaction, Transaction, TxType } from "@/lib/types";
import { cn } from "@/lib/utils";

export function Movimientos() {
  const { currentUser, users } = useAuth();
  const { transactions, bus, updateTransaction, deleteTransaction } = useData();
  const toast = useToast();

  const isAdmin = currentUser?.role === "admin";

  const [search, setSearch] = useState("");
  const [type, setType] = useState<TxType | "all">("all");
  const [category, setCategory] = useState<CategoryId | "all">("all");
  const [driverId, setDriverId] = useState<string>(
    currentUser && !isAdmin ? currentUser.id : "all",
  );
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Transaction | null>(null);

  const activeCount =
    (type !== "all" ? 1 : 0) +
    (category !== "all" ? 1 : 0) +
    (driverId !== "all" ? 1 : 0) +
    (from ? 1 : 0) +
    (to ? 1 : 0);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((t) => {
      if (type !== "all" && t.type !== type) return false;
      if (category !== "all" && t.category !== category) return false;
      if (driverId !== "all" && t.driverId !== driverId) return false;
      if (from && t.date < from) return false;
      if (to && t.date > to) return false;
      if (q) {
        const hay = `${t.note} ${categoryLabel(t.category)}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [transactions, search, type, category, driverId, from, to]);

  const ftot = totals(filtered);

  const groups = useMemo(() => {
    const map = new Map<string, Transaction[]>();
    for (const t of filtered) {
      const arr = map.get(t.date);
      if (arr) arr.push(t);
      else map.set(t.date, [t]);
    }
    return [...map.entries()];
  }, [filtered]);

  const driverName = (id: string) => users.find((u) => u.id === id)?.name ?? "—";
  const canModify = (tx: Transaction) =>
    isAdmin || tx.driverId === currentUser?.id;

  function setQuickRange(range: "hoy" | "7d" | "mes" | "todo") {
    const today = todayISO();
    if (range === "hoy") {
      setFrom(today);
      setTo(today);
    } else if (range === "7d") {
      setFrom(addDaysISO(today, -6));
      setTo(today);
    } else if (range === "mes") {
      setFrom(startOfMonthISO(today));
      setTo(today);
    } else {
      setFrom("");
      setTo("");
    }
  }

  function resetFilters() {
    setType("all");
    setCategory("all");
    setDriverId(currentUser && !isAdmin ? currentUser.id : "all");
    setFrom("");
    setTo("");
  }

  function handleExport() {
    if (filtered.length === 0) {
      toast("No hay movimientos para exportar", "error");
      return;
    }
    downloadCSV(
      `movimientos-${bus.placa.toLowerCase()}.csv`,
      transactionsToCSV(filtered, users),
    );
    toast(`${filtered.length} movimientos exportados`, "info");
  }

  async function handleEditSubmit(input: NewTransaction) {
    if (!editing) return;
    await updateTransaction(editing.id, input);
    toast("Movimiento actualizado ✅");
    setEditing(null);
  }

  async function handleDelete() {
    if (!confirmDelete) return;
    await deleteTransaction(confirmDelete.id);
    toast("Movimiento eliminado", "info");
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight">Movimientos</h1>
          <p className="text-sm text-muted-foreground">
            Historial completo del bus
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={handleExport}>
          <IconDownload className="h-4 w-4" /> Exportar
        </Button>
      </div>

      {/* Buscar + filtros */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar nota o categoría…"
            className="pl-9"
          />
        </div>
        <Button
          variant={activeCount > 0 ? "primary" : "outline"}
          size="icon"
          onClick={() => setShowFilters(true)}
          aria-label="Filtros"
          className="relative"
        >
          <IconFilter className="h-4 w-4" />
          {activeCount > 0 && (
            <span className="absolute -right-1 -top-1 grid h-4 w-4 place-items-center rounded-full bg-accent text-[10px] font-bold text-accent-foreground">
              {activeCount}
            </span>
          )}
        </Button>
      </div>

      {/* Resumen del filtro */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
        <span className="font-semibold text-muted-foreground">
          {filtered.length} movimiento{filtered.length === 1 ? "" : "s"}
        </span>
        <span className="text-income">+{formatCOP(ftot.ingresos, { compact: true })}</span>
        <span className="text-expense">−{formatCOP(ftot.gastos, { compact: true })}</span>
        <span
          className={cn(
            "font-semibold",
            ftot.neto >= 0 ? "text-income" : "text-expense",
          )}
        >
          Neto {formatCOP(ftot.neto, { compact: true })}
        </span>
      </div>

      {/* Lista agrupada por día */}
      {groups.length === 0 ? (
        <EmptyState
          icon={<IconReceipt className="h-6 w-6" />}
          title="Sin resultados"
          subtitle="Ajusta la búsqueda o los filtros para ver movimientos."
          action={
            (activeCount > 0 || search) && (
              <Button
                variant="secondary"
                onClick={() => {
                  resetFilters();
                  setSearch("");
                }}
              >
                Limpiar filtros
              </Button>
            )
          }
        />
      ) : (
        <div className="space-y-4">
          {groups.map(([date, txs]) => {
            const dayNet = totals(txs).neto;
            return (
              <Card key={date} className="p-2">
                <div className="flex items-center justify-between px-2 pb-1 pt-1.5">
                  <span className="text-xs font-bold text-muted-foreground">
                    {formatDate(date, "weekday")}
                  </span>
                  <span
                    className={cn(
                      "text-xs font-semibold tabular",
                      dayNet >= 0 ? "text-income" : "text-expense",
                    )}
                  >
                    {formatCOP(dayNet, { compact: true })}
                  </span>
                </div>
                <div className="divide-y divide-border">
                  {txs.map((tx) => (
                    <TransactionRow
                      key={tx.id}
                      tx={tx}
                      driverName={driverName(tx.driverId)}
                      onClick={canModify(tx) ? () => setEditing(tx) : undefined}
                    />
                  ))}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Sheet de filtros */}
      <Sheet
        open={showFilters}
        onClose={() => setShowFilters(false)}
        title="Filtros"
        footer={
          <div className="flex gap-2">
            <Button variant="secondary" className="flex-1" onClick={resetFilters}>
              Limpiar
            </Button>
            <Button className="flex-1" onClick={() => setShowFilters(false)}>
              Ver {filtered.length} resultados
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <Field label="Tipo">
            <Segmented
              value={type}
              onChange={setType}
              options={[
                { value: "all", label: "Todos" },
                { value: "ingreso", label: "Ingresos" },
                { value: "gasto", label: "Gastos" },
              ]}
            />
          </Field>

          <Field label="Rango de fechas">
            <div className="mb-2 flex flex-wrap gap-1.5">
              {(
                [
                  ["hoy", "Hoy"],
                  ["7d", "7 días"],
                  ["mes", "Este mes"],
                  ["todo", "Todo"],
                ] as const
              ).map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setQuickRange(k)}
                  className="rounded-lg bg-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground hover:bg-border hover:text-foreground"
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Input
                type="date"
                value={from}
                max={to || todayISO()}
                onChange={(e) => setFrom(e.target.value)}
              />
              <Input
                type="date"
                value={to}
                max={todayISO()}
                onChange={(e) => setTo(e.target.value)}
              />
            </div>
          </Field>

          <Field label="Categoría">
            <Select
              value={category}
              onChange={(e) => setCategory(e.target.value as CategoryId | "all")}
            >
              <option value="all">Todas las categorías</option>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.emoji} {c.label}
                </option>
              ))}
            </Select>
          </Field>

          {isAdmin && (
            <Field label="Conductor / responsable">
              <Select
                value={driverId}
                onChange={(e) => setDriverId(e.target.value)}
              >
                <option value="all">Todos</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </Select>
            </Field>
          )}
        </div>
      </Sheet>

      {/* Sheet de edición */}
      <Sheet
        open={!!editing}
        onClose={() => setEditing(null)}
        title="Editar movimiento"
      >
        {editing && currentUser && (
          <>
            <TransactionForm
              busId={bus.id}
              users={users}
              currentUserId={currentUser.id}
              canChooseDriver={isAdmin}
              autoFocusAmount={false}
              initial={editing}
              submitLabel="Guardar cambios"
              onSubmit={handleEditSubmit}
              onCancel={() => setEditing(null)}
            />
            <button
              type="button"
              onClick={() => {
                const tx = editing;
                setEditing(null);
                setConfirmDelete(tx);
              }}
              className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-semibold text-expense transition hover:bg-expense-soft"
            >
              <IconTrash className="h-4 w-4" /> Eliminar movimiento
            </button>
          </>
        )}
      </Sheet>

      <ConfirmDialog
        open={!!confirmDelete}
        title="Eliminar movimiento"
        message={
          confirmDelete && (
            <>
              ¿Seguro que deseas eliminar este {confirmDelete.type} de{" "}
              <b>{formatCOP(confirmDelete.amount)}</b> del{" "}
              {formatDate(confirmDelete.date, "long")}? Esta acción no se puede
              deshacer.
            </>
          )
        }
        confirmText="Sí, eliminar"
        onConfirm={handleDelete}
        onClose={() => setConfirmDelete(null)}
      />
    </div>
  );
}
