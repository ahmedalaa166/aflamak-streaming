import { Navbar } from "@/components/navigation/Navbar";
import { Footer } from "@/components/layout/Footer";
import { db } from "@/lib/database/repository";

export const dynamic = "force-dynamic";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  const settings = db.getSettings();
  return (
    <>
      <Navbar logoUrl={settings.logoUrl} />
      <main className="min-h-screen">{children}</main>
      <Footer settings={settings} />
    </>
  );
}
