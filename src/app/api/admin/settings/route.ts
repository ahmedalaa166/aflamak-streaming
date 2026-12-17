import { NextRequest, NextResponse } from "next/server";
import { getSession, isAdminRole } from "@/lib/auth/session";
import { db } from "@/lib/database/repository";
import { cleanText, slugify } from "@/lib/utils/helpers";
import type { UserRole, WebsiteSettingsRecord } from "@/types/platform";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || !isAdminRole(session.role)) {
    return NextResponse.json({ error: "صلاحيات الإدارة مطلوبة" }, { status: 403 });
  }
  const { nameAr, nameEn, slug } = (await req.json()) as {
    nameAr?: string;
    nameEn?: string;
    slug?: string;
  };
  if (!nameAr || !nameEn) return NextResponse.json({ error: "اسم القسم مطلوب" }, { status: 400 });

  const cat = db.createCategory({
    id: `cat-${Date.now()}`,
    nameAr: cleanText(nameAr),
    nameEn: cleanText(nameEn),
    slug: slugify(slug || nameEn),
    sortOrder: db.listCategories().length + 1,
    isActive: true,
  });
  db.logActivity({
    adminId: session.sub,
    adminName: session.fullName,
    action: "CREATE_CATEGORY",
    entityType: "category",
    entityId: cat.id,
    details: `إضافة قسم: ${cat.nameAr}`,
  });
  return NextResponse.json({ category: cat }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const session = await getSession();
  if (!session || !isAdminRole(session.role)) {
    return NextResponse.json({ error: "صلاحيات الإدارة مطلوبة" }, { status: 403 });
  }
  const body = (await req.json()) as {
    entity?: "settings" | "user";
    settings?: Partial<WebsiteSettingsRecord>;
    userId?: string;
    role?: UserRole;
    isActive?: boolean;
  };

  if (body.entity === "settings" && body.settings) {
    const updated = db.updateSettings(body.settings);
    db.logActivity({
      adminId: session.sub,
      adminName: session.fullName,
      action: "UPDATE_SETTINGS",
      entityType: "website_settings",
      details: "تحديث إعدادات المنصة والـ SEO",
    });
    return NextResponse.json({ settings: updated });
  }

  if (body.entity === "user" && body.userId) {
    const updated = db.updateUser(body.userId, {
      ...(body.role ? { role: body.role } : {}),
      ...(typeof body.isActive === "boolean" ? { isActive: body.isActive } : {}),
    });
    if (!updated) return NextResponse.json({ error: "المستخدم غير موجود" }, { status: 404 });
    db.logActivity({
      adminId: session.sub,
      adminName: session.fullName,
      action: "UPDATE_USER",
      entityType: "user",
      entityId: body.userId,
      details: `تحديث صلاحيات المستخدم ${updated.email} -> ${updated.role}`,
    });
    return NextResponse.json({ user: updated });
  }

  return NextResponse.json({ error: "طلب غير صالح" }, { status: 400 });
}

export async function DELETE(req: NextRequest) {
  const session = await getSession();
  if (!session || !isAdminRole(session.role)) {
    return NextResponse.json({ error: "صلاحيات الإدارة مطلوبة" }, { status: 403 });
  }
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id مطلوب" }, { status: 400 });
  const ok = db.deleteCategory(id);
  if (!ok) return NextResponse.json({ error: "غير موجود" }, { status: 404 });
  db.logActivity({
    adminId: session.sub,
    adminName: session.fullName,
    action: "DELETE_CATEGORY",
    entityType: "category",
    entityId: id,
    details: `حذف قسم: ${id}`,
  });
  return NextResponse.json({ success: true });
}
