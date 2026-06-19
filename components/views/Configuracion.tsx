"use client";

import { useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useData } from "@/components/providers/DataProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { Button } from "@/components/ui/Button";
import { Avatar, Badge, Card, SectionTitle } from "@/components/ui/Card";
import { Field, Input, Segmented } from "@/components/ui/Field";
import { Sheet, ConfirmDialog } from "@/components/ui/Sheet";
import {
  IconBus,
  IconLogout,
  IconPencil,
  IconPlus,
  IconRefresh,
  IconShield,
  IconTrash,
  IconUser,
  IconWarning,
} from "@/components/ui/icons";
import type { Bus, Role, User } from "@/lib/types";
import { cn, uid } from "@/lib/utils";

const COLORS = [
  "#4f46e5",
  "#0d9488",
  "#d97706",
  "#db2777",
  "#0ea5e9",
  "#16a34a",
  "#9333ea",
  "#dc2626",
];

export function Configuracion() {
  const { users, currentUser, saveUser, deleteUser, logout } = useAuth();
  const { bus, saveBus, reseedDemo, clearAll } = useData();
  const toast = useToast();

  const [busForm, setBusForm] = useState<Bus>(bus);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [newUser, setNewUser] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const [danger, setDanger] = useState<null | "reseed" | "clear">(null);

  const admins = users.filter((u) => u.role === "admin");

  async function handleSaveBus() {
    await saveBus(busForm);
    toast("Datos del bus guardados ✅");
  }

  function tryDeleteUser(u: User) {
    if (u.id === currentUser?.id) {
      toast("No puedes eliminar tu propio usuario", "error");
      return;
    }
    if (u.role === "admin" && admins.length <= 1) {
      toast("Debe quedar al menos un administrador", "error");
      return;
    }
    setDeleteTarget(u);
  }

  async function runDanger() {
    if (danger === "reseed") await reseedDemo();
    if (danger === "clear") await clearAll();
    if (typeof window !== "undefined") window.location.reload();
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-extrabold tracking-tight">Ajustes</h1>
        <p className="text-sm text-muted-foreground">
          Configura el bus, los usuarios y los datos
        </p>
      </div>

      {/* Datos del bus */}
      <Card className="p-4">
        <SectionTitle
          title="Datos del bus"
          subtitle="Información del vehículo"
          className="mb-3"
          action={<IconBus className="h-5 w-5 text-muted-foreground" />}
        />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Placa">
            <Input
              value={busForm.placa}
              onChange={(e) => setBusForm({ ...busForm, placa: e.target.value.toUpperCase() })}
            />
          </Field>
          <Field label="Año">
            <Input
              type="number"
              value={busForm.anio}
              onChange={(e) =>
                setBusForm({ ...busForm, anio: Number(e.target.value) || 0 })
              }
            />
          </Field>
          <Field label="Marca">
            <Input
              value={busForm.marca}
              onChange={(e) => setBusForm({ ...busForm, marca: e.target.value })}
            />
          </Field>
          <Field label="Modelo">
            <Input
              value={busForm.modelo}
              onChange={(e) => setBusForm({ ...busForm, modelo: e.target.value })}
            />
          </Field>
          <Field label="Ruta" className="col-span-2">
            <Input
              value={busForm.ruta}
              onChange={(e) => setBusForm({ ...busForm, ruta: e.target.value })}
            />
          </Field>
        </div>
        <Button className="mt-4 w-full" onClick={handleSaveBus}>
          Guardar datos del bus
        </Button>
      </Card>

      {/* Usuarios */}
      <Card className="p-4">
        <SectionTitle
          title="Usuarios"
          subtitle="Administrador y conductores"
          className="mb-3"
          action={
            <Button size="sm" variant="outline" onClick={() => setNewUser(true)}>
              <IconPlus className="h-4 w-4" /> Agregar
            </Button>
          }
        />
        <div className="space-y-2">
          {users.map((u) => (
            <div
              key={u.id}
              className="flex items-center gap-3 rounded-xl border border-border p-2.5"
            >
              <Avatar name={u.name} color={u.color} size={38} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">
                  {u.name}
                  {u.id === currentUser?.id && (
                    <span className="ml-1 text-xs font-normal text-muted-foreground">
                      (tú)
                    </span>
                  )}
                </p>
                <Badge tone={u.role === "admin" ? "primary" : "income"}>
                  {u.role === "admin" ? (
                    <>
                      <IconShield className="h-3 w-3" /> Admin
                    </>
                  ) : (
                    <>
                      <IconUser className="h-3 w-3" /> Conductor
                    </>
                  )}
                </Badge>
              </div>
              <button
                type="button"
                onClick={() => setEditingUser(u)}
                aria-label="Editar"
                className="grid h-9 w-9 place-items-center rounded-lg text-muted-foreground hover:bg-muted"
              >
                <IconPencil className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => tryDeleteUser(u)}
                aria-label="Eliminar"
                className="grid h-9 w-9 place-items-center rounded-lg text-muted-foreground hover:bg-expense-soft hover:text-expense"
              >
                <IconTrash className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </Card>

      {/* Datos / demo */}
      <Card className="p-4">
        <SectionTitle title="Datos" subtitle="Demostración y mantenimiento" className="mb-3" />
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => setDanger("reseed")}
            className="flex w-full items-center gap-3 rounded-xl border border-border p-3 text-left transition hover:bg-muted"
          >
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary-soft text-primary">
              <IconRefresh className="h-4 w-4" />
            </span>
            <span className="flex-1">
              <span className="block text-sm font-semibold">Restaurar datos demo</span>
              <span className="block text-xs text-muted-foreground">
                Vuelve a generar ~90 días de ejemplo
              </span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => setDanger("clear")}
            className="flex w-full items-center gap-3 rounded-xl border border-border p-3 text-left transition hover:bg-expense-soft"
          >
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-expense-soft text-expense">
              <IconTrash className="h-4 w-4" />
            </span>
            <span className="flex-1">
              <span className="block text-sm font-semibold text-expense">
                Borrar todos los movimientos
              </span>
              <span className="block text-xs text-muted-foreground">
                Empieza de cero (no se puede deshacer)
              </span>
            </span>
          </button>
        </div>
      </Card>

      {/* Nota Supabase */}
      <Card className="border-primary/30 bg-primary-soft p-4">
        <div className="flex gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground">
            <IconWarning className="h-4 w-4" />
          </span>
          <div className="text-sm">
            <p className="font-semibold text-primary">Versión de demostración</p>
            <p className="mt-1 text-muted-foreground">
              Los datos se guardan en este dispositivo (localStorage). Cuando
              apruebes el MVP, conectamos <b>Supabase</b> para tener datos en la
              nube, multiusuario y respaldos —sin cambiar las pantallas.
            </p>
          </div>
        </div>
      </Card>

      <Button variant="outline" className="w-full" onClick={logout}>
        <IconLogout className="h-4 w-4" /> Cerrar sesión
      </Button>

      <p className="pb-2 text-center text-xs text-muted-foreground">
        Buses Germán · MVP v1.0
      </p>

      {/* Sheets (montados al abrir para reiniciar el formulario) */}
      {newUser && (
        <UserSheet
          title="Agregar usuario"
          onClose={() => setNewUser(false)}
          onSave={async (u) => {
            await saveUser(u);
            toast("Usuario agregado ✅");
            setNewUser(false);
          }}
        />
      )}
      {editingUser && (
        <UserSheet
          key={editingUser.id}
          title="Editar usuario"
          initial={editingUser}
          onClose={() => setEditingUser(null)}
          onSave={async (u) => {
            await saveUser(u);
            toast("Usuario actualizado ✅");
            setEditingUser(null);
          }}
        />
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title="Eliminar usuario"
        message={
          deleteTarget && (
            <>
              ¿Eliminar a <b>{deleteTarget.name}</b>? Los movimientos que registró
              se conservan.
            </>
          )
        }
        confirmText="Eliminar"
        onConfirm={async () => {
          if (deleteTarget) {
            await deleteUser(deleteTarget.id);
            toast("Usuario eliminado", "info");
          }
        }}
        onClose={() => setDeleteTarget(null)}
      />

      <ConfirmDialog
        open={!!danger}
        title={danger === "clear" ? "Borrar todo" : "Restaurar datos demo"}
        message={
          danger === "clear"
            ? "Se eliminarán todos los movimientos. Esta acción no se puede deshacer."
            : "Se reemplazarán los datos actuales por los de demostración."
        }
        confirmText={danger === "clear" ? "Sí, borrar todo" : "Restaurar"}
        tone={danger === "clear" ? "danger" : "primary"}
        onConfirm={runDanger}
        onClose={() => setDanger(null)}
      />
    </div>
  );
}

function UserSheet({
  title,
  initial,
  onClose,
  onSave,
}: {
  title: string;
  initial?: User;
  onClose: () => void;
  onSave: (user: User) => void | Promise<void>;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [role, setRole] = useState<Role>(initial?.role ?? "conductor");
  const [pin, setPin] = useState(initial?.pin ?? "");
  const [color, setColor] = useState(initial?.color ?? COLORS[0]);
  const [error, setError] = useState<string | null>(null);

  function submit() {
    if (name.trim().length < 2) {
      setError("Escribe un nombre.");
      return;
    }
    if (!/^\d{4}$/.test(pin)) {
      setError("El PIN debe tener 4 dígitos.");
      return;
    }
    onSave({
      id: initial?.id ?? uid("u"),
      name: name.trim(),
      role,
      pin,
      color,
    });
  }

  return (
    <Sheet
      open
      onClose={onClose}
      title={title}
      footer={
        <Button className="w-full" onClick={submit}>
          Guardar
        </Button>
      }
    >
      <div className="space-y-4">
        <Field label="Nombre">
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej: Carlos Mejía"
            autoFocus
          />
        </Field>
        <Field label="Rol">
          <Segmented
            value={role}
            onChange={setRole}
            options={[
              { value: "conductor", label: "Conductor", icon: <IconUser className="h-4 w-4" /> },
              { value: "admin", label: "Administrador", icon: <IconShield className="h-4 w-4" /> },
            ]}
          />
        </Field>
        <Field label="PIN (4 dígitos)" hint="Lo usará para ingresar a la app.">
          <Input
            inputMode="numeric"
            value={pin}
            maxLength={4}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
            placeholder="••••"
            className="tabular tracking-[0.4em]"
          />
        </Field>
        <Field label="Color">
          <div className="flex flex-wrap gap-2">
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                aria-label={`Color ${c}`}
                className={cn(
                  "grid h-9 w-9 place-items-center rounded-full outline-none transition",
                  color === c &&
                    "ring-2 ring-foreground/40 ring-offset-2 ring-offset-card",
                )}
                style={{ background: c }}
              >
                {color === c && <span className="h-2.5 w-2.5 rounded-full bg-white" />}
              </button>
            ))}
          </div>
        </Field>
        {error && <p className="text-sm font-medium text-expense">{error}</p>}
      </div>
    </Sheet>
  );
}
