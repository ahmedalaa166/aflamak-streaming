import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession, isAdminRole } from "@/lib/auth/session";
import { db } from "@/lib/database/repository";
import { AdminDashboardClient } from "@/features/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "لوحة الإدارة" };

export default async function AdminPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!isAdminRole(session.role)) redirect("/");

  return (
    <AdminDashboardClient
      initialStats={db.getOverviewStats()}
      initialMoviesPage={db.listMoviesPaginated(1, 20, true)}
      initialSeries={db.listSeries(true)}
      initialCategories={db.listCategories(false)}
      initialLiveChannels={db.listLiveChannels(false)}
      initialBanners={db.listBanners()}
      initialSections={db.listSections()}
      initialSettings={db.getSettings()}
      initialUsers={db.listUsers()}
      initialLogs={db.listActivityLogs(50)}
    />
  );
}
