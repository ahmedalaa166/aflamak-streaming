import Link from "next/link";
import { Film, Home, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center bg-[#080F1B]">
      <Film className="w-12 h-12 text-[#E50920] mb-3" />
      <p className="text-7xl font-black text-white">404</p>
      <h1 className="text-2xl font-extrabold text-white mt-2">الصفحة غير موجودة</h1>
      <p className="text-[#A0A8B5] text-sm mt-2 max-w-md">تأكد من الرابط أو ابحث في مكتبة أفلامك.</p>
      <div className="flex gap-3 mt-6">
        <Link href="/" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#E50920] text-white font-bold text-sm">
          <Home className="w-4 h-4" />
          <span>الرئيسية</span>
        </Link>
        <Link href="/search" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#101B2B] text-white font-bold text-sm">
          <Search className="w-4 h-4" />
          <span>البحث</span>
        </Link>
      </div>
    </div>
  );
}
