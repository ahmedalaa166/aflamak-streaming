import { NextRequest, NextResponse } from "next/server";
import { getSession, isAdminRole } from "@/lib/auth/session";
import { db } from "@/lib/database/repository";
import { bannerSchema } from "@/lib/validation/schemas";
import { cleanText } from "@/lib/utils/helpers";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || !isAdminRole(session.role)) {
    return NextResponse.json({ error: "صلاحيات الإدارة مطلوبة" }, { status: 403 });
  }
  const parsed = bannerSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "بيانات البانر غير صالحة" }, { status: 400 });

  const banner = db.createBanner({
    id: `ban-${Date.now()}`,
    ...parsed.data,
    title: cleanText(parsed.data.title),
    description: cleanText(parsed.data.description),
  });
  db.logActivity({
    adminId: session.sub,
    adminName: session.fullName,
    action: "CREATE_BANNER",
    entityType: "homepage_banner",
    entityId: banner.id,
    details: `إضافة بانر رئيسي: ${banner.title}`,
  });
  return NextResponse.json({ banner }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const session = await getSession();
  if (!session || !isAdminRole(session.role)) {
    return NextResponse.json({ error: "صلاحيات الإدارة مطلوبة" }, { status: 403 });
  }
  const { entity, id, patch } = (await req.json()) as {
    entity?: "banner" | "section";
    id?: string;
    patch?: Record<string, unknown>;
  };
  if (!entity || !id || !patch) return NextResponse.json({ error: "بيانات ناقصة" }, { status: 400 });

  if (entity === "banner") {
    const updated = db.updateBanner(id, patch);
    if (!updated) return NextResponse.json({ error: "غير موجود" }, { status: 404 });
    db.logActivity({
      adminId: session.sub,
      adminName: session.fullName,
      action: "UPDATE_BANNER",
      entityType: "homepage_banner",
      entityId: id,
      details: `تعديل بانر: ${updated.title}`,
    });
    return NextResponse.json({ banner: updated });
  }

  if (entity === "section") {
    const updated = db.updateSection(id, patch);
    if (!updated) return NextResponse.json({ error: "غير موجود" }, { status: 404 });
    db.logActivity({
      adminId: session.sub,
      adminName: session.fullName,
      action: "UPDATE_SECTION",
      entityType: "homepage_section",
      entityId: id,
      details: `تحديث قسم الصفحة الرئيسية: ${updated.titleAr}`,
    });
    return NextResponse.json({ section: updated });
  }

  return NextResponse.json({ error: "كيان غير صالح" }, { status: 400 });
}

export async function DELETE(req: NextRequest) {
  const session = await getSession();
  if (!session || !isAdminRole(session.role)) {
    return NextResponse.json({ error: "صلاحيات الإدارة مطلوبة" }, { status: 403 });
  }
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id مطلوب" }, { status: 400 });
  const ok = db.deleteBanner(id);
  if (!ok) return NextResponse.json({ error: "غير موجود" }, { status: 404 });
  db.logActivity({
    adminId: session.sub,
    adminName: session.fullName,
    action: "DELETE_BANNER",
    entityType: "homepage_banner",
    entityId: id,
    details: `حذف بانر: ${id}`,
  });
  return NextResponse.json({ success: true });
}
