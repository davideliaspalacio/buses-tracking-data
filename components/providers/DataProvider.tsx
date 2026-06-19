"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { Bus, NewTransaction, Transaction } from "@/lib/types";
import { repo } from "@/lib/repository";
import { DEFAULT_BUS } from "@/lib/mock-data";

interface DataContextValue {
  transactions: Transaction[];
  bus: Bus;
  loading: boolean;
  addTransaction: (input: NewTransaction) => Promise<void>;
  updateTransaction: (id: string, patch: Partial<NewTransaction>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  saveBus: (bus: Bus) => Promise<void>;
  reseedDemo: () => Promise<void>;
  clearAll: () => Promise<void>;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [bus, setBus] = useState<Bus>(DEFAULT_BUS);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const [txs, buses] = await Promise.all([
      repo.listTransactions(),
      repo.listBuses(),
    ]);
    setTransactions(txs);
    setBus(buses[0] ?? DEFAULT_BUS);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      await refresh();
      if (active) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [refresh]);

  const addTransaction = useCallback(
    async (input: NewTransaction) => {
      await repo.createTransaction(input);
      await refresh();
    },
    [refresh],
  );

  const updateTransaction = useCallback(
    async (id: string, patch: Partial<NewTransaction>) => {
      await repo.updateTransaction(id, patch);
      await refresh();
    },
    [refresh],
  );

  const deleteTransaction = useCallback(
    async (id: string) => {
      await repo.deleteTransaction(id);
      await refresh();
    },
    [refresh],
  );

  const saveBus = useCallback(
    async (b: Bus) => {
      await repo.saveBus(b);
      await refresh();
    },
    [refresh],
  );

  const reseedDemo = useCallback(async () => {
    await repo.reseedDemo();
    await refresh();
  }, [refresh]);

  const clearAll = useCallback(async () => {
    await repo.clearAll();
    await refresh();
  }, [refresh]);

  return (
    <DataContext.Provider
      value={{
        transactions,
        bus,
        loading,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        saveBus,
        reseedDemo,
        clearAll,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData debe usarse dentro de DataProvider");
  return ctx;
}
