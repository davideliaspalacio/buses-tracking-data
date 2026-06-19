"use client";

import { useMemo, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { Avatar, Badge } from "@/components/ui/Card";
import {
  IconBus,
  IconChevronRight,
  IconLock,
  IconShield,
  IconUser,
} from "@/components/ui/icons";
import type { User } from "@/lib/types";
import { cn } from "@/lib/utils";

export function LoginScreen() {
  const { users, login } = useAuth();
  const [selected, setSelected] = useState<User | null>(null);
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);

  const ordered = useMemo(
    () => [...users].sort((a) => (a.role === "admin" ? -1 : 1)),
    [users],
  );

  function press(digit: string) {
    if (!selected || pin.length >= 4) return;
    const next = pin + digit;
    setPin(next);
    setError(false);
    if (next.length === 4) {
      const ok = login(selected.id, next);
      if (!ok) {
        setError(true);
        setTimeout(() => setPin(""), 450);
      }
    }
  }

  function backspace() {
    setPin((p) => p.slice(0, -1));
    setError(false);
  }

  return (
    <div className="relative grid min-h-dvh place-items-center overflow-hidden bg-gradient-to-b from-indigo-600 via-indigo-700 to-slate-900 px-4 py-8">
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-16 h-80 w-80 rounded-full bg-amber-400/20 blur-3xl" />

      <div className="relative w-full max-w-sm">
        <div className="mb-6 text-center text-white">
          <div className="mx-auto mb-3 grid h-16 w-16 place-items-center rounded-2xl bg-white/15 ring-1 ring-white/25 backdrop-blur">
            <IconBus className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">Buses Germán</h1>
          <p className="mt-1 text-sm text-white/70">Control de cuentas del bus</p>
        </div>

        <div className="rounded-3xl border border-border bg-card p-5 shadow-2xl animate-fade-up">
          {!selected ? (
            <>
              <p className="mb-3 text-sm font-semibold text-muted-foreground">
                ¿Quién va a ingresar?
              </p>
              <div className="space-y-2">
                {ordered.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => {
                      setSelected(u);
                      setPin("");
                      setError(false);
                    }}
                    className="flex w-full items-center gap-3 rounded-2xl border border-border bg-card p-3 text-left transition hover:border-primary/40 hover:bg-muted"
                  >
                    <Avatar name={u.name} color={u.color} size={42} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{u.name}</p>
                      <span className="mt-0.5 inline-flex items-center gap-1 text-xs text-muted-foreground">
                        {u.role === "admin" ? (
                          <>
                            <IconShield className="h-3.5 w-3.5" /> Administrador
                          </>
                        ) : (
                          <>
                            <IconUser className="h-3.5 w-3.5" /> Conductor
                          </>
                        )}
                      </span>
                    </div>
                    <IconChevronRight className="h-5 w-5 text-muted-foreground" />
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <div className="mb-4 flex items-center gap-3">
                <Avatar name={selected.name} color={selected.color} size={42} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{selected.name}</p>
                  <Badge tone={selected.role === "admin" ? "primary" : "income"}>
                    {selected.role === "admin" ? "Administrador" : "Conductor"}
                  </Badge>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelected(null);
                    setPin("");
                  }}
                  className="text-xs font-semibold text-muted-foreground hover:text-foreground"
                >
                  Cambiar
                </button>
              </div>

              <div
                className={cn(
                  "mb-5 flex items-center justify-center gap-3",
                  error && "animate-shake",
                )}
              >
                {[0, 1, 2, 3].map((i) => (
                  <span
                    key={i}
                    className={cn(
                      "h-3.5 w-3.5 rounded-full border-2 transition",
                      error
                        ? "border-expense bg-expense"
                        : i < pin.length
                          ? "border-primary bg-primary"
                          : "border-border bg-transparent",
                    )}
                  />
                ))}
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
                  <KeypadButton key={d} onClick={() => press(d)}>
                    {d}
                  </KeypadButton>
                ))}
                <div />
                <KeypadButton onClick={() => press("0")}>0</KeypadButton>
                <KeypadButton onClick={backspace} aria-label="Borrar">
                  ⌫
                </KeypadButton>
              </div>

              <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
                <IconLock className="h-3.5 w-3.5" />
                PIN de demostración:{" "}
                <span className="font-bold text-foreground tabular">{selected.pin}</span>
              </p>
            </>
          )}
        </div>

        <p className="mt-5 text-center text-xs text-white/50">
          Datos de demostración guardados en este dispositivo
        </p>
      </div>
    </div>
  );
}

function KeypadButton({
  children,
  onClick,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="h-14 rounded-2xl bg-muted text-xl font-bold text-foreground transition hover:bg-border active:scale-95"
      {...rest}
    >
      {children}
    </button>
  );
}
