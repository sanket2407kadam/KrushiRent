"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { api, clearAuthTokens, hasAuthToken, saveAuthTokens } from "@/lib/api";

export type UserRole = "farmer" | "owner" | "admin";

export type AuthUser = {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  profile: {
    phone: string;
    city: string;
    state: string;
    bio: string;
  };
};

type RegistrationData = {
  email: string;
  first_name: string;
  last_name: string;
  role: "farmer" | "owner";
  password: string;
};

type AuthContextValue = {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegistrationData) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    clearAuthTokens();
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const { data } = await api.get<AuthUser>("/auth/me/");
    setUser(data);
  }, []);

  useEffect(() => {
    let active = true;
    const handleExpired = () => setUser(null);
    window.addEventListener("krushirent:auth-expired", handleExpired);
    const initialize = async () => {
      if (hasAuthToken()) {
        try {
          await refreshUser();
        } catch {
          logout();
        }
      }
      if (active) setLoading(false);
    };
    void Promise.resolve().then(initialize);
    return () => {
      active = false;
      window.removeEventListener("krushirent:auth-expired", handleExpired);
    };
  }, [logout, refreshUser]);

  const login = useCallback(
    async (email: string, password: string) => {
      const { data } = await api.post<{ access: string; refresh: string }>(
        "/auth/token/",
        { email, password },
      );
      saveAuthTokens(data.access, data.refresh);
      await refreshUser();
    },
    [refreshUser],
  );

  const register = useCallback(
    async (input: RegistrationData) => {
      const { data } = await api.post<{
        access: string;
        refresh: string;
        user: AuthUser;
      }>("/auth/register/", input);
      saveAuthTokens(data.access, data.refresh);
      setUser(data.user);
    },
    [],
  );

  const value = useMemo(
    () => ({ user, loading, login, register, logout, refreshUser }),
    [user, loading, login, register, logout, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used within AuthProvider.");
  return value;
}
