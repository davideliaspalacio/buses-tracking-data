// Modelo de dominio · Buses Germán
// Estos tipos son la fuente de verdad tanto para localStorage como para la
// futura integración con Supabase (las columnas de las tablas los reflejan).

export type Role = "admin" | "conductor";

export interface User {
  id: string;
  name: string;
  role: Role;
  /** PIN de 4 dígitos para el login mock. En Supabase se reemplaza por Auth. */
  pin: string;
  /** Color del avatar (hex), solo presentación. */
  color: string;
}

export interface Bus {
  id: string;
  placa: string;
  marca: string;
  modelo: string;
  anio: number;
  ruta: string;
}

export type TxType = "ingreso" | "gasto";

export type CategoryId =
  | "recaudo"
  | "otros_ingresos"
  | "combustible"
  | "peajes"
  | "mantenimiento"
  | "repuestos"
  | "salario"
  | "seguro"
  | "impuestos"
  | "lavado"
  | "multas"
  | "otros_gastos";

export interface Transaction {
  id: string;
  busId: string;
  type: TxType;
  category: CategoryId;
  /** Monto en pesos colombianos (COP), siempre positivo. */
  amount: number;
  /** Fecha del movimiento en formato YYYY-MM-DD. */
  date: string;
  note: string;
  /** Usuario que registró / responsable del movimiento. */
  driverId: string;
  /** Marca de tiempo de creación (ISO). */
  createdAt: string;
}

export type NewTransaction = Omit<Transaction, "id" | "createdAt">;

export interface TxFilter {
  type?: TxType | "all";
  category?: CategoryId | "all";
  driverId?: string | "all";
  /** Rango inclusivo en formato YYYY-MM-DD. */
  from?: string;
  to?: string;
  /** Texto libre que busca en la nota y la categoría. */
  search?: string;
}
