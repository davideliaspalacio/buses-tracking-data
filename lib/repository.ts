import type {
  Bus,
  NewTransaction,
  Transaction,
  TxFilter,
  User,
} from "./types";
import {
  STORAGE_KEYS,
  readJSON,
  readString,
  removeKey,
  writeJSON,
  writeString,
} from "./storage";
import {
  DEFAULT_BUS,
  DEFAULT_USERS,
  generateSeedTransactions,
} from "./mock-data";
import { categoryLabel } from "./constants";
import { uid } from "./utils";

/**
 * Contrato de acceso a datos. Hoy lo implementa `LocalStorageRepository`.
 * Cuando el cliente apruebe, se crea un `SupabaseRepository` con esta MISMA
 * interfaz y la UI no cambia ni una línea. Guía e implementación de ejemplo
 * en `supabase/README.md` y el esquema en `supabase/schema.sql`.
 */
export interface BusRepository {
  listBuses(): Promise<Bus[]>;
  saveBus(bus: Bus): Promise<Bus>;

  listUsers(): Promise<User[]>;
  saveUser(user: User): Promise<User>;
  deleteUser(id: string): Promise<void>;

  listTransactions(filter?: TxFilter): Promise<Transaction[]>;
  createTransaction(input: NewTransaction): Promise<Transaction>;
  updateTransaction(id: string, patch: Partial<NewTransaction>): Promise<Transaction>;
  deleteTransaction(id: string): Promise<void>;

  /** Restablece los datos demo. */
  reseedDemo(): Promise<void>;
  /** Borra absolutamente todo. */
  clearAll(): Promise<void>;
}

function matchesFilter(t: Transaction, f?: TxFilter): boolean {
  if (!f) return true;
  if (f.type && f.type !== "all" && t.type !== f.type) return false;
  if (f.category && f.category !== "all" && t.category !== f.category) return false;
  if (f.driverId && f.driverId !== "all" && t.driverId !== f.driverId) return false;
  if (f.from && t.date < f.from) return false;
  if (f.to && t.date > f.to) return false;
  if (f.search) {
    const q = f.search.trim().toLowerCase();
    if (q) {
      const hay = `${t.note} ${categoryLabel(t.category)}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
  }
  return true;
}

function sortByDateDesc(list: Transaction[]): Transaction[] {
  return [...list].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return a.createdAt < b.createdAt ? 1 : -1;
  });
}

class LocalStorageRepository implements BusRepository {
  private ensureSeeded(): void {
    if (readString(STORAGE_KEYS.seeded)) return;
    writeJSON(STORAGE_KEYS.buses, [DEFAULT_BUS]);
    writeJSON(STORAGE_KEYS.users, DEFAULT_USERS);
    writeJSON(STORAGE_KEYS.transactions, generateSeedTransactions());
    writeString(STORAGE_KEYS.seeded, "1");
  }

  private readTx(): Transaction[] {
    this.ensureSeeded();
    return readJSON<Transaction[]>(STORAGE_KEYS.transactions, []);
  }

  async listBuses(): Promise<Bus[]> {
    this.ensureSeeded();
    return readJSON<Bus[]>(STORAGE_KEYS.buses, [DEFAULT_BUS]);
  }

  async saveBus(bus: Bus): Promise<Bus> {
    const buses = await this.listBuses();
    const idx = buses.findIndex((b) => b.id === bus.id);
    if (idx >= 0) buses[idx] = bus;
    else buses.push(bus);
    writeJSON(STORAGE_KEYS.buses, buses);
    return bus;
  }

  async listUsers(): Promise<User[]> {
    this.ensureSeeded();
    return readJSON<User[]>(STORAGE_KEYS.users, DEFAULT_USERS);
  }

  async saveUser(user: User): Promise<User> {
    const users = await this.listUsers();
    const idx = users.findIndex((u) => u.id === user.id);
    if (idx >= 0) users[idx] = user;
    else users.push(user);
    writeJSON(STORAGE_KEYS.users, users);
    return user;
  }

  async deleteUser(id: string): Promise<void> {
    const users = (await this.listUsers()).filter((u) => u.id !== id);
    writeJSON(STORAGE_KEYS.users, users);
  }

  async listTransactions(filter?: TxFilter): Promise<Transaction[]> {
    const all = this.readTx().filter((t) => matchesFilter(t, filter));
    return sortByDateDesc(all);
  }

  async createTransaction(input: NewTransaction): Promise<Transaction> {
    const tx: Transaction = {
      ...input,
      id: uid("tx"),
      createdAt: new Date().toISOString(),
    };
    const all = this.readTx();
    all.push(tx);
    writeJSON(STORAGE_KEYS.transactions, all);
    return tx;
  }

  async updateTransaction(
    id: string,
    patch: Partial<NewTransaction>,
  ): Promise<Transaction> {
    const all = this.readTx();
    const idx = all.findIndex((t) => t.id === id);
    if (idx < 0) throw new Error(`Movimiento no encontrado: ${id}`);
    all[idx] = { ...all[idx], ...patch };
    writeJSON(STORAGE_KEYS.transactions, all);
    return all[idx];
  }

  async deleteTransaction(id: string): Promise<void> {
    const all = this.readTx().filter((t) => t.id !== id);
    writeJSON(STORAGE_KEYS.transactions, all);
  }

  async reseedDemo(): Promise<void> {
    writeJSON(STORAGE_KEYS.buses, [DEFAULT_BUS]);
    writeJSON(STORAGE_KEYS.users, DEFAULT_USERS);
    writeJSON(STORAGE_KEYS.transactions, generateSeedTransactions());
    writeString(STORAGE_KEYS.seeded, "1");
  }

  async clearAll(): Promise<void> {
    writeJSON(STORAGE_KEYS.transactions, []);
    writeJSON(STORAGE_KEYS.buses, [DEFAULT_BUS]);
    writeJSON(STORAGE_KEYS.users, DEFAULT_USERS);
    removeKey(STORAGE_KEYS.session);
    writeString(STORAGE_KEYS.seeded, "1");
  }
}

/** Repositorio activo de la app. Para migrar a Supabase, cambia esta línea. */
export const repo: BusRepository = new LocalStorageRepository();
