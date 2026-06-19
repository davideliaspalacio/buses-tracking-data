"use client";

import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

/** `true` solo tras hidratar en el cliente. Patrón sin efecto (SSR-safe)
 *  para evitar desajustes de hidratación al depender de localStorage. */
export function useMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}
