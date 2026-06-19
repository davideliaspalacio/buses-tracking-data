-- =============================================================================
-- Buses Germán · Esquema Supabase (paso 2, tras aprobar el MVP)
-- Refleja los tipos de lib/types.ts. Ejecuta este script en el SQL Editor
-- de Supabase o como migración (supabase migration new).
-- =============================================================================

-- Tipos enumerados ------------------------------------------------------------
create type tx_type as enum ('ingreso', 'gasto');

create type tx_category as enum (
  'recaudo', 'otros_ingresos', 'combustible', 'peajes', 'mantenimiento',
  'repuestos', 'salario', 'seguro', 'impuestos', 'lavado', 'multas', 'otros_gastos'
);

create type user_role as enum ('admin', 'conductor');

-- Perfiles (1 a 1 con auth.users; el PIN del MVP se reemplaza por Supabase Auth)
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  name        text not null,
  role        user_role not null default 'conductor',
  color       text not null default '#4f46e5',
  created_at  timestamptz not null default now()
);

-- Buses -----------------------------------------------------------------------
create table public.buses (
  id          uuid primary key default gen_random_uuid(),
  placa       text not null,
  marca       text not null default '',
  modelo      text not null default '',
  anio        int  not null default 0,
  ruta        text not null default '',
  created_at  timestamptz not null default now()
);

-- Movimientos -----------------------------------------------------------------
create table public.transactions (
  id          uuid primary key default gen_random_uuid(),
  bus_id      uuid not null references public.buses (id) on delete cascade,
  type        tx_type not null,
  category    tx_category not null,
  amount      bigint not null check (amount >= 0),   -- COP, sin decimales
  date        date not null,
  note        text not null default '',
  driver_id   uuid references public.profiles (id) on delete set null,
  created_at  timestamptz not null default now()
);

create index transactions_bus_date_idx on public.transactions (bus_id, date desc);
create index transactions_driver_idx   on public.transactions (driver_id);

-- Seguridad a nivel de fila (RLS) ---------------------------------------------
alter table public.profiles     enable row level security;
alter table public.buses        enable row level security;
alter table public.transactions enable row level security;

-- Helper: ¿el usuario actual es admin?
create or replace function public.is_admin()
returns boolean language sql security definer stable as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  );
$$;

-- Perfiles: cada quien ve su perfil; los admin ven y editan todos.
create policy "perfiles visibles" on public.profiles
  for select using (auth.uid() = id or public.is_admin());
create policy "admin gestiona perfiles" on public.profiles
  for all using (public.is_admin()) with check (public.is_admin());

-- Buses: cualquier usuario autenticado los ve; solo admin los edita.
create policy "buses visibles" on public.buses
  for select using (auth.role() = 'authenticated');
create policy "admin edita buses" on public.buses
  for all using (public.is_admin()) with check (public.is_admin());

-- Movimientos: todos los autenticados leen; el conductor crea/edita los suyos;
-- el admin hace todo.
create policy "movimientos visibles" on public.transactions
  for select using (auth.role() = 'authenticated');
create policy "conductor registra" on public.transactions
  for insert with check (driver_id = auth.uid() or public.is_admin());
create policy "conductor edita lo suyo" on public.transactions
  for update using (driver_id = auth.uid() or public.is_admin());
create policy "borrar propios o admin" on public.transactions
  for delete using (driver_id = auth.uid() or public.is_admin());
