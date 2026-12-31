"use client";
import { useCartStore } from "@/stores/useCartStore";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  fetchServerSession,
  logoutSession,
  setMockSessionByEmail,
} from "@/services/auth.service";
import type { AuthSession, AuthenticatedUser } from "@/types/auth.types";

interface AuthContextValue {
  session: AuthSession | null;
  user: AuthenticatedUser | null;
  isLoading: boolean;
  setSession: (session: AuthSession | null) => void;
  switchMockUser: (email: string) => AuthSession | null;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const [session, setSessionState] = useState<AuthSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchServerSession()
      .then((existing) => {
        if (active) setSessionState(existing);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const setSession = useCallback(
    (next: AuthSession | null) => {
      setSessionState(next);
      queryClient.clear();
      useCartStore.getState().clearCart();
    },
    [queryClient],
  );

  useEffect(() => {
    if (!session) return;
    const expire = () => {
      setSession(null);
      window.location.replace("/session-expired");
    };
    const duration = Date.parse(session.expiresAt) - Date.now();
    const timer =
      Number.isFinite(duration) && duration < 2147483647
        ? window.setTimeout(expire, Math.max(duration, 0))
        : undefined;
    window.addEventListener("retailflow:unauthorized", expire);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("retailflow:unauthorized", expire);
    };
  }, [session, setSession]);

  const switchMockUser = useCallback(
    (email: string) => {
      queryClient.clear();
      useCartStore.getState().clearCart();
      const next = setMockSessionByEmail(email);
      setSessionState(next);
      return next;
    },
    [queryClient],
  );

  const logout = useCallback(async () => {
    await logoutSession();
    queryClient.clear();
    useCartStore.getState().clearCart();
    setSessionState(null);
  }, [queryClient]);

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        isLoading,
        setSession,
        switchMockUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuthContext must be used inside AuthProvider");
  }
  return ctx;
}
