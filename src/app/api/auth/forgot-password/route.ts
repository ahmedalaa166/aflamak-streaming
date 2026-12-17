import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

export async function POST(req: NextRequest) {
  if (!checkRateLimit(`forgot:${getClientIp(req)}`, 5, 60_000).allowed) {
    return NextResponse.json({ error: "محاولات كثيرة" }, { status: 429 });
  }
  return NextResponse.json({
    success: true,
    message: "إذا كان البريد الإلكتروني مسجلاً لدينا، تم إرسال رابط استعادة كلمة المرور.",
  });
}
