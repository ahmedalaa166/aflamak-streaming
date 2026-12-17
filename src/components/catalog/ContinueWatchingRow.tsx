"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { History, Play } from "lucide-react";
import { useAuth } from "@/features/auth/AuthContext";

export function ContinueWatchingRow() {
  const { user } = useAuth();
  if (!user || user.watchHistory.length === 0) return null;

  return (
    <section className="space-y-4">
      <div className="flex items-center gap-3">
        <span className="w-1.5 h-7 rounded-full bg-[#E50920]" />
        <History className="w-5 h-5 text-[#E50920]" />
        <h2 className="text-xl sm:text-2xl font-extrabold text-white">متابعة المشاهدة</h2>
      </div>
      <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
        {user.watchHistory.map((h) => {
          const pct = h.durationSeconds
            ? Math.min(100, Math.round((h.progressSeconds / h.durationSeconds) * 100))
            : 0;
          const href =
            h.episodePath ||
            (h.contentKind === "series" ? `/series/${h.contentSlug}` : `/movie/${h.contentSlug}?watch=1`);
          return (
            <Link
              key={`${h.contentKind}-${h.contentId}`}
              href={href}
              className="group w-[220px] shrink-0 rounded-2xl overflow-hidden bg-[#101B2B] border border-white/10 hover:border-[#E50920] transition"
            >
              <div className="relative aspect-video w-full">
                <Image src={h.posterUrl} alt={h.title} fill sizes="220px" className="object-cover" />
                <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
                  <span className="w-10 h-10 rounded-full bg-[#E50920] flex items-center justify-center">
                    <Play className="w-4 h-4 fill-white text-white" />
                  </span>
                </div>
                <div className="absolute bottom-0 inset-x-0 h-1.5 bg-white/20">
                  <div className="h-full bg-[#E50920]" style={{ width: `${pct}%` }} />
                </div>
              </div>
              <div className="p-3">
                <p className="text-sm font-bold text-white truncate">{h.title}</p>
                <p className="text-[11px] text-[#A0A8B5] truncate">
                  {h.episodeLabel || `مكتمل ${pct}%`}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
