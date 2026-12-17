"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AtSign, Lock, Mail, User, UserPlus } from "lucide-react";
import { OfficialLogo } from "@/components/ui/OfficialLogo";
import { useAuth } from "@/features/auth/AuthContext";

export default function RegisterPage() {
  const router = useRouter();
  const { refreshUser, notify } = useAuth();
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, username, email, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "تعذر إنشاء الحساب");
        return;
      }
      await refreshUser();
      notify("تم إنشاء حسابك بنجاح!", "success");
      router.push("/profile");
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
          <h1 className="text-2xl font-black text-white">إنشاء حساب جديد</h1>
        </div>
        {error && <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-red-200 text-xs font-bold">{error}</div>}
        <form onSubmit={submit} className="space-y-4">
          <div className="relative">
            <User className="w-4 h-4 text-[#A0A8B5] absolute right-3.5 top-3.5" />
            <input required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="الاسم الكامل" className="w-full rounded-xl bg-[#080F1B] border border-white/10 pr-10 pl-3.5 py-3 text-sm text-white" />
          </div>
          <div className="relative">
            <AtSign className="w-4 h-4 text-[#A0A8B5] absolute right-3.5 top-3.5" />
            <input required value={username} onChange={(e) => setUsername(e.target.value)} placeholder="اسم المستخدم (إنجليزي)" className="w-full rounded-xl bg-[#080F1B] border border-white/10 pr-10 pl-3.5 py-3 text-sm text-white" />
          </div>
          <div className="relative">
            <Mail className="w-4 h-4 text-[#A0A8B5] absolute right-3.5 top-3.5" />
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="البريد الإلكتروني" className="w-full rounded-xl bg-[#080F1B] border border-white/10 pr-10 pl-3.5 py-3 text-sm text-white" />
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 text-[#A0A8B5] absolute right-3.5 top-3.5" />
            <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="كلمة المرور (8 أحرف على الأقل)" className="w-full rounded-xl bg-[#080F1B] border border-white/10 pr-10 pl-3.5 py-3 text-sm text-white" />
          </div>
          <button type="submit" disabled={loading} className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#E50920] hover:bg-[#B50719] text-white font-extrabold text-sm red-glow">
            <UserPlus className="w-4 h-4" />
            <span>{loading ? "جارٍ التسجيل..." : "إنشاء الحساب"}</span>
          </button>
        </form>
        <p className="text-center text-xs text-[#A0A8B5]">
          لديك حساب بالفعل؟ <Link href="/login" className="text-white font-bold hover:text-[#E50920]">تسجيل الدخول</Link>
        </p>
      </div>
    </div>
  );
}
