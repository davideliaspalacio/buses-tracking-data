import type { Bus, CategoryId, Transaction, User } from "./types";
import { addDaysISO, parseISODate, todayISO } from "./format";
import { uid } from "./utils";

// ---------------------------------------------------------------------------
// Datos por defecto. Al ser un MVP, sembramos un bus, un dueño y dos
// conductores, más ~90 días de movimientos realistas (en COP) para que las
// métricas e históricos tengan de dónde alimentarse desde el primer arranque.
// ---------------------------------------------------------------------------

export const DEFAULT_BUS: Bus = {
  id: "bus_principal",
  placa: "WGT-482",
  marca: "Chevrolet",
  modelo: "NPR Busetón",
  anio: 2017,
  ruta: "Intermunicipal · Centro – Terminal",
};

export const DEFAULT_USERS: User[] = [
  { id: "u_german", name: "Germán Ríos", role: "admin", pin: "1111", color: "#4f46e5" },
  { id: "u_carlos", name: "Carlos Mejía", role: "conductor", pin: "2222", color: "#0d9488" },
  { id: "u_andres", name: "Andrés Soto", role: "conductor", pin: "3333", color: "#d97706" },
];

const DRIVER_IDS = ["u_carlos", "u_andres"];

/** PRNG determinista para que los datos demo sean estables. */
function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateSeedTransactions(
  busId = DEFAULT_BUS.id,
  driverIds = DRIVER_IDS,
): Transaction[] {
  const rng = mulberry32(20240617);
  const between = (min: number, max: number) => min + rng() * (max - min);
  const round = (n: number, step = 1000) => Math.round(n / step) * step;
  const chance = (p: number) => rng() < p;

  const txs: Transaction[] = [];
  const today = todayISO();
  const DAYS = 90;

  const add = (
    date: string,
    type: Transaction["type"],
    category: CategoryId,
    amount: number,
    note: string,
    driverId: string,
  ) => {
    txs.push({
      id: uid("tx"),
      busId,
      type,
      category,
      amount: Math.max(0, Math.round(amount)),
      date,
      note,
      driverId,
      createdAt: `${date}T18:30:00.000Z`,
    });
  };

  for (let i = DAYS; i >= 0; i--) {
    const date = addDaysISO(today, -i);
    const weekday = parseISODate(date).getDay(); // 0 = domingo
    const driver = driverIds[Math.floor(i / 6) % driverIds.length];

    // Día de descanso (algunos domingos) o varado por mantenimiento.
    const restDay = weekday === 0 && chance(0.55);
    const breakdown = !restDay && chance(0.04);

    if (restDay) continue;

    if (breakdown) {
      add(date, "gasto", "mantenimiento", round(between(180_000, 520_000)), "Varada — reparación", driver);
      if (chance(0.6)) {
        add(date, "gasto", "repuestos", round(between(90_000, 380_000)), "Repuestos", driver);
      }
      continue;
    }

    // Recaudo del día, con variación por día de la semana.
    const factor = [0.7, 1.0, 1.0, 1.0, 1.05, 1.18, 1.2][weekday];
    const recaudo = round(320_000 * factor * between(0.85, 1.18), 500);
    add(date, "ingreso", "recaudo", recaudo, "Recaudo del día", driver);

    if (chance(0.12)) {
      add(date, "ingreso", "otros_ingresos", round(between(15_000, 70_000), 500), "Encomiendas", driver);
    }

    // Combustible casi a diario.
    if (chance(0.92)) {
      add(date, "gasto", "combustible", round(between(120_000, 185_000)), "Tanqueada ACPM", driver);
    }
    // Peajes en ruta intermunicipal.
    if (chance(0.85)) {
      add(date, "gasto", "peajes", round(between(18_000, 42_000), 500), "Peajes ruta", driver);
    }
    // Lavado un par de veces por semana.
    if (chance(0.28)) {
      add(date, "gasto", "lavado", round(between(12_000, 22_000), 500), "Lavado", driver);
    }
    // Mantenimiento menor esporádico.
    if (chance(0.05)) {
      add(date, "gasto", "mantenimiento", round(between(60_000, 240_000)), "Cambio de aceite / ajuste", driver);
    }
    // Multa rara.
    if (chance(0.015)) {
      add(date, "gasto", "multas", round(between(150_000, 420_000)), "Comparendo", driver);
    }
    // Pago semanal al conductor (sábados).
    if (weekday === 6) {
      add(date, "gasto", "salario", round(between(360_000, 430_000)), "Pago semanal conductor", driver);
    }
  }

  // Gastos fijos puntuales del periodo.
  add(addDaysISO(today, -78), "gasto", "seguro", 850_000, "SOAT anual", "u_german");
  add(addDaysISO(today, -64), "gasto", "impuestos", 318_000, "Impuesto rodamiento", "u_german");

  return txs;
}
