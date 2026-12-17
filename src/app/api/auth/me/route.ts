import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { db, toPublicUser } from "@/lib/database/repository";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ user: null });
  const user = db.findUserById(session.sub);
  if (!user || !user.isActive) return NextResponse.json({ user: null });
  return NextResponse.json({ user: toPublicUser(user) });
}
