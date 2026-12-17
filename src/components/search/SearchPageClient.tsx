"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Filter, Search, SlidersHorizontal, Star, X } from "lucide-react";
import type { CatalogCardItem, CategoryRecord } from "@/types/platform";
import { MediaCard } from "@/components/catalog/MediaCard";

export function SearchPageClient({
  initialQuery = "",
  initialSort = "latest",
  categories,
}: {
  initialQuery?: string;
  initialSort?: string;
  categories: CategoryRecord[];
}) {
  const [q, setQ] = useState(initialQuery);
  const [kind, setKind] = useState("all");
  const [languageFilter, setLanguageFilter] = useState("all");
  const [category, setCategory] = useState("all");
  const [minRating, setMinRating] = useState("0");
  const [year, setYear] = useState("");
  const [sort, setSort] = useState(initialSort);
  const [page, setPage] = useState(1);

  const [items, setItems] = useState<CatalogCardItem[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [showSuggest, setShowSuggest] = useState(false);

  useEffect(() => {
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const sp = new URLSearchParams();
        if (q.trim()) sp.set("q", q.trim());
        if (kind !== "all") sp.set("kind", kind);
        if (languageFilter !== "all") sp.set("lang", languageFilter);
        if (category !== "all") sp.set("category", category);
        if (Number(minRating) > 0) sp.set("minRating", minRating);
        if (year) sp.set("year", year);
        sp.set("sort", sort);
        sp.set("page", String(page));
        sp.set("limit", "24");

        const res = await fetch(`/api/catalog?${sp.toString()}`, { signal: ctrl.signal });
        if (res.ok) {
          const data = (await res.json()) as {
            items: CatalogCardItem[];
            total: number;
            totalPages: number;
          };
          setItems(data.items);
          setTotal(data.total);
          setTotalPages(data.totalPages);
        }
      } catch {
        // aborted
      } finally {
        setLoading(false);
      }
    }, 200);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [q, kind, languageFilter, category, minRating, year, sort, page]);

  const reset = () => {
    setQ("");
    setKind("all");
    setLanguageFilter("all");
    setCategory("all");
    setMinRating("0");
    setYear("");
    setSort("latest");
    setPage(1);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16 space-y-8">
      <div className="space-y-4">
        <h1 className="text-3xl sm:text-4xl font-black text-white">البحث المتقدم</h1>
        <div className="relative max-w-3xl">
          <div className="flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-[#101B2B] border border-white/15 focus-within:border-[#E50920]">
            <Search className="w-5 h-5 text-[#A0A8B5] shrink-0" />
            <input
              type="text"
              value={q}
              onFocus={() => setShowSuggest(true)}
              onBlur={() => setTimeout(() => setShowSuggest(false), 180)}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
                setShowSuggest(true);
              }}
              placeholder="ابحث بالعنوان، الممثل، المخرج، القسم، أو سنة الإنتاج..."
              className="w-full bg-transparent text-white placeholder-[#A0A8B5] text-sm sm:text-base focus:outline-none"
            />
            {q && (
              <button type="button" onClick={() => setQ("")} className="text-[#A0A8B5] hover:text-white">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {showSuggest && q.trim().length >= 2 && items.length > 0 && (
            <div className="absolute top-full inset-x-0 mt-2 rounded-2xl bg-[#101B2B] border border-white/15 shadow-2xl overflow-hidden z-30">
              {items.slice(0, 5).map((item) => (
                <Link
                  key={`${item.kind}-${item.id}`}
                  href={item.kind === "series" ? `/series/${item.slug}` : `/movie/${item.slug}`}
                  className="flex items-center gap-3 px-4 py-2.5 hover:bg-white/8 border-b border-white/5 last:border-none"
                >
                  <div className="relative w-10 h-14 rounded-lg overflow-hidden shrink-0">
                    <Image src={item.posterUrl} alt={item.title} fill sizes="40px" className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-white truncate">{item.title}</p>
                    <p className="text-xs text-[#A0A8B5] truncate">{item.originalTitle} • {item.releaseYear}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-400">
                    <Star className="w-3.5 h-3.5 fill-amber-400" />
                    {item.rating.toFixed(1)}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="p-4 rounded-2xl bg-[#101B2B] border border-white/10 flex flex-wrap items-center gap-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#A0A8B5]">
          <SlidersHorizontal className="w-4 h-4 text-[#E50920]" />
          <span>تصفية:</span>
        </span>

        <select value={kind} onChange={(e) => { setKind(e.target.value); setPage(1); }} className="rounded-xl bg-[#080F1B] border border-white/10 px-3 py-2 text-xs text-white">
          <option value="all">أفلام ومسلسلات</option>
          <option value="movie">أفلام فقط</option>
          <option value="series">مسلسلات فقط</option>
        </select>

        <select value={languageFilter} onChange={(e) => { setLanguageFilter(e.target.value); setPage(1); }} className="rounded-xl bg-[#080F1B] border border-white/10 px-3 py-2 text-xs text-white">
          <option value="all">عربي وأجنبي</option>
          <option value="arabic">عربي</option>
          <option value="foreign">أجنبي</option>
        </select>

        <select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }} className="rounded-xl bg-[#080F1B] border border-white/10 px-3 py-2 text-xs text-white">
          <option value="all">كل الأقسام</option>
          {categories.filter((c) => c.slug !== "live" && c.slug !== "latest").map((c) => (
            <option key={c.id} value={c.slug}>{c.nameAr}</option>
          ))}
        </select>

        <select value={minRating} onChange={(e) => { setMinRating(e.target.value); setPage(1); }} className="rounded-xl bg-[#080F1B] border border-white/10 px-3 py-2 text-xs text-white">
          <option value="0">كل التقييمات</option>
          <option value="7">+7.0</option>
          <option value="8">+8.0</option>
          <option value="9">+9.0</option>
        </select>

        <input
          type="number"
          value={year}
          onChange={(e) => { setYear(e.target.value); setPage(1); }}
          placeholder="السنة"
          className="w-24 rounded-xl bg-[#080F1B] border border-white/10 px-3 py-2 text-xs text-white"
        />

        <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }} className="rounded-xl bg-[#080F1B] border border-white/10 px-3 py-2 text-xs text-white mr-auto">
          <option value="latest">الأحدث إضافة</option>
          <option value="views">الأكثر مشاهدة</option>
          <option value="rating">الأعلى تقييمًا</option>
          <option value="year">سنة الإصدار</option>
        </select>

        <button type="button" onClick={reset} className="px-3 py-2 rounded-xl bg-white/8 text-xs font-bold text-white">
          إعادة تعيين
        </button>
      </div>

      <p className="text-xs text-[#A0A8B5]">
        {loading ? "جارٍ البحث..." : `إجمالي النتائج: ${total} (صفحة ${page} من ${totalPages})`}
      </p>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="aspect-[2/3] rounded-2xl skeleton-box" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="py-16 text-center rounded-2xl bg-[#101B2B] border border-white/10 space-y-3">
          <Filter className="w-8 h-8 text-[#A0A8B5] mx-auto" />
          <h2 className="text-lg font-bold text-white">لا توجد نتائج مطابقة</h2>
          <button type="button" onClick={reset} className="px-5 py-2 rounded-xl bg-[#E50920] text-white text-xs font-bold">
            عرض كل المحتوى
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {items.map((item) => <MediaCard key={`${item.kind}-${item.id}`} item={item} />)}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="px-4 py-2 rounded-xl bg-[#101B2B] text-white text-xs font-bold disabled:opacity-40"
          >
            السابق
          </button>
          <span className="px-4 py-2 text-xs text-[#A0A8B5] font-bold">
            {page} / {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="px-4 py-2 rounded-xl bg-[#101B2B] text-white text-xs font-bold disabled:opacity-40"
          >
            التالي
          </button>
        </div>
      )}
    </div>
  );
}
