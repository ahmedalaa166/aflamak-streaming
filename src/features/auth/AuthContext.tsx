"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { PublicUser, WatchHistoryRecord } from "@/types/platform";

interface ToastItem {
  id: string;
  message: string;
  tone: "success" | "error" | "info";
}

interface AuthContextValue {
  user: PublicUser | null;
  loading: boolean;
  notify: (message: string, tone?: ToastItem["tone"]) => void;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
  toggleFavorite: (key: string) => Promise<void>;
  toggleWatchlist: (key: string) => Promise<void>;
  saveWatchHistory: (entry: Omit<WatchHistoryRecord, "lastWatchedAt">) => Promise<void>;
  rateContent: (key: string, score: number) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const notify = useCallback((message: string, tone: ToastItem["tone"] = "info") => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { user: PublicUser | null };
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    notify("تم تسجيل الخروج بنجاح", "info");
  }, [notify]);

  const toggleFavorite = useCallback(
    async (key: string) => {
      if (!user) {
        notify("يرجى تسجيل الدخول لحفظ المفضلة", "error");
        return;
      }
      const res = await fetch("/api/user/engagement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "favorite", key }),
      });
      if (!res.ok) return;
      const data = (await res.json()) as { favorites: string[] };
      setUser((prev) => (prev ? { ...prev, favorites: data.favorites } : prev));
      notify(data.favorites.includes(key) ? "أُضيف إلى المفضلة" : "أُزيل من المفضلة", "success");
    },
    [user, notify]
  );

  const toggleWatchlist = useCallback(
    async (key: string) => {
      if (!user) {
        notify("يرجى تسجيل الدخول لحفظ قائمة المشاهدة", "error");
        return;
      }
      const res = await fetch("/api/user/engagement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "watchlist", key }),
      });
      if (!res.ok) return;
      const data = (await res.json()) as { watchlist: string[] };
      setUser((prev) => (prev ? { ...prev, watchlist: data.watchlist } : prev));
      notify(data.watchlist.includes(key) ? "أُضيف لقائمة المشاهدة" : "أُزيل من قائمة المشاهدة", "success");
    },
    [user, notify]
  );

  const saveWatchHistory = useCallback(
    async (entry: Omit<WatchHistoryRecord, "lastWatchedAt">) => {
      if (!user) return;
      const res = await fetch("/api/user/engagement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "history", entry }),
      });
      if (res.ok) {
        const data = (await res.json()) as { watchHistory: WatchHistoryRecord[] };
        setUser((prev) => (prev ? { ...prev, watchHistory: data.watchHistory } : prev));
      }
    },
    [user]
  );

  const rateContent = useCallback(
    async (key: string, score: number) => {
      if (!user) {
        notify("سجّل الدخول لتقييم العمل", "error");
        return;
      }
      const res = await fetch("/api/user/engagement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "rate", key, score }),
      });
      if (res.ok) {
        const data = (await res.json()) as { ratings: Record<string, number> };
        setUser((prev) => (prev ? { ...prev, ratings: data.ratings } : prev));
        notify(`تم حفظ تقييمك (${score}/10)`, "success");
      }
    },
    [user, notify]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        notify,
        refreshUser,
        logout,
        toggleFavorite,
        toggleWatchlist,
        saveWatchHistory,
        rateContent,
      }}
    >
      {children}
      <div className="fixed top-20 left-4 z-[90] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto rounded-xl px-4 py-3 text-sm font-bold shadow-2xl border backdrop-blur-xl ${
              t.tone === "error"
                ? "bg-red-950/90 border-red-500/40 text-red-100"
                : t.tone === "success"
                  ? "bg-emerald-950/90 border-emerald-500/40 text-emerald-100"
                  : "bg-[#101B2B]/95 border-white/15 text-white"
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
