import { NextRequest, NextResponse } from "next/server";
import { db, toPublicUser } from "@/lib/database/repository";
import { verifyPassword } from "@/lib/auth/password";
import { setSessionCookie } from "@/lib/auth/session";
import { loginSchema } from "@/lib/validation/schemas";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

export async function POST(req: NextRequest) {
  if (!checkRateLimit(`login:${getClientIp(req)}`, 15, 60_000).allowed) {
    return NextResponse.json({ error: "محاولات كثيرة، يرجى الانتظار دقيقة" }, { status: 429 });
  }
  const parsed = loginSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });

  const user = db.findUserByEmail(parsed.data.email);
  if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
    return NextResponse.json({ error: "البريد الإلكتروني أو كلمة المرور غير صحيحة" }, { status: 401 });
  }
  if (!user.isActive) return NextResponse.json({ error: "الحساب موقوف" }, { status: 403 });

  await setSessionCookie({
    sub: user.id,
    email: user.email,
    username: user.username,
    fullName: user.fullName,
    role: user.role,
  });
  return NextResponse.json({ user: toPublicUser(user) });
}
