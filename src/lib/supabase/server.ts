import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  );
}

let cachedServerClient: SupabaseClient | null = null;

/**
 * Server-only Supabase client (uses Service Role key for admin mutations
 * and RLS-bypassing backend services — NEVER imported in client components).
 */
export function getSupabaseServerClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (cachedServerClient) return cachedServerClient;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

  cachedServerClient = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return cachedServerClient;
}

export async function checkDatabaseHealth(): Promise<{
  mode: "supabase" | "local-persistent";
  healthy: boolean;
  details: string;
}> {
  const client = getSupabaseServerClient();
  if (!client) {
    return {
      mode: "local-persistent",
      healthy: true,
      details:
        "Supabase credentials not configured in .env.local; running on local persistent indexed store (.data/aflamak-db.json).",
    };
  }
  const { error } = await client.from("categories").select("id").limit(1);
  if (error) {
    return {
      mode: "supabase",
      healthy: false,
      details: error.message,
    };
  }
  return {
    mode: "supabase",
    healthy: true,
    details: "Connected to Supabase PostgreSQL",
  };
}
