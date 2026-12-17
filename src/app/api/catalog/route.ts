import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/database/repository";

export async function GET(req: NextRequest) {
  const sp = new URL(req.url).searchParams;
  const kindParam = sp.get("kind");
  const langParam = sp.get("lang");
  const sortParam = sp.get("sort");

  const result = db.searchCatalog({
    q: sp.get("q") || undefined,
    category: sp.get("category") || undefined,
    kind: kindParam === "movie" || kindParam === "series" ? kindParam : "all",
    languageFilter: langParam === "arabic" || langParam === "foreign" ? langParam : "all",
    minRating: sp.get("minRating") ? Number(sp.get("minRating")) : undefined,
    year: sp.get("year") ? Number(sp.get("year")) : undefined,
    sort:
      sortParam === "rating" || sortParam === "views" || sortParam === "year"
        ? sortParam
        : "latest",
    page: sp.get("page") ? Number(sp.get("page")) : 1,
    limit: sp.get("limit") ? Number(sp.get("limit")) : 24,
  });

  return NextResponse.json(result);
}
