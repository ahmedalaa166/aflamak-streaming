import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import type { UserRole } from "@/types/platform";

export const SESSION_COOKIE = "aflamak_stream_session";

export interface SessionUser {
  sub: string;
  email: string;
  username: string;
  fullName: string;
  role: UserRole;
}

function getSecret(): Uint8Array {
  return new TextEncoder().encode(
    process.env.JWT_SECRET || "aflamak-streaming-dev-secret-replace-in-production-64-chars!!"
  );
}

function isSecureEnv(): boolean {
  return (
    process.env.VERCEL === "1" ||
    Boolean(process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https://"))
  );
}

export async function signSession(user: SessionUser): Promise<string> {
  return new SignJWT({
    email: user.email,
    username: user.username,
    fullName: user.fullName,
    role: user.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.sub)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecret());
}

export async function verifySession(token: string): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    if (!payload.sub || typeof payload.email !== "string") return null;
    return {
      sub: payload.sub,
      email: payload.email,
      username: String(payload.username ?? ""),
      fullName: String(payload.fullName ?? ""),
      role: (payload.role as UserRole) ?? "user",
    };
  } catch {
    return null;
  }
}

export async function setSessionCookie(user: SessionUser) {
  const token = await signSession(user);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureEnv(),
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureEnv(),
    path: "/",
    maxAge: 0,
  });
}

export async function getSession(): Promise<SessionUser | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySession(token);
}

export function isAdminRole(role?: UserRole): boolean {
  return role === "super_admin" || role === "admin" || role === "moderator";
}
