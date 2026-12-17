"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Bookmark, Heart, History, LogOut, ShieldCheck } from "lucide-react";
import type { CatalogCardItem } from "@/types/platform";
import { useAuth } from "@/features/auth/AuthContext";
import { MediaCard } from "@/components/catalog/MediaCard";

export function ProfileClient({ recentCatalog }: { recentCatalog: CatalogCardItem[] }) {
  const { user, loading, logout } = useAuth();
  const [tab, setTab] = useState<"history" | "favorites" | "watchlist">("history");

  if (loading) return <div className="pt-32 text-center text-[#A0A8B5]">جارٍ التحميل...</div>;
  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 pt-32 pb-16 text-center space-y-4">
        <h1 className="text-3xl font-black text-white">حسابي</h1>
        <p className="text-[#A0A8B5] text-sm">سجّل الدخول لعرض مفضلاتك وقائمة المشاهدة وسجل المشاهدة.</p>
        <Link href="/login" className="inline-block px-6 py-3 rounded-xl bg-[#E50920] text-white font-bold text-sm">تسجيل الدخول</Link>
      </div>
    );
  }

  const favItems = recentCatalog.filter((c) => user.favorites.includes(`${c.kind}:${c.id}`));
  const watchItems = recentCatalog.filter((c) => user.watchlist.includes(`${c.kind}:${c.id}`));
  const isAdmin = user.role === "super_admin" || user.role === "admin" || user.role === "moderator";

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16 space-y-8">
      <div className="p-6 rounded-3xl bg-[#101B2B] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[#E50920] flex items-center justify-center text-2xl font-black text-white">
            {user.fullName.charAt(0)}
          </div>
          <div>
            <h1 className="text-2xl font-black text-white">{user.fullName}</h1>
            <p className="text-xs text-[#A0A8B5]">@{user.username} • {user.email}</p>
          </div>
        </div>
        <div className="flex gap-2">
          {isAdmin && (
            <Link href="/admin" className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#E50920]/20 border border-[#E50920]/40 text-red-200 font-bold text-xs">
              <ShieldCheck className="w-4 h-4" />
              <span>لوحة الإدارة</span>
            </Link>
          )}
          <button onClick={logout} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#080F1B] text-white font-bold text-xs">
            <LogOut className="w-4 h-4" />
            <span>خروج</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button onClick={() => setTab("history")} className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold ${tab === "history" ? "bg-[#E50920] text-white" : "bg-[#101B2B] text-[#A0A8B5]"}`}>
          <History className="w-4 h-4" />
          <span>سجل المشاهدة ({user.watchHistory.length})</span>
        </button>
        <button onClick={() => setTab("favorites")} className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold ${tab === "favorites" ? "bg-[#E50920] text-white" : "bg-[#101B2B] text-[#A0A8B5]"}`}>
          <Heart className="w-4 h-4" />
          <span>المفضلة ({favItems.length})</span>
        </button>
        <button onClick={() => setTab("watchlist")} className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold ${tab === "watchlist" ? "bg-[#E50920] text-white" : "bg-[#101B2B] text-[#A0A8B5]"}`}>
          <Bookmark className="w-4 h-4" />
          <span>قائمة المشاهدة ({watchItems.length})</span>
        </button>
      </div>

      {tab === "history" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {user.watchHistory.length === 0 ? (
            <p className="col-span-full text-[#A0A8B5] text-sm">لا يوجد سجل مشاهدة بعد.</p>
          ) : (
            user.watchHistory.map((h) => (
              <Link
                key={`${h.contentKind}-${h.contentId}`}
                href={h.episodePath || (h.contentKind === "series" ? `/series/${h.contentSlug}` : `/movie/${h.contentSlug}?watch=1`)}
                className="p-4 rounded-2xl bg-[#101B2B] border border-white/10 hover:border-[#E50920] transition"
              >
                <p className="font-bold text-white text-sm">{h.title}</p>
                <p className="text-xs text-[#A0A8B5] mt-1">{h.episodeLabel || "استكمل المشاهدة"}</p>
              </Link>
            ))
          )}
        </div>
      )}

      {tab === "favorites" && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {favItems.map((item) => <MediaCard key={`${item.kind}-${item.id}`} item={item} />)}
        </div>
      )}

      {tab === "watchlist" && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {watchItems.map((item) => <MediaCard key={`${item.kind}-${item.id}`} item={item} />)}
        </div>
      )}
    </div>
  );
}
