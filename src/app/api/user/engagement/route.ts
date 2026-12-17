import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { db } from "@/lib/database/repository";
import type { WatchHistoryRecord } from "@/types/platform";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });

  const body = (await req.json()) as {
    action?: "favorite" | "watchlist" | "history" | "rate";
    key?: string;
    score?: number;
    entry?: Omit<WatchHistoryRecord, "lastWatchedAt">;
  };

  if (body.action === "favorite" && body.key) {
    return NextResponse.json({ favorites: db.toggleFavorite(session.sub, body.key) ?? [] });
  }
  if (body.action === "watchlist" && body.key) {
    return NextResponse.json({ watchlist: db.toggleWatchlist(session.sub, body.key) ?? [] });
  }
  if (body.action === "rate" && body.key && typeof body.score === "number") {
    return NextResponse.json({ ratings: db.setUserRating(session.sub, body.key, body.score) ?? {} });
  }
  if (body.action === "history" && body.entry) {
    return NextResponse.json({
      watchHistory:
        db.saveWatchHistory(session.sub, {
          ...body.entry,
          lastWatchedAt: new Date().toISOString(),
        }) ?? [],
    });
  }

  return NextResponse.json({ error: "طلب غير صالح" }, { status: 400 });
}
