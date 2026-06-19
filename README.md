# 🚌 Buses Germán — Control de cuentas

App web (mobile-first) para llevar las cuentas de un bus: **recaudo, gastos,
históricos y métricas**, con roles de **administrador** (dueño) y **conductor**.

Reemplaza el Excel por una herramienta donde el conductor registra el día a día
y el dueño analiza el negocio.

## Estado: MVP

- Datos **de demostración** (mock) guardados en **localStorage** del navegador.
- Listo para conectar **Supabase** sin tocar la interfaz → ver
  [`supabase/README.md`](./supabase/README.md).

## Arranque

```bash
npm install
npm run dev        # http://localhost:3000
```

### Usuarios demo (PIN)

| Usuario       | Rol           | PIN    |
| ------------- | ------------- | ------ |
| Germán Ríos   | Administrador | `1111` |
| Carlos Mejía  | Conductor     | `2222` |
| Andrés Soto   | Conductor     | `3333` |

## Funciones

- **Resumen** — KPIs del mes (ingresos, gastos, utilidad, margen), neto de hoy,
  tendencia de 14 días y desglose de gastos por categoría.
- **Registrar** — captura rápida del recaudo y gastos del día (lo principal del
  conductor), con categorías, montos rápidos y lo registrado hoy.
- **Movimientos** — historial completo: búsqueda, filtros (tipo, categoría,
  fechas, conductor), edición/borrado y **exportar a CSV/Excel**.
- **Métricas** (admin) — comparativos por periodo, resultado por mes, gastos por
  categoría y aporte por conductor.
- **Ajustes** (admin) — datos del bus, gestión de usuarios y datos demo.

Roles: el **conductor** ve Resumen, Movimientos y Registrar; el **admin** además
ve Métricas y Ajustes.

## Arquitectura

```
app/                  Next.js App Router (entry + layout + estilos)
components/
  auth/               Pantalla de login (PIN mock)
  charts/             Gráficas en SVG/CSS (sin dependencias)
  forms/              Formulario de movimiento (reutilizable)
  layout/             AppShell (nav móvil + sidebar) y navegación
  providers/          Auth, Data y Toast (Context)
  transactions/       Fila de movimiento
  ui/                 Botones, tarjetas, campos, sheets, íconos
  views/              Resumen, Registrar, Movimientos, Métricas, Ajustes
lib/
  types.ts            Modelo de dominio (fuente de verdad)
  repository.ts       Capa de datos (interfaz + impl. localStorage)
  mock-data.ts        Generador de ~90 días de datos demo
  metrics.ts          Agregaciones (totales, series, por categoría/conductor)
  format.ts           Moneda COP y fechas (es-CO)
  export.ts           Exportación a CSV
supabase/             Esquema + guía de migración a la nube (paso 2)
```

**Clave:** toda la app habla con la interfaz `BusRepository`. Migrar de
localStorage a Supabase es cambiar **una sola línea** en `lib/repository.ts`.

## Stack

Next.js 16 · React 19 · TypeScript · Tailwind CSS v4 · localStorage (mock).
Sin librerías de gráficas ni de estado: todo a mano para un bundle liviano.
