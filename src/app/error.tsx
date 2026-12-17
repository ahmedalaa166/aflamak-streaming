"use client";

import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center bg-[#080F1B]">
      <AlertTriangle className="w-12 h-12 text-[#E50920] mb-4" />
      <h1 className="text-2xl font-black text-white">حدث خطأ غير متوقع</h1>
      <p className="text-[#A0A8B5] text-sm mt-2">نعتذر عن هذا الخلل، يمكنك المحاولة مجدداً أو العودة للرئيسية.</p>
      <div className="flex gap-3 mt-6">
        <button onClick={reset} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E50920] text-white font-bold text-sm">
          <RefreshCw className="w-4 h-4" />
          <span>إعادة المحاولة</span>
        </button>
        <Link href="/" className="px-5 py-2.5 rounded-xl bg-[#101B2B] text-white font-bold text-sm">الرئيسية</Link>
      </div>
    </div>
  );
}
