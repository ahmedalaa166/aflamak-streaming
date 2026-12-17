"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Bookmark, Calendar, Clock, Eye, Globe, Heart, Play, Star, User, Video } from "lucide-react";
import type { CatalogCardItem, MovieRecord } from "@/types/platform";
import { useAuth } from "@/features/auth/AuthContext";
import { ProVideoPlayer } from "@/components/player/ProVideoPlayer";
import { HorizontalCarousel } from "./HorizontalCarousel";
import { cn, formatDuration, formatViews } from "@/lib/utils/helpers";

export function MovieDetailClient({
  movie,
  related,
  autoWatch = false,
}: {
  movie: MovieRecord;
  related: CatalogCardItem[];
  autoWatch?: boolean;
}) {
  const { user, toggleFavorite, toggleWatchlist, rateContent } = useAuth();
  const key = `movie:${movie.id}`;
  const isFav = user?.favorites.includes(key) ?? false;
  const inWatch = user?.watchlist.includes(key) ?? false;
  const userScore = user?.ratings[key] ?? 0;

  const [viewMode, setViewMode] = useState<"none" | "watch" | "trailer">(autoWatch ? "watch" : "none");

  return (
    <div className="pb-16">
      <section className="relative min-h-[540px] pt-28 pb-12 overflow-hidden">
        <div className="absolute inset-0">
          <Image src={movie.backdropUrl} alt={movie.title} fill priority sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080F1B] via-[#080F1B]/80 to-[#080F1B]/45" />
          <div className="absolute inset-0 bg-gradient-to-l from-[#080F1B]/95 via-[#080F1B]/60 to-transparent" />
        </div>

        <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-3 hidden sm:block max-w-[260px]">
            <div className="relative aspect-[2/3] rounded-2xl overflow-hidden border border-white/15 shadow-2xl">
              <Image src={movie.posterUrl} alt={movie.title} fill priority sizes="260px" className="object-cover" />
            </div>
          </div>

          <div className="lg:col-span-9 space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <span className="px-3 py-1 rounded-full bg-[#E50920] text-white">{movie.categoryNameAr}</span>
              <span className="px-2.5 py-1 rounded-full bg-white/10 text-white">{movie.releaseYear}</span>
              <span className="px-2.5 py-1 rounded-full bg-white/10 text-white">{movie.country}</span>
              <span className="px-2.5 py-1 rounded-full bg-white/10 text-white">{movie.language}</span>
            </div>

            <div>
              <h1 className="text-3xl sm:text-5xl font-black text-white">{movie.title}</h1>
              <p className="text-[#A0A8B5] font-semibold text-sm sm:text-base mt-1">{movie.originalTitle}</p>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-200 font-semibold">
              <span className="inline-flex items-center gap-1 text-amber-400 font-extrabold">
                <Star className="w-4 h-4 fill-amber-400" />
                {movie.rating.toFixed(1)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#A0A8B5]" />
                {formatDuration(movie.durationMinutes)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[#A0A8B5]" />
                {movie.releaseYear}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-[#A0A8B5]" />
                {movie.language}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Eye className="w-4 h-4 text-[#A0A8B5]" />
                {formatViews(movie.viewsCount)}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {movie.genres.map((g) => (
                <span key={g} className="px-3 py-1 rounded-xl bg-[#101B2B] border border-white/10 text-xs font-bold text-white">
                  {g}
                </span>
              ))}
            </div>

            <p className="text-slate-200 text-sm sm:text-base leading-relaxed max-w-3xl">{movie.description}</p>
            <p className="text-xs sm:text-sm text-[#A0A8B5]">
              المخرج: <strong className="text-white">{movie.director}</strong>
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setViewMode("watch")}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-[#E50920] hover:bg-[#B50719] text-white font-extrabold text-sm red-glow transition"
              >
                <Play className="w-5 h-5 fill-white" />
                <span>شاهد الآن</span>
              </button>
              {movie.trailerUrl && (
                <button
                  type="button"
                  onClick={() => setViewMode("trailer")}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-[#101B2B] hover:bg-white/15 border border-white/15 text-white font-bold text-sm"
                >
                  <Video className="w-4 h-4 text-[#E50920]" />
                  <span>الإعلان الرسمي</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => toggleFavorite(key)}
                className={cn(
                  "inline-flex items-center gap-2 px-4 py-3.5 rounded-2xl border font-bold text-sm",
                  isFav ? "bg-[#E50920]/20 border-[#E50920] text-red-200" : "bg-[#101B2B] border-white/15 text-white"
                )}
              >
                <Heart className={cn("w-4 h-4", isFav && "fill-[#E50920] text-[#E50920]")} />
                <span>المفضلة</span>
              </button>
              <button
                type="button"
                onClick={() => toggleWatchlist(key)}
                className={cn(
                  "inline-flex items-center gap-2 px-4 py-3.5 rounded-2xl border font-bold text-sm",
                  inWatch ? "bg-amber-500/20 border-amber-400 text-amber-300" : "bg-[#101B2B] border-white/15 text-white"
                )}
              >
                <Bookmark className={cn("w-4 h-4", inWatch && "fill-amber-400")} />
                <span>قائمتي</span>
              </button>
            </div>

            {/* User Rating Widget */}
            <div className="flex items-center gap-2 pt-2 text-xs text-[#A0A8B5]">
              <span>قيّم هذا الفيلم:</span>
              {[6, 7, 8, 9, 10].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => rateContent(key, s)}
                  className={cn(
                    "px-2.5 py-1 rounded-lg font-bold border transition",
                    userScore === s
                      ? "bg-amber-500/25 border-amber-400 text-amber-300"
                      : "bg-[#101B2B] border-white/10 text-white hover:border-amber-400/50"
                  )}
                >
                  {s} ★
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 space-y-14 mt-6">
        {viewMode === "watch" && (
          <section className="space-y-4">
            <h2 className="text-xl font-extrabold text-white">مشاهدة {movie.title}</h2>
            <ProVideoPlayer
              sources={movie.sources}
              posterUrl={movie.backdropUrl}
              title={movie.title}
              contentKind="movie"
              contentId={movie.id}
              contentSlug={movie.slug}
            />
          </section>
        )}

        {viewMode === "trailer" && movie.trailerUrl && (
          <section className="space-y-4">
            <h2 className="text-xl font-extrabold text-white">الإعلان الرسمي — {movie.title}</h2>
            <div className="aspect-video w-full rounded-2xl overflow-hidden border border-white/10 bg-black">
              <iframe src={movie.trailerUrl} title={movie.title} className="w-full h-full" allowFullScreen />
            </div>
          </section>
        )}

        {movie.actors.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-1.5 h-7 rounded-full bg-[#E50920]" />
              <h2 className="text-2xl font-extrabold text-white">طاقم التمثيل</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {movie.actors.map((actor) => (
                <div key={actor} className="p-3.5 rounded-2xl bg-[#101B2B] border border-white/10 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#E50920]/20 flex items-center justify-center shrink-0">
                    <User className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-sm font-bold text-white truncate">{actor}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        <HorizontalCarousel title="أفلام مشابهة ومقترحة" items={related} viewAllHref={`/category/${movie.categorySlug}`} />
      </div>
    </div>
  );
}
