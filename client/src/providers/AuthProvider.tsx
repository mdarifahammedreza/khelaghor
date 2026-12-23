"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { ApiError, apiFetch } from "@/lib/api";
import type { ItemResponse, User } from "@/types";
import type { LoginValues, RegisterValues } from "@/lib/validators/auth";

type AuthContextValue = {
  user: User | null;
  isLoading: boolean;
  login: (values: LoginValues) => Promise<User>;
  loginWithGoogle: (credential: string) => Promise<User>;
  register: (values: Omit<RegisterValues, "confirmPassword">) => Promise<User>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export const ME_QUERY_KEY = ["auth", "me"];

// 401 from /auth/me just means "not logged in", so it returns null instead of throwing.
async function fetchMe() {
  try {
    const res = await apiFetch<ItemResponse<User>>("/auth/me");
    return res.data;
  } catch (error) {
    if (error instanceof ApiError && (error.status === 401 || error.status === 403)) return null;
    throw error;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ME_QUERY_KEY, queryFn: fetchMe });

  // After login/register the server sets the cookie. We save the returned user so the UI updates at once.
  const saveUser = (user: User | null) => {
    queryClient.setQueryData(ME_QUERY_KEY, user);
  };

  const login = async (values: LoginValues) => {
    const res = await apiFetch<ItemResponse<User>>("/auth/login", { method: "POST", body: JSON.stringify(values) });
    saveUser(res.data);
    return res.data;
  };

  const loginWithGoogle = async (credential: string) => {
    const res = await apiFetch<ItemResponse<User>>("/auth/google", {
      method: "POST",
      body: JSON.stringify({ credential }),
    });
    saveUser(res.data);
    return res.data;
  };

  const register = async (values: Omit<RegisterValues, "confirmPassword">) => {
    const res = await apiFetch<ItemResponse<User>>("/auth/register", { method: "POST", body: JSON.stringify(values) });
    saveUser(res.data);
    return res.data;
  };

  const logout = async () => {
    await apiFetch("/auth/logout", { method: "POST" });
    // Forget every cached query, so the next user never sees the previous user's data.
    queryClient.clear();
    saveUser(null);
  };

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ME_QUERY_KEY });
  };

  const value: AuthContextValue = {
    user: data ?? null,
    isLoading,
    login,
    loginWithGoogle,
    register,
    logout,
    refresh,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
