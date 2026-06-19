"use client";

import { useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useData } from "@/components/providers/DataProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { TransactionForm } from "@/components/forms/TransactionForm";
import { Card, SectionTitle } from "@/components/ui/Card";
import { TransactionRow } from "@/components/transactions/TransactionRow";
import { IconArrowDown, IconArrowUp } from "@/components/ui/icons";
import { formatCOP, todayISO } from "@/lib/format";
import { totals } from "@/lib/metrics";
import type { NewTransaction } from "@/lib/types";

export function Registrar() {
  const { currentUser, users } = useAuth();
  const { transactions, bus, addTransaction } = useData();
  const toast = useToast();
  const [formKey, setFormKey] = useState(0);

  if (!currentUser) return null;

  const isAdmin = currentUser.role === "admin";
  const today = todayISO();
  const todays = transactions.filter((t) => t.date === today);
  const tt = totals(todays);
  const driverName = (id: string) => users.find((u) => u.id === id)?.name ?? "—";

  async function handleSubmit(input: NewTransaction) {
    await addTransaction(input);
    toast(input.type === "ingreso" ? "Ingreso registrado ✅" : "Gasto registrado ✅");
    setFormKey((k) => k + 1);
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-extrabold tracking-tight">
          Registrar movimiento
        </h1>
        <p className="text-sm text-muted-foreground">
          Anota el recaudo o un gasto del bus {bus.placa}.
        </p>
      </div>

      <Card className="p-4">
        <TransactionForm
          key={formKey}
          busId={bus.id}
          users={users}
          currentUserId={currentUser.id}
          canChooseDriver={isAdmin}
          onSubmit={handleSubmit}
        />
      </Card>

      <Card className="p-2">
        <SectionTitle
          title="Registrado hoy"
          className="px-2 pb-1 pt-2"
          action={
            <span className="flex items-center gap-3 text-xs font-semibold">
              <span className="inline-flex items-center gap-1 text-income">
                <IconArrowUp className="h-3.5 w-3.5" />
                {formatCOP(tt.ingresos, { compact: true })}
              </span>
              <span className="inline-flex items-center gap-1 text-expense">
                <IconArrowDown className="h-3.5 w-3.5" />
                {formatCOP(tt.gastos, { compact: true })}
              </span>
            </span>
          }
        />
        {todays.length === 0 ? (
          <p className="px-2 py-6 text-center text-sm text-muted-foreground">
            Todavía no has registrado nada hoy.
          </p>
        ) : (
          <div className="divide-y divide-border">
            {todays.map((tx) => (
              <TransactionRow
                key={tx.id}
                tx={tx}
                driverName={driverName(tx.driverId)}
              />
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
