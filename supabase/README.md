# Migración a Supabase (paso 2)

El MVP guarda todo en **localStorage** detrás de la interfaz `BusRepository`
(`lib/repository.ts`). Migrar a la nube **no toca ninguna pantalla**: solo se
crea otra implementación de esa misma interfaz y se cambia una línea.

## Pasos

1. Crear el proyecto en [supabase.com](https://supabase.com) y ejecutar
   [`schema.sql`](./schema.sql) en el SQL Editor.
2. Instalar el cliente:
   ```bash
   npm install @supabase/supabase-js
   ```
3. Variables de entorno en `.env.local`:
   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
   ```
4. Crear `lib/repository.supabase.ts` (ejemplo abajo).
5. En `lib/repository.ts`, cambiar la última línea por:
   ```ts
   export { supabaseRepo as repo } from "./repository.supabase";
   ```
6. Reemplazar la pantalla de login (PIN mock) por Supabase Auth
   (magic link, email/clave o teléfono).

## Implementación de ejemplo

```ts
// lib/repository.supabase.ts
import { createClient } from "@supabase/supabase-js";
import type { BusRepository } from "./repository";
import type { Bus, NewTransaction, Transaction, TxFilter, User } from "./types";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
);

// Las columnas snake_case del esquema se mapean a los tipos camelCase de la app.
const toTx = (r: any): Transaction => ({
  id: r.id, busId: r.bus_id, type: r.type, category: r.category,
  amount: r.amount, date: r.date, note: r.note ?? "",
  driverId: r.driver_id, createdAt: r.created_at,
});

export const supabaseRepo: BusRepository = {
  async listBuses() {
    const { data } = await supabase.from("buses").select("*");
    return (data ?? []) as Bus[];
  },
  async listUsers() {
    const { data } = await supabase.from("profiles").select("*");
    return (data ?? []) as User[];
  },
  async listTransactions(filter?: TxFilter) {
    let q = supabase.from("transactions").select("*").order("date", { ascending: false });
    if (filter?.type && filter.type !== "all") q = q.eq("type", filter.type);
    if (filter?.category && filter.category !== "all") q = q.eq("category", filter.category);
    if (filter?.driverId && filter.driverId !== "all") q = q.eq("driver_id", filter.driverId);
    if (filter?.from) q = q.gte("date", filter.from);
    if (filter?.to) q = q.lte("date", filter.to);
    const { data } = await q;
    return (data ?? []).map(toTx);
  },
  async createTransaction(input: NewTransaction) {
    const { data } = await supabase.from("transactions").insert({
      bus_id: input.busId, type: input.type, category: input.category,
      amount: input.amount, date: input.date, note: input.note, driver_id: input.driverId,
    }).select().single();
    return toTx(data);
  },
  async updateTransaction(id, patch) {
    const { data } = await supabase.from("transactions").update({
      type: patch.type, category: patch.category, amount: patch.amount,
      date: patch.date, note: patch.note, driver_id: patch.driverId,
    }).eq("id", id).select().single();
    return toTx(data);
  },
  async deleteTransaction(id) {
    await supabase.from("transactions").delete().eq("id", id);
  },
  async saveBus(bus) {
    await supabase.from("buses").upsert(bus);
    return bus;
  },
  async saveUser(user) {
    await supabase.from("profiles").upsert({
      id: user.id, name: user.name, role: user.role, color: user.color,
    });
    return user;
  },
  async deleteUser(id) {
    await supabase.from("profiles").delete().eq("id", id);
  },
  async reseedDemo() { /* en producción no aplica */ },
  async clearAll() { /* en producción no aplica */ },
};
```

> Nota: en producción, `reseedDemo`/`clearAll` se dejan vacíos o se protegen
> tras un rol de admin. El resto de la app sigue funcionando idéntico.
