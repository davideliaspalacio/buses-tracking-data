"use client";

import { useState } from "react";
import type { CategoryId, NewTransaction, TxType, User } from "@/lib/types";
import {
  CATEGORY_MAP,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
} from "@/lib/constants";
import { formatNumber, todayISO } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { Chip, Field, Input, Segmented, Select, inputClass } from "@/components/ui/Field";
import { IconArrowDown, IconArrowUp } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

const QUICK_ADD = [1000, 5000, 10000, 50000];

function grouped(digits: string): string {
  const n = Number(digits);
  return n ? formatNumber(n) : "";
}

export function TransactionForm({
  busId,
  users,
  currentUserId,
  canChooseDriver,
  initial,
  submitLabel = "Guardar movimiento",
  autoFocusAmount = true,
  onSubmit,
  onCancel,
}: {
  busId: string;
  users: User[];
  currentUserId: string;
  canChooseDriver: boolean;
  initial?: Partial<NewTransaction>;
  submitLabel?: string;
  autoFocusAmount?: boolean;
  onSubmit: (input: NewTransaction) => void | Promise<void>;
  onCancel?: () => void;
}) {
  const [type, setType] = useState<TxType>(initial?.type ?? "ingreso");
  const [category, setCategory] = useState<CategoryId>(
    initial?.category ?? "recaudo",
  );
  const [amount, setAmount] = useState<string>(
    initial?.amount ? String(initial.amount) : "",
  );
  const [date, setDate] = useState<string>(initial?.date ?? todayISO());
  const [note, setNote] = useState<string>(initial?.note ?? "");
  const [driverId, setDriverId] = useState<string>(
    initial?.driverId ?? currentUserId,
  );
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const cats = type === "ingreso" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const numeric = Number(amount.replace(/\D/g, "")) || 0;
  const currentName =
    users.find((u) => u.id === currentUserId)?.name ?? "Yo";

  function changeType(t: TxType) {
    setType(t);
    if (CATEGORY_MAP[category]?.type !== t) {
      setCategory((t === "ingreso" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES)[0].id);
    }
  }

  async function submit() {
    if (numeric <= 0) {
      setError("Ingresa un monto válido.");
      return;
    }
    setError(null);
    setSaving(true);
    try {
      await onSubmit({
        busId,
        type,
        category,
        amount: numeric,
        date,
        note: note.trim(),
        driverId,
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <Segmented
        value={type}
        onChange={changeType}
        options={[
          { value: "ingreso", label: "Ingreso", icon: <IconArrowUp className="h-4 w-4" /> },
          { value: "gasto", label: "Gasto", icon: <IconArrowDown className="h-4 w-4" /> },
        ]}
      />

      <Field label="Monto">
        <div className="relative">
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xl font-bold text-muted-foreground">
            $
          </span>
          <input
            inputMode="numeric"
            autoFocus={autoFocusAmount}
            value={grouped(amount)}
            onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))}
            placeholder="0"
            className={cn(inputClass, "h-14 pl-9 text-2xl font-extrabold tabular")}
          />
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {QUICK_ADD.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => setAmount(String(numeric + q))}
              className="rounded-lg bg-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground transition hover:bg-border hover:text-foreground"
            >
              +{formatNumber(q)}
            </button>
          ))}
          {numeric > 0 && (
            <button
              type="button"
              onClick={() => setAmount("")}
              className="ml-auto rounded-lg px-2.5 py-1 text-xs font-semibold text-muted-foreground hover:text-expense"
            >
              Borrar
            </button>
          )}
        </div>
      </Field>

      <Field label="Categoría">
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 no-scrollbar">
          {cats.map((c) => (
            <Chip
              key={c.id}
              active={category === c.id}
              color={c.color}
              onClick={() => setCategory(c.id)}
            >
              <span aria-hidden>{c.emoji}</span> {c.label}
            </Chip>
          ))}
        </div>
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Fecha" htmlFor="tx-date">
          <Input
            id="tx-date"
            type="date"
            value={date}
            max={todayISO()}
            onChange={(e) => setDate(e.target.value)}
          />
        </Field>
        {canChooseDriver ? (
          <Field label="Conductor / responsable" htmlFor="tx-driver">
            <Select
              id="tx-driver"
              value={driverId}
              onChange={(e) => setDriverId(e.target.value)}
            >
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </Select>
          </Field>
        ) : (
          <Field label="Registrado por">
            <div className={cn(inputClass, "flex items-center text-muted-foreground")}>
              {currentName}
            </div>
          </Field>
        )}
      </div>

      <Field label="Nota (opcional)" htmlFor="tx-note">
        <Input
          id="tx-note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Ej: tanqueada en la bomba, peaje, etc."
          maxLength={120}
        />
      </Field>

      {error && <p className="text-sm font-medium text-expense">{error}</p>}

      <div className="flex gap-2 pt-1">
        {onCancel && (
          <Button variant="secondary" className="flex-1" onClick={onCancel}>
            Cancelar
          </Button>
        )}
        <Button className="flex-1" onClick={submit} disabled={saving}>
          {saving ? "Guardando…" : submitLabel}
        </Button>
      </div>
    </div>
  );
}
