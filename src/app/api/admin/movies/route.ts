import { NextRequest, NextResponse } from "next/server";
import { getSession, isAdminRole } from "@/lib/auth/session";
import { db } from "@/lib/database/repository";
import { movieSchema } from "@/lib/validation/schemas";
import { cleanText, slugify } from "@/lib/utils/helpers";
import { SAMPLE_MP4_1 } from "@/lib/database/seed";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || !isAdminRole(session.role)) {
    return NextResponse.json({ error: "صلاحيات الإدارة مطلوبة" }, { status: 403 });
  }

  const parsed = movieSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "بيانات الفيلم غير صالحة" }, { status: 400 });
  }

  const cat = db.listCategories().find((c) => c.slug === parsed.data.categorySlug);
  const now = new Date().toISOString();
  const id = `mov-${Date.now()}`;
  const slug = `${slugify(parsed.data.originalTitle)}-${Date.now().toString().slice(-4)}`;

  const movie = db.createMovie({
    id,
    slug,
    title: cleanText(parsed.data.title),
    originalTitle: cleanText(parsed.data.originalTitle),
    description: cleanText(parsed.data.description),
    posterUrl: parsed.data.posterUrl,
    backdropUrl: parsed.data.backdropUrl,
    trailerUrl: parsed.data.trailerUrl || undefined,
    releaseYear: parsed.data.releaseYear,
    durationMinutes: parsed.data.durationMinutes,
    country: parsed.data.country,
    language: parsed.data.language,
    rating: parsed.data.rating,
    ratingCount: 1,
    director: cleanText(parsed.data.director),
    actors: parsed.data.actors.map(cleanText),
    genres: parsed.data.genres.map(cleanText),
    categorySlug: parsed.data.categorySlug,
    categoryNameAr: cat?.nameAr ?? "أفلام عربي",
    sources: [
      {
        id: `src-${Date.now()}`,
        label: parsed.data.streamType === "hls" ? "HLS Auto" : "1080p FHD",
        streamUrl: parsed.data.streamUrl || SAMPLE_MP4_1,
        streamType: parsed.data.streamType,
      },
    ],
    status: parsed.data.status,
    isFeatured: parsed.data.isFeatured,
    isPinned: parsed.data.isPinned,
    viewsCount: 0,
    createdAt: now,
    updatedAt: now,
  });

  db.logActivity({
    adminId: session.sub,
    adminName: session.fullName,
    action: "CREATE_MOVIE",
    entityType: "movie",
    entityId: movie.id,
    details: `إضافة فيلم: ${movie.title} (${movie.status})`,
  });

  return NextResponse.json({ movie }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const session = await getSession();
  if (!session || !isAdminRole(session.role)) {
    return NextResponse.json({ error: "صلاحيات الإدارة مطلوبة" }, { status: 403 });
  }
  const { id, patch } = (await req.json()) as { id?: string; patch?: Record<string, unknown> };
  if (!id || !patch) return NextResponse.json({ error: "بيانات ناقصة" }, { status: 400 });

  const updated = db.updateMovie(id, patch);
  if (!updated) return NextResponse.json({ error: "الفيلم غير موجود" }, { status: 404 });

  db.logActivity({
    adminId: session.sub,
    adminName: session.fullName,
    action: "UPDATE_MOVIE",
    entityType: "movie",
    entityId: id,
    details: `تعديل فيلم: ${updated.title}`,
  });

  return NextResponse.json({ movie: updated });
}

export async function DELETE(req: NextRequest) {
  const session = await getSession();
  if (!session || !isAdminRole(session.role)) {
    return NextResponse.json({ error: "صلاحيات الإدارة مطلوبة" }, { status: 403 });
  }
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id مطلوب" }, { status: 400 });

  const existing = db.findMovieById(id);
  const ok = db.deleteMovie(id);
  if (!ok) return NextResponse.json({ error: "غير موجود" }, { status: 404 });

  db.logActivity({
    adminId: session.sub,
    adminName: session.fullName,
    action: "DELETE_MOVIE",
    entityType: "movie",
    entityId: id,
    details: `حذف فيلم: ${existing?.title ?? id}`,
  });

  return NextResponse.json({ success: true });
}
