"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { CatalogCardItem } from "@/types/platform";
import { MediaCard } from "./MediaCard";

interface HorizontalCarouselProps {
  title: string;
  items: CatalogCardItem[];
  viewAllHref: string;
}

export function HorizontalCarousel({ title, items, viewAllHref }: HorizontalCarouselProps) {
  const scroller = useRef<HTMLDivElement>(null);
  if (!items.length) return null;

  const scroll = (dir: "prev" | "next") => {
    const el = scroller.current;
    if (!el) return;
    const dist = el.clientWidth * 0.8;
    el.scrollBy({ left: dir === "next" ? -dist : dist, behavior: "smooth" });
  };

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="w-1.5 h-7 rounded-full bg-[#E50920]" />
          <h2 className="text-xl sm:text-2xl font-extrabold text-white">{title}</h2>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scroll("prev")}
              aria-label="السابق"
              className="p-2 rounded-xl bg-[#101B2B] hover:bg-white/15 border border-white/10 text-white transition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scroll("next")}
              aria-label="التالي"
              className="p-2 rounded-xl bg-[#101B2B] hover:bg-white/15 border border-white/10 text-white transition"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>

          <Link
            href={viewAllHref}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold text-white bg-[#101B2B] hover:bg-[#E50920] border border-white/10 transition"
          >
            <span>عرض الكل</span>
            <ChevronLeft className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      <div
        ref={scroller}
        className="flex gap-4 overflow-x-auto no-scrollbar pb-2 snap-x snap-mandatory touch-pan-x"
      >
        {items.map((item) => (
          <div
            key={`${item.kind}-${item.id}`}
            className="w-[160px] sm:w-[190px] md:w-[210px] shrink-0 snap-start"
          >
            <MediaCard item={item} />
          </div>
        ))}
      </div>
    </section>
  );
}
