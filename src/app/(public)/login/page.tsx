"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, LogIn, Mail } from "lucide-react";
import { OfficialLogo } from "@/components/ui/OfficialLogo";
import { useAuth } from "@/features/auth/AuthContext";

export default function LoginPage() {
  const router = useRouter();
  const { refreshUser, notify } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { error?: string; user?: { role: string } };
      if (!res.ok) {
        setError(data.error || "فشل تسجيل الدخول");
        return;
      }
      await refreshUser();
      notify("مرحباً بك في أفلامك!", "success");
      router.push(data.user?.role === "user" ? "/profile" : "/admin");
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 pt-24 pb-12">
      <div className="w-full max-w-md rounded-3xl bg-[#101B2B] border border-white/10 p-8 shadow-2xl space-y-6">
        <div className="text-center space-y-3">
          <div className="flex justify-center"><OfficialLogo size="lg" href="" /></div>
          <h1 className="text-2xl font-black text-white">تسجيل الدخول</h1>
        </div>
        {error && <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-red-200 text-xs font-bold">{error}</div>}
        <form onSubmit={submit} className="space-y-4">
          <div className="relative">
            <Mail className="w-4 h-4 text-[#A0A8B5] absolute right-3.5 top-3.5" />
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="البريد الإلكتروني" className="w-full rounded-xl bg-[#080F1B] border border-white/10 pr-10 pl-3.5 py-3 text-sm text-white" />
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 text-[#A0A8B5] absolute right-3.5 top-3.5" />
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="كلمة المرور" className="w-full rounded-xl bg-[#080F1B] border border-white/10 pr-10 pl-3.5 py-3 text-sm text-white" />
          </div>
          <button type="submit" disabled={loading} className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#E50920] hover:bg-[#B50719] text-white font-extrabold text-sm red-glow">
            <LogIn className="w-4 h-4" />
            <span>{loading ? "جارٍ الدخول..." : "دخول"}</span>
          </button>
        </form>
        <div className="p-3 rounded-2xl bg-[#080F1B] border border-white/10 text-[11px] text-[#A0A8B5] space-y-2">
          <p className="font-bold text-white">حسابات جاهزة للاختبار:</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => { setEmail("admin@aflamak.com"); setPassword("Admin@12345"); }} className="px-2.5 py-1 rounded-lg bg-[#E50920]/25 text-red-100 font-bold">حساب المدير</button>
            <button type="button" onClick={() => { setEmail("user@aflamak.com"); setPassword("User@12345"); }} className="px-2.5 py-1 rounded-lg bg-white/10 text-white font-bold">حساب مستخدم</button>
          </div>
        </div>
        <div className="flex items-center justify-between text-xs text-[#A0A8B5]">
          <Link href="/register" className="text-white font-bold hover:text-[#E50920]">إنشاء حساب</Link>
          <Link href="/forgot-password" className="hover:text-white">نسيت كلمة المرور؟</Link>
        </div>
      </div>
    </div>
  );
}
