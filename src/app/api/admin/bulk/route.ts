import { NextRequest, NextResponse } from "next/server";
import { getSession, isAdminRole } from "@/lib/auth/session";
import { db } from "@/lib/database/repository";
import { csvMovieRowSchema } from "@/lib/validation/schemas";
import { cleanText, parseCsv, slugify } from "@/lib/utils/helpers";
import { SAMPLE_MP4_1 } from "@/lib/database/seed";
import type { MovieRecord, PublishStatus } from "@/types/platform";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || !isAdminRole(session.role)) {
    return NextResponse.json({ error: "صلاحيات الإدارة مطلوبة" }, { status: 403 });
  }

  const body = (await req.json()) as {
    action?: "csv_import" | "bulk_status" | "bulk_delete" | "seed_1000";
    csvText?: string;
    ids?: string[];
    status?: PublishStatus;
  };

  if (body.action === "csv_import" && body.csvText) {
    const rawRows = parseCsv(body.csvText);
    if (rawRows.length === 0) {
      return NextResponse.json({ error: "ملف CSV فارغ أو لا يحتوي على صفوف صالحة" }, { status: 400 });
    }

    const categories = db.listCategories();
    const validMovies: MovieRecord[] = [];
    const errors: string[] = [];
    const now = new Date().toISOString();

    rawRows.forEach((row, idx) => {
      const parsed = csvMovieRowSchema.safeParse(row);
      if (!parsed.success) {
        errors.push(`صف ${idx + 2}: ${parsed.error.issues[0]?.message || "بيانات غير صالحة"}`);
        return;
      }
      const d = parsed.data;
      const cat = categories.find((c) => c.slug === d.categorySlug);
      validMovies.push({
        id: `mov-csv-${Date.now()}-${idx}`,
        slug: `${slugify(d.originalTitle)}-${Date.now().toString().slice(-4)}-${idx}`,
        title: cleanText(d.title),
        originalTitle: cleanText(d.originalTitle),
        description: cleanText(d.description),
        posterUrl: d.posterUrl,
        backdropUrl: d.backdropUrl,
        releaseYear: d.releaseYear,
        durationMinutes: d.durationMinutes,
        country: d.country,
        language: d.language,
        rating: d.rating,
        ratingCount: 1,
        director: cleanText(d.director),
        actors: [],
        genres: d.genres.split("|").map((g) => cleanText(g)).filter(Boolean),
        categorySlug: d.categorySlug,
        categoryNameAr: cat?.nameAr ?? "أفلام عربي",
        sources: [{ id: `src-csv-${idx}`, label: "1080p FHD", streamUrl: d.streamUrl || SAMPLE_MP4_1, streamType: "mp4" }],
        status: d.status,
        isFeatured: false,
        isPinned: false,
        viewsCount: 0,
        createdAt: now,
        updatedAt: now,
      });
    });

    const importedCount = db.bulkCreateMovies(validMovies);
    db.logActivity({
      adminId: session.sub,
      adminName: session.fullName,
      action: "BULK_CSV_IMPORT",
      entityType: "movie",
      details: `استيراد ${importedCount} فيلم من CSV (أخطاء: ${errors.length})`,
    });

    return NextResponse.json({ importedCount, errors });
  }

  if (body.action === "bulk_status" && Array.isArray(body.ids) && body.status) {
    const updated = db.bulkUpdateMovies(body.ids, body.status);
    db.logActivity({
      adminId: session.sub,
      adminName: session.fullName,
      action: "BULK_UPDATE_STATUS",
      entityType: "movie",
      details: `تحديث حالة ${updated} فيلم إلى ${body.status}`,
    });
    return NextResponse.json({ updated });
  }

  if (body.action === "bulk_delete" && Array.isArray(body.ids)) {
    const deleted = db.bulkDeleteMovies(body.ids);
    db.logActivity({
      adminId: session.sub,
      adminName: session.fullName,
      action: "BULK_DELETE_MOVIES",
      entityType: "movie",
      details: `حذف جماعي لعدد ${deleted} فيلم`,
    });
    return NextResponse.json({ deleted });
  }

  return NextResponse.json({ error: "إجراء غير مدعوم" }, { status: 400 });
}
