import type { Metadata } from "next";
import { db } from "@/lib/database/repository";
import { SearchPageClient } from "@/components/search/SearchPageClient";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "البحث المتقدم" };

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; sort?: string }>;
}) {
  const { q, sort } = await searchParams;
  return (
    <SearchPageClient
      initialQuery={q ?? ""}
      initialSort={sort ?? "latest"}
      categories={db.listCategories(true)}
    />
  );
}
