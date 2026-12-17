import type { Metadata } from "next";
import { db } from "@/lib/database/repository";
import { ProfileClient } from "@/components/profile/ProfileClient";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "حسابي" };

export default function ProfilePage() {
  const { items } = db.searchCatalog({ page: 1, limit: 48 });
  return <ProfileClient recentCatalog={items} />;
}
