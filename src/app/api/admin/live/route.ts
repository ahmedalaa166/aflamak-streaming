import { NextRequest, NextResponse } from "next/server";
import { getSession, isAdminRole } from "@/lib/auth/session";
import { db } from "@/lib/database/repository";
import { liveChannelSchema } from "@/lib/validation/schemas";
import { cleanText, slugify } from "@/lib/utils/helpers";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || !isAdminRole(session.role)) {
    return NextResponse.json({ error: "صلاحيات الإدارة مطلوبة" }, { status: 403 });
  }
  const parsed = liveChannelSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "بيانات القناة غير صالحة" }, { status: 400 });

  const channel = db.createLiveChannel({
    id: `ch-${Date.now()}`,
    slug: `${slugify(parsed.data.name)}-${Date.now().toString().slice(-4)}`,
    ...parsed.data,
    name: cleanText(parsed.data.name),
    category: cleanText(parsed.data.category),
  });
  db.logActivity({
    adminId: session.sub,
    adminName: session.fullName,
    action: "CREATE_LIVE_CHANNEL",
    entityType: "live_channel",
    entityId: channel.id,
    details: `إضافة قناة بث مباشر: ${channel.name}`,
  });
  return NextResponse.json({ channel }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const session = await getSession();
  if (!session || !isAdminRole(session.role)) {
    return NextResponse.json({ error: "صلاحيات الإدارة مطلوبة" }, { status: 403 });
  }
  const { id, patch } = (await req.json()) as { id?: string; patch?: Record<string, unknown> };
  if (!id || !patch) return NextResponse.json({ error: "بيانات ناقصة" }, { status: 400 });
  const updated = db.updateLiveChannel(id, patch);
  if (!updated) return NextResponse.json({ error: "غير موجود" }, { status: 404 });
  return NextResponse.json({ channel: updated });
}

export async function DELETE(req: NextRequest) {
  const session = await getSession();
  if (!session || !isAdminRole(session.role)) {
    return NextResponse.json({ error: "صلاحيات الإدارة مطلوبة" }, { status: 403 });
  }
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id مطلوب" }, { status: 400 });
  const ok = db.deleteLiveChannel(id);
  if (!ok) return NextResponse.json({ error: "غير موجود" }, { status: 404 });
  db.logActivity({
    adminId: session.sub,
    adminName: session.fullName,
    action: "DELETE_LIVE_CHANNEL",
    entityType: "live_channel",
    entityId: id,
    details: `حذف قناة بث مباشر: ${id}`,
  });
  return NextResponse.json({ success: true });
}
