"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { User } from "@/lib/types";
import { repo } from "@/lib/repository";
import { STORAGE_KEYS, readString, removeKey, writeString } from "@/lib/storage";

interface AuthContextValue {
  users: User[];
  currentUser: User | null;
  ready: boolean;
  login: (userId: string, pin: string) => boolean;
  logout: () => void;
  saveUser: (user: User) => Promise<void>;
  deleteUser: (id: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    repo.listUsers().then((us) => {
      if (!active) return;
      setUsers(us);
      const sid = readString(STORAGE_KEYS.session);
      setCurrentUser(sid ? (us.find((u) => u.id === sid) ?? null) : null);
      setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(
    (userId: string, pin: string) => {
      const u = users.find((x) => x.id === userId);
      if (!u || u.pin !== pin) return false;
      setCurrentUser(u);
      writeString(STORAGE_KEYS.session, u.id);
      return true;
    },
    [users],
  );

  const logout = useCallback(() => {
    setCurrentUser(null);
    removeKey(STORAGE_KEYS.session);
  }, []);

  const saveUser = useCallback(async (user: User) => {
    await repo.saveUser(user);
    setUsers(await repo.listUsers());
  }, []);

  const deleteUser = useCallback(async (id: string) => {
    await repo.deleteUser(id);
    setUsers(await repo.listUsers());
  }, []);

  return (
    <AuthContext.Provider
      value={{ users, currentUser, ready, login, logout, saveUser, deleteUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return ctx;
}
