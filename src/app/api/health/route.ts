import { NextResponse } from "next/server";
import { checkDatabaseHealth } from "@/lib/supabase/server";

export async function GET() {
  const db = await checkDatabaseHealth();
  return NextResponse.json({
    status: "ok",
    platform: "أفلامك",
    database: db,
    timestamp: new Date().toISOString(),
  });
}
