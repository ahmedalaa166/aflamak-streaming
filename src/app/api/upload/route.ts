import { NextRequest, NextResponse } from "next/server";
import { getSession, isAdminRole } from "@/lib/auth/session";
import { uploadMediaFile } from "@/lib/supabase/storage";
import { db } from "@/lib/database/repository";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || !isAdminRole(session.role)) {
    return NextResponse.json({ error: "صلاحيات الإدارة مطلوبة" }, { status: 403 });
  }

  try {
    const form = await req.formData();
    const file = form.get("file");
    const folder = String(form.get("folder") || "posters").replace(/[^a-z0-9_-]/gi, "");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "يرجى اختيار ملف صورة صالح" }, { status: 400 });
    }
    const uploaded = await uploadMediaFile(file, folder);
    db.logActivity({
      adminId: session.sub,
      adminName: session.fullName,
      action: "UPLOAD_MEDIA",
      entityType: "storage",
      details: `رفع صورة إلى ${folder}: ${uploaded.url}`,
    });
    return NextResponse.json(uploaded, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "فشل رفع الملف" },
      { status: 400 }
    );
  }
}
