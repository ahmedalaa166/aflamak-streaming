import { NextRequest, NextResponse } from "next/server";
import { getSession, isAdminRole } from "@/lib/auth/session";
import { db } from "@/lib/database/repository";
import { episodeSchema, seasonSchema, seriesSchema } from "@/lib/validation/schemas";
import { cleanText, slugify } from "@/lib/utils/helpers";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || !isAdminRole(session.role)) {
    return NextResponse.json({ error: "صلاحيات الإدارة مطلوبة" }, { status: 403 });
  }

  const body = (await req.json()) as { kind?: "series" | "season" | "episode"; data?: unknown };

  if (body.kind === "season") {
    const parsed = seasonSchema.safeParse(body.data);
    if (!parsed.success) return NextResponse.json({ error: "بيانات الموسم غير صالحة" }, { status: 400 });
    const season = db.addSeason(parsed.data.seriesId, {
      id: `sea-${Date.now()}`,
      seriesId: parsed.data.seriesId,
      seasonNumber: parsed.data.seasonNumber,
      title: cleanText(parsed.data.title),
      description: cleanText(parsed.data.description),
      releaseYear: parsed.data.releaseYear,
      episodes: [],
    });
    if (!season) return NextResponse.json({ error: "المسلسل غير موجود" }, { status: 404 });
    db.logActivity({
      adminId: session.sub,
      adminName: session.fullName,
      action: "CREATE_SEASON",
      entityType: "season",
      entityId: season.id,
      details: `إضافة ${season.title}`,
    });
    return NextResponse.json({ season }, { status: 201 });
  }

  if (body.kind === "episode") {
    const parsed = episodeSchema.safeParse(body.data);
    if (!parsed.success) return NextResponse.json({ error: "بيانات الحلقة غير صالحة" }, { status: 400 });
    const ep = db.addEpisode(parsed.data.seriesId, parsed.data.seasonNumber, {
      id: `ep-${Date.now()}`,
      seasonId: `sea-${parsed.data.seasonNumber}`,
      seasonNumber: parsed.data.seasonNumber,
      episodeNumber: parsed.data.episodeNumber,
      title: cleanText(parsed.data.title),
      description: cleanText(parsed.data.description),
      thumbnailUrl: parsed.data.thumbnailUrl,
      durationMinutes: parsed.data.durationMinutes,
      sortOrder: parsed.data.episodeNumber,
      sources: [
        {
          id: `src-ep-${Date.now()}`,
          label: parsed.data.streamType === "hls" ? "HLS Auto" : "1080p FHD",
          streamUrl: parsed.data.streamUrl,
          streamType: parsed.data.streamType,
        },
      ],
    });
    if (!ep) return NextResponse.json({ error: "المسلسل غير موجود" }, { status: 404 });
    db.logActivity({
      adminId: session.sub,
      adminName: session.fullName,
      action: "CREATE_EPISODE",
      entityType: "episode",
      entityId: ep.id,
      details: `إضافة الحلقة ${ep.episodeNumber}: ${ep.title}`,
    });
    return NextResponse.json({ episode: ep }, { status: 201 });
  }

  const parsed = seriesSchema.safeParse(body.data ?? body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "بيانات المسلسل غير صالحة" }, { status: 400 });
  }
  const cat = db.listCategories().find((c) => c.slug === parsed.data.categorySlug);
  const now = new Date().toISOString();
  const series = db.createSeries({
    id: `ser-${Date.now()}`,
    slug: `${slugify(parsed.data.originalTitle)}-${Date.now().toString().slice(-4)}`,
    title: cleanText(parsed.data.title),
    originalTitle: cleanText(parsed.data.originalTitle),
    description: cleanText(parsed.data.description),
    posterUrl: parsed.data.posterUrl,
    backdropUrl: parsed.data.backdropUrl,
    trailerUrl: parsed.data.trailerUrl || undefined,
    releaseYear: parsed.data.releaseYear,
    country: parsed.data.country,
    language: parsed.data.language,
    rating: parsed.data.rating,
    ratingCount: 1,
    director: cleanText(parsed.data.director),
    actors: parsed.data.actors.map(cleanText),
    genres: parsed.data.genres.map(cleanText),
    categorySlug: parsed.data.categorySlug,
    categoryNameAr: cat?.nameAr ?? "مسلسلات عربي",
    seasons: [],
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
    action: "CREATE_SERIES",
    entityType: "series",
    entityId: series.id,
    details: `إضافة مسلسل: ${series.title}`,
  });

  return NextResponse.json({ series }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const session = await getSession();
  if (!session || !isAdminRole(session.role)) {
    return NextResponse.json({ error: "صلاحيات الإدارة مطلوبة" }, { status: 403 });
  }
  const sp = new URL(req.url).searchParams;
  const id = sp.get("id");
  const episodeId = sp.get("episodeId");
  const seasonNumber = Number(sp.get("seasonNumber"));

  if (id && episodeId && seasonNumber) {
    const ok = db.deleteEpisode(id, seasonNumber, episodeId);
    if (!ok) return NextResponse.json({ error: "الحلقة غير موجودة" }, { status: 404 });
    db.logActivity({
      adminId: session.sub,
      adminName: session.fullName,
      action: "DELETE_EPISODE",
      entityType: "episode",
      entityId: episodeId,
      details: `حذف حلقة من المسلسل ${id}`,
    });
    return NextResponse.json({ success: true });
  }

  if (!id) return NextResponse.json({ error: "id مطلوب" }, { status: 400 });
  const ok = db.deleteSeries(id);
  if (!ok) return NextResponse.json({ error: "المسلسل غير موجود" }, { status: 404 });
  db.logActivity({
    adminId: session.sub,
    adminName: session.fullName,
    action: "DELETE_SERIES",
    entityType: "series",
    entityId: id,
    details: `حذف مسلسل: ${id}`,
  });
  return NextResponse.json({ success: true });
}
