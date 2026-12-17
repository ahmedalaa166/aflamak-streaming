import { NextRequest, NextResponse } from "next/server";
import { getSession, isAdminRole } from "@/lib/auth/session";
import { db } from "@/lib/database/repository";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session || !isAdminRole(session.role)) {
    return NextResponse.json({ error: "غير مصرح: صلاحيات الإدارة مطلوبة" }, { status: 403 });
  }

  const sp = new URL(req.url).searchParams;
  const moviePage = Math.max(1, Number(sp.get("moviePage")) || 1);

  return NextResponse.json({
    stats: db.getOverviewStats(),
    moviesPage: db.listMoviesPaginated(moviePage, 20, true),
    series: db.listSeries(true),
    categories: db.listCategories(false),
    liveChannels: db.listLiveChannels(false),
    banners: db.listBanners(),
    sections: db.listSections(),
    settings: db.getSettings(),
    users: db.listUsers(),
    activityLogs: db.listActivityLogs(50),
  });
}
