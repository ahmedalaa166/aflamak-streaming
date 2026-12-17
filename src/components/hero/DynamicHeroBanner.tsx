"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Info, Play, Star } from "lucide-react";
import type { HomepageBannerRecord } from "@/types/platform";
import { cn } from "@/lib/utils/helpers";

export function DynamicHeroBanner({ banners }: { banners: HomepageBannerRecord[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (banners.length <= 1) return;
    const t = setInterval(() => setIndex((prev) => (prev + 1) % banners.length), 6500);
    return () => clearInterval(t);
  }, [banners.length]);

  if (!banners.length) return null;
  const active = banners[index] ?? banners[0];
  const basePath = active.contentKind === "series" ? `/series/${active.contentSlug}` : `/movie/${active.contentSlug}`;

  return (
    <section className="relative w-full h-[80vh] min-h-[540px] max-h-[820px] overflow-hidden bg-[#080F1B]">
      {banners.map((b, i) => (
        <div
          key={b.id}
          className={cn(
            "absolute inset-0 transition-opacity duration-700",
            i === index ? "opacity-100 z-0" : "opacity-0 pointer-events-none"
          )}
        >
          <Image
            src={b.backdropUrl}
            alt={b.title}
            fill
            priority={i === 0}
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080F1B] via-[#080F1B]/55 to-[#080F1B]/30" />
          <div className="absolute inset-0 bg-gradient-to-l from-[#080F1B]/95 via-[#080F1B]/55 to-transparent" />
        </div>
      ))}

      <div className="relative z-10 h-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-end pb-16 sm:pb-20 pt-24">
        <div className="max-w-2xl space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <span className="px-3 py-1 rounded-full bg-[#E50920] text-white red-glow">
              {active.contentKind === "series" ? "مسلسل مميز" : "فيلم مميز"}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/55 border border-white/15 text-amber-400">
              <Star className="w-3.5 h-3.5 fill-amber-400" />
              {active.rating.toFixed(1)}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-white/10 text-white">{active.releaseYear}</span>
            <span className="px-2.5 py-1 rounded-full bg-white/10 text-white">{active.genre}</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-tight drop-shadow-lg">
            {active.title}
          </h1>

          <p className="text-[#E2E8F0] text-sm sm:text-base leading-relaxed line-clamp-3 max-w-xl">
            {active.description}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href={`${basePath}?watch=1`}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl bg-[#E50920] hover:bg-[#B50719] text-white font-extrabold text-sm sm:text-base transition red-glow"
            >
              <Play className="w-5 h-5 fill-white" />
              <span>شاهد الآن</span>
            </Link>
            <Link
              href={basePath}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#101B2B]/90 hover:bg-[#1a2b44] border border-white/15 text-white font-bold text-sm sm:text-base transition"
            >
              <Info className="w-5 h-5" />
              <span>المزيد من التفاصيل</span>
            </Link>
          </div>
        </div>

        {banners.length > 1 && (
          <div className="absolute bottom-6 left-4 sm:left-8 flex items-center gap-3 z-20">
            <div className="flex items-center gap-1.5">
              {banners.map((b, i) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`بنر ${i + 1}`}
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-300",
                    i === index ? "w-8 bg-[#E50920]" : "w-2 bg-white/35 hover:bg-white/60"
                  )}
                />
              ))}
            </div>
            <div className="flex items-center gap-1.5 mr-2">
              <button
                type="button"
                onClick={() => setIndex((p) => (p - 1 + banners.length) % banners.length)}
                aria-label="السابق"
                className="p-2 rounded-xl bg-black/55 hover:bg-[#E50920] border border-white/15 text-white transition"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIndex((p) => (p + 1) % banners.length)}
                aria-label="التالي"
                className="p-2 rounded-xl bg-black/55 hover:bg-[#E50920] border border-white/15 text-white transition"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
