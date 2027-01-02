"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { User } from "@supabase/supabase-js";
import { getSupabaseBrowser } from "@/lib/supabaseBrowser";

export type AuthResult = { ok: boolean; message?: string; needsConfirm?: boolean };
export type AuthModalMode = "login" | "register" | "forgot";

interface AuthContextValue {
  user: User | null;
  ready: boolean;
  modalOpen: boolean;
  modalMode: AuthModalMode;
  setModalMode: (m: AuthModalMode) => void;
  openAuth: (mode?: AuthModalMode) => void;
  closeAuth: () => void;
  /** Runs fn now if signed in; otherwise opens login/register and runs fn after success. */
  requireAuth: (fn: () => void) => boolean;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (
    name: string,
    email: string,
    password: string,
    phone: string
  ) => Promise<AuthResult>;
  resetPassword: (email: string, locale: string) => Promise<AuthResult>;
  updatePassword: (newPassword: string) => Promise<AuthResult>;
  updateProfile: (fullName: string, phone: string) => Promise<AuthResult>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<AuthModalMode>("login");
  const pending = useRef<(() => void) | null>(null);

  useEffect(() => {
    const sb = getSupabaseBrowser();
    let alive = true;
    sb.auth.getSession().then(({ data }) => {
      if (!alive) return;
      setUser(data.session?.user ?? null);
      setReady(true);
    });
    const { data: sub } = sb.auth.onAuthStateChange((_evt, session) => {
      setUser(session?.user ?? null);
    });
    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const flushPending = useCallback(() => {
    const fn = pending.current;
    pending.current = null;
    if (fn) setTimeout(fn, 0);
  }, []);

  // Close auth modal & run any queued action as soon as a session appears
  useEffect(() => {
    if (user && modalOpen) {
      setModalOpen(false);
      flushPending();
    }
  }, [user, modalOpen, flushPending]);

  const openAuth = useCallback((mode: AuthModalMode = "login") => {
    setModalMode(mode);
    setModalOpen(true);
  }, []);

  const closeAuth = useCallback(() => {
    pending.current = null;
    setModalOpen(false);
  }, []);

  const requireAuth = useCallback(
    (fn: () => void) => {
      if (user) {
        fn();
        return true;
      }
      pending.current = fn;
      openAuth("login");
      return false;
    },
    [user, openAuth]
  );

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await getSupabaseBrowser().auth.signInWithPassword({
      email,
      password,
    });
    if (error) return { ok: false, message: error.message };
    return { ok: true };
  }, []);

  const signUp = useCallback(
    async (name: string, email: string, password: string, phone: string) => {
      const { data, error } = await getSupabaseBrowser().auth.signUp({
        email,
        password,
        options: {
          data: { full_name: name, phone, source: "website" },
          // send the confirmation link back to the live site (not the Supabase default Site URL)
          emailRedirectTo:
            typeof window !== "undefined"
              ? `${window.location.origin}/${window.location.pathname.split("/")[1] || "en"}`
              : "https://www.kbchrono.com/en",
        },
      });
      if (error) return { ok: false, message: error.message };
      if (!data.session) return { ok: true, needsConfirm: true };
      return { ok: true };
    },
    []
  );

  const resetPassword = useCallback(async (email: string, locale: string) => {
    const origin =
      typeof window !== "undefined"
        ? window.location.origin
        : "https://www.kbchrono.com";
    const { error } = await getSupabaseBrowser().auth.resetPasswordForEmail(
      email,
      { redirectTo: `${origin}/${locale}/reset-password` }
    );
    if (error) return { ok: false, message: error.message };
    return { ok: true };
  }, []);

  const updatePassword = useCallback(async (newPassword: string) => {
    const { error } = await getSupabaseBrowser().auth.updateUser({
      password: newPassword,
    });
    if (error) return { ok: false, message: error.message };
    return { ok: true };
  }, []);

  const updateProfile = useCallback(async (fullName: string, phone: string) => {
    const sb = getSupabaseBrowser();
    const { data, error } = await sb.auth.updateUser({
      data: { full_name: fullName, phone },
    });
    if (error) return { ok: false, message: error.message };
    if (data.user) {
      await sb
        .from("customers")
        .update({ full_name: fullName, phone })
        .eq("id", data.user.id);
      setUser(data.user);
    }
    return { ok: true };
  }, []);

  const signOut = useCallback(async () => {
    await getSupabaseBrowser().auth.signOut();
  }, []);

  const value = useMemo(
    () => ({
      user,
      ready,
      modalOpen,
      modalMode,
      setModalMode,
      openAuth,
      closeAuth,
      requireAuth,
      signIn,
      signUp,
      resetPassword,
      updatePassword,
      updateProfile,
      signOut,
    }),
    [
      user,
      ready,
      modalOpen,
      modalMode,
      openAuth,
      closeAuth,
      requireAuth,
      signIn,
      signUp,
      resetPassword,
      updatePassword,
      updateProfile,
      signOut,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
