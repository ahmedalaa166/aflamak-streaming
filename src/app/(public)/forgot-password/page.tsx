"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Mail } from "lucide-react";
import { OfficialLogo } from "@/components/ui/OfficialLogo";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    setDone(true);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 pt-24 pb-12">
      <div className="w-full max-w-md rounded-3xl bg-[#101B2B] border border-white/10 p-8 shadow-2xl space-y-6 text-center">
        <div className="flex justify-center"><OfficialLogo size="lg" href="" /></div>
        <h1 className="text-2xl font-black text-white">استعادة كلمة المرور</h1>
        {done ? (
          <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-200 text-sm space-y-2">
            <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-400" />
            <p className="font-bold">إذا كان البريد مسجلاً لدينا، تم إرسال رابط استعادة كلمة المرور.</p>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <div className="relative">
              <Mail className="w-4 h-4 text-[#A0A8B5] absolute right-3.5 top-3.5" />
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="البريد الإلكتروني" className="w-full rounded-xl bg-[#080F1B] border border-white/10 pr-10 pl-3.5 py-3 text-sm text-white" />
            </div>
            <button type="submit" className="w-full py-3 rounded-xl bg-[#E50920] text-white font-bold text-sm">
              إرسال رابط الاستعادة
            </button>
          </form>
        )}
        <Link href="/login" className="block text-xs text-[#A0A8B5] hover:text-white">العودة لتسجيل الدخول</Link>
      </div>
    </div>
  );
}
