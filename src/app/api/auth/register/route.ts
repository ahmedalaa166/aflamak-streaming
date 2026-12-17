import { NextRequest, NextResponse } from "next/server";
import { db, toPublicUser } from "@/lib/database/repository";
import { hashPassword } from "@/lib/auth/password";
import { setSessionCookie } from "@/lib/auth/session";
import { registerSchema } from "@/lib/validation/schemas";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { cleanText } from "@/lib/utils/helpers";

export async function POST(req: NextRequest) {
  if (!checkRateLimit(`reg:${getClientIp(req)}`, 10, 60_000).allowed) {
    return NextResponse.json({ error: "محاولات كثيرة" }, { status: 429 });
  }
  if (!db.getSettings().allowRegistration) {
    return NextResponse.json({ error: "التسجيل الجديد مغلق حالياً من قبل الإدارة" }, { status: 403 });
  }
  const parsed = registerSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "بيانات غير صالحة" }, { status: 400 });
  }
  const email = parsed.data.email.trim().toLowerCase();
  const username = parsed.data.username.trim().toLowerCase();
  if (db.findUserByEmail(email)) return NextResponse.json({ error: "البريد الإلكتروني مستخدم بالفعل" }, { status: 409 });
  if (db.findUserByUsername(username)) return NextResponse.json({ error: "اسم المستخدم محجوز" }, { status: 409 });

  const user = db.createUser({
    id: `usr-${Date.now()}`,
    email,
    username,
    fullName: cleanText(parsed.data.fullName),
    passwordHash: hashPassword(parsed.data.password),
    role: "user",
    isActive: true,
    favorites: [],
    watchlist: [],
    ratings: {},
    watchHistory: [],
    createdAt: new Date().toISOString(),
  });
  await setSessionCookie({
    sub: user.id,
    email: user.email,
    username: user.username,
    fullName: user.fullName,
    role: user.role,
  });
  return NextResponse.json({ user: toPublicUser(user) }, { status: 201 });
}
