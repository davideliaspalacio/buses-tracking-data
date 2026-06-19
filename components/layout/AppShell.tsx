"use client";

import { useMemo, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useData } from "@/components/providers/DataProvider";
import { NAV_ITEMS, type ViewId } from "./nav";
import { Resumen } from "@/components/views/Resumen";
import { Registrar } from "@/components/views/Registrar";
import { Movimientos } from "@/components/views/Movimientos";
import { Metricas } from "@/components/views/Metricas";
import { Configuracion } from "@/components/views/Configuracion";
import { Avatar } from "@/components/ui/Card";
import { IconBus, IconLogout } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

export function AppShell() {
  const { currentUser, logout } = useAuth();
  const { bus } = useData();

  const role = currentUser?.role ?? "conductor";
  const items = useMemo(
    () => NAV_ITEMS.filter((i) => i.roles.includes(role)),
    [role],
  );

  const [view, setView] = useState<ViewId>(
    role === "conductor" ? "registrar" : "resumen",
  );
  const activeView = items.some((i) => i.id === view) ? view : items[0].id;

  function renderView() {
    switch (activeView) {
      case "resumen":
        return <Resumen onNavigate={setView} />;
      case "registrar":
        return <Registrar />;
      case "movimientos":
        return <Movimientos />;
      case "metricas":
        return <Metricas />;
      case "config":
        return <Configuracion />;
    }
  }

  if (!currentUser) return null;

  return (
    <div className="min-h-dvh">
      {/* Sidebar (escritorio) */}
      <aside className="fixed left-0 top-0 z-40 hidden h-dvh w-60 flex-col border-r border-border bg-card px-3 py-4 md:flex">
        <div className="mb-6 flex items-center gap-2.5 px-2">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-primary-foreground">
            <IconBus className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold tracking-tight">
              Buses Germán
            </p>
            <p className="truncate text-xs text-muted-foreground">{bus.placa}</p>
          </div>
        </div>

        <nav className="flex flex-1 flex-col gap-1">
          {items.map((item) => {
            const Icon = item.icon;
            const active = item.id === activeView;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition",
                  active
                    ? "bg-primary-soft text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <Icon className="h-5 w-5" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="mt-3 flex items-center gap-2 rounded-xl border border-border p-2">
          <Avatar name={currentUser.name} color={currentUser.color} size={36} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{currentUser.name}</p>
            <p className="text-xs text-muted-foreground">
              {role === "admin" ? "Administrador" : "Conductor"}
            </p>
          </div>
          <button
            type="button"
            onClick={logout}
            aria-label="Cerrar sesión"
            className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <IconLogout className="h-4 w-4" />
          </button>
        </div>
      </aside>

      {/* Contenido */}
      <div className="md:pl-60">
        <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur">
          <div className="mx-auto flex max-w-2xl items-center gap-3 px-4 py-3">
            <div className="flex items-center gap-2 md:hidden">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground">
                <IconBus className="h-5 w-5" />
              </span>
              <span className="text-base font-extrabold tracking-tight">
                Buses Germán
              </span>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold leading-tight">
                  {currentUser.name}
                </p>
                <p className="text-xs text-muted-foreground leading-tight">
                  {role === "admin" ? "Administrador" : "Conductor"}
                </p>
              </div>
              <Avatar name={currentUser.name} color={currentUser.color} size={34} />
              <button
                type="button"
                onClick={logout}
                aria-label="Cerrar sesión"
                className="grid h-9 w-9 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground md:hidden"
              >
                <IconLogout className="h-5 w-5" />
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-2xl px-4 pb-28 pt-4 md:pb-12">
          <div key={activeView} className="animate-fade-up">
            {renderView()}
          </div>
        </main>
      </div>

      {/* Navegación inferior (móvil) */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 pb-safe backdrop-blur md:hidden">
        <div className="mx-auto flex max-w-2xl items-stretch justify-around px-2">
          {items.map((item) => {
            const Icon = item.icon;
            const active = item.id === activeView;
            if (item.primary) {
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className="flex flex-1 flex-col items-center justify-end gap-1 pb-1.5 pt-1"
                  aria-label={item.label}
                >
                  <span className="-mt-6 grid h-12 w-12 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30 ring-4 ring-background transition active:scale-95">
                    <Icon className="h-6 w-6" />
                  </span>
                  <span
                    className={cn(
                      "text-[10px] font-semibold",
                      active ? "text-primary" : "text-muted-foreground",
                    )}
                  >
                    {item.label}
                  </span>
                </button>
              );
            }
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                className="flex flex-1 flex-col items-center gap-1 py-2.5"
                aria-label={item.label}
              >
                <Icon
                  className={cn(
                    "h-5 w-5 transition",
                    active ? "text-primary" : "text-muted-foreground",
                  )}
                />
                <span
                  className={cn(
                    "text-[10px] font-medium",
                    active ? "text-primary" : "text-muted-foreground",
                  )}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
