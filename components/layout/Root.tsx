"use client";

import { useMounted } from "@/components/providers/useMounted";
import { useAuth } from "@/components/providers/AuthProvider";
import { useData } from "@/components/providers/DataProvider";
import { AppShell } from "./AppShell";
import { LoginScreen } from "@/components/auth/LoginScreen";
import { IconBus } from "@/components/ui/icons";

function Splash() {
  return (
    <div className="grid min-h-dvh place-items-center bg-background">
      <div className="flex flex-col items-center gap-3">
        <span className="grid h-14 w-14 animate-pulse place-items-center rounded-2xl bg-primary text-primary-foreground">
          <IconBus className="h-7 w-7" />
        </span>
        <p className="text-sm text-muted-foreground">Cargando…</p>
      </div>
    </div>
  );
}

export function Root() {
  const mounted = useMounted();
  const { ready, currentUser } = useAuth();
  const { loading } = useData();

  if (!mounted || !ready || loading) return <Splash />;
  return currentUser ? <AppShell /> : <LoginScreen />;
}
