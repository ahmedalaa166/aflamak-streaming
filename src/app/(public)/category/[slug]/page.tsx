import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/database/repository";
import { MediaCard } from "@/components/catalog/MediaCard";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const cat = db.listCategories().find((c) => c.slug === slug);
  return { title: cat?.nameAr || "الأقسام" };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { page } = await searchParams;
  if (slug === "live") redirect("/live");

  const currentPage = Math.max(1, Number(page) || 1);
  const category = db.listCategories().find((c) => c.slug === slug);
  const result = db.searchCatalog({
    category: slug,
    sort: "latest",
    page: currentPage,
    limit: 24,
  });

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-black text-white">
            {category?.nameAr || "أحدث الإضافات"}
          </h1>
          <p className="text-[#A0A8B5] text-sm mt-1">
            {category?.description || "تصفح المحتوى المحدث على منصة أفلامك"} • إجمالي {result.total} عمل
          </p>
        </div>
      </div>

      {result.items.length === 0 ? (
        <div className="py-16 text-center rounded-2xl bg-[#101B2B] border border-white/10 text-[#A0A8B5]">
          لا يوجد محتوى منشور في هذا القسم حالياً.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {result.items.map((item) => (
            <MediaCard key={`${item.kind}-${item.id}`} item={item} />
          ))}
        </div>
      )}

      {/* Server-side Pagination Controls */}
      {result.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          {currentPage > 1 && (
            <Link
              href={`/category/${slug}?page=${currentPage - 1}`}
              className="px-4 py-2 rounded-xl bg-[#101B2B] hover:bg-[#E50920] text-white text-xs font-bold"
            >
              السابق
            </Link>
          )}
          <span className="px-4 py-2 rounded-xl bg-white/5 text-xs font-bold text-[#A0A8B5]">
            صفحة {result.page} من {result.totalPages}
          </span>
          {currentPage < result.totalPages && (
            <Link
              href={`/category/${slug}?page=${currentPage + 1}`}
              className="px-4 py-2 rounded-xl bg-[#101B2B] hover:bg-[#E50920] text-white text-xs font-bold"
            >
              التالي
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
