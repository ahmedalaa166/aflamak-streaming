"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Bookmark, Heart, Info, Play, Star } from "lucide-react";
import type { CatalogCardItem } from "@/types/platform";
import { useAuth } from "@/features/auth/AuthContext";
import { cn } from "@/lib/utils/helpers";

export function MediaCard({ item }: { item: CatalogCardItem }) {
  const { user, toggleFavorite, toggleWatchlist } = useAuth();
  const key = `${item.kind}:${item.id}`;
  const isFav = user?.favorites.includes(key) ?? false;
  const inWatchlist = user?.watchlist.includes(key) ?? false;
  const href = item.kind === "series" ? `/series/${item.slug}` : `/movie/${item.slug}`;

  return (
    <article className="group relative flex flex-col rounded-2xl overflow-hidden bg-[#101B2B] border border-white/8 transition-all duration-300 hover:-translate-y-1.5 hover:border-[#E50920]/60 hover:shadow-2xl">
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-[#080F1B]">
        <Image
          src={item.posterUrl}
          alt={item.title}
          fill
          sizes="(max-width: 640px) 48vw, (max-width: 1024px) 25vw, 18vw"
          className="object-cover transition-transform duration-500 group-hover:scale-110"
        />

        <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between z-10">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-black/75 text-amber-400 text-xs font-extrabold border border-white/10">
            <Star className="w-3 h-3 fill-amber-400" />
            {item.rating.toFixed(1)}
          </span>
          <span className="px-2 py-0.5 rounded-lg bg-[#E50920] text-white text-[10px] font-extrabold">
            {item.kind === "series" ? "مسلسل" : "فيلم"}
          </span>
        </div>

        <div className="absolute inset-0 bg-gradient-to-t from-[#080F1B] via-[#080F1B]/75 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3 z-10">
          <div className="flex flex-wrap gap-1 mb-2">
            {item.genres.slice(0, 2).map((g) => (
              <span key={g} className="px-2 py-0.5 rounded-md bg-white/15 text-[10px] font-bold text-white">
                {g}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <Link
              href={`${href}?watch=1`}
              className="flex-1 inline-flex items-center justify-center gap-1 py-2 px-2.5 rounded-xl bg-[#E50920] hover:bg-[#B50719] text-white text-xs font-bold"
            >
              <Play className="w-3.5 h-3.5 fill-white" />
              <span>مشاهدة</span>
            </Link>
            <Link href={href} title="التفاصيل" className="p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white">
              <Info className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={() => toggleFavorite(key)}
              title="المفضلة"
              className={cn("p-2 rounded-xl", isFav ? "bg-[#E50920]/25 text-[#E50920]" : "bg-white/15 text-white")}
            >
              <Heart className={cn("w-4 h-4", isFav && "fill-[#E50920]")} />
            </button>
            <button
              type="button"
              onClick={() => toggleWatchlist(key)}
              title="قائمة المشاهدة"
              className={cn("p-2 rounded-xl", inWatchlist ? "bg-amber-500/25 text-amber-400" : "bg-white/15 text-white")}
            >
              <Bookmark className={cn("w-4 h-4", inWatchlist && "fill-amber-400")} />
            </button>
          </div>
        </div>
      </div>

      <Link href={href} className="p-3 flex flex-col gap-1">
        <h3 className="text-sm font-bold text-white line-clamp-1 group-hover:text-[#ff4b5e] transition">
          {item.title}
        </h3>
        <div className="flex items-center justify-between text-[11px] text-[#A0A8B5] font-semibold">
          <span>{item.releaseYear}</span>
          <span className="truncate max-w-[110px]">{item.categoryNameAr}</span>
        </div>
      </Link>
    </article>
  );
}
