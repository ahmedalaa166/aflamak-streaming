import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { OfficialLogo } from "@/components/ui/OfficialLogo";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#080F1B] text-white">
      <header className="sticky top-0 z-40 h-16 border-b border-white/10 bg-[#060B14]/95 backdrop-blur-xl px-4 sm:px-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <OfficialLogo size="sm" href="/admin" />
          <span className="px-2.5 py-1 rounded-lg bg-[#E50920]/20 border border-[#E50920]/40 text-xs font-extrabold text-red-200">
            لوحة إدارة أفلامك
          </span>
        </div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#101B2B] hover:bg-white/15 border border-white/10 text-xs font-bold text-white"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة للموقع</span>
        </Link>
      </header>
      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8">{children}</main>
    </div>
  );
}
