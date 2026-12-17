"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Film,
  Flame,
  Home,
  LogOut,
  Menu,
  Radio,
  Search,
  ShieldCheck,
  Sparkles,
  Theater,
  Tv,
  User as UserIcon,
  X,
} from "lucide-react";
import { OfficialLogo } from "@/components/ui/OfficialLogo";
import { useAuth } from "@/features/auth/AuthContext";
import { cn } from "@/lib/utils/helpers";

const NAV_LINKS = [
  { href: "/", label: "الرئيسية", icon: Home },
  { href: "/category/latest", label: "أحدث الإضافات", icon: Flame },
  { href: "/category/arabic-movies", label: "أفلام عربي", icon: Film },
  { href: "/category/foreign-movies", label: "أفلام أجنبي", icon: Film },
  { href: "/category/arabic-series", label: "مسلسلات عربي", icon: Tv },
  { href: "/category/foreign-series", label: "مسلسلات أجنبي", icon: Tv },
  { href: "/category/cartoon-movies", label: "أفلام كرتون", icon: Sparkles },
  { href: "/category/theater", label: "مسرحيات", icon: Theater },
  { href: "/live", label: "بث مباشر", icon: Radio },
];

export function Navbar({ logoUrl }: { logoUrl?: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState("");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isAdmin =
    user && (user.role === "super_admin" || user.role === "admin" || user.role === "moderator");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return;
    setSearchOpen(false);
    setDrawerOpen(false);
    router.push(`/search?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <>
      <header
        className={cn(
          "fixed top-0 inset-x-0 z-50 transition-all duration-300",
          scrolled
            ? "glass-bar shadow-2xl"
            : "bg-gradient-to-b from-[#080F1B]/95 via-[#080F1B]/65 to-transparent"
        )}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-3">
          <OfficialLogo size="sm" logoUrl={logoUrl} />

          <nav className="hidden 2xl:flex items-center gap-1" aria-label="التنقل الرئيسي">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "px-3 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap",
                    active
                      ? "bg-[#E50920] text-white"
                      : "text-[#A0A8B5] hover:text-white hover:bg-white/8"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="بحث"
              className="p-2.5 rounded-xl text-[#A0A8B5] hover:text-white hover:bg-white/10 transition"
            >
              <Search className="w-5 h-5" />
            </button>

            {isAdmin && (
              <Link
                href="/admin"
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#E50920]/15 border border-[#E50920]/40 text-red-200 hover:bg-[#E50920]/25 text-xs font-bold"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>لوحة الإدارة</span>
              </Link>
            )}

            {user ? (
              <div className="flex items-center gap-1.5">
                <Link
                  href="/profile"
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#101B2B] border border-white/10 hover:border-white/25 transition"
                >
                  <span className="w-7 h-7 rounded-lg bg-[#E50920] flex items-center justify-center text-xs font-black text-white">
                    {user.fullName.charAt(0)}
                  </span>
                  <span className="hidden sm:inline text-xs font-bold text-white max-w-[100px] truncate">
                    {user.fullName}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  title="تسجيل الخروج"
                  className="hidden sm:inline-flex p-2.5 rounded-xl text-[#A0A8B5] hover:text-red-400 hover:bg-white/6"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login" className="px-3 py-2 rounded-xl text-xs font-bold text-white hover:bg-white/8">
                  دخول
                </Link>
                <Link
                  href="/register"
                  className="hidden sm:inline-flex px-4 py-2 rounded-xl bg-[#E50920] hover:bg-[#B50719] text-white text-xs font-bold red-glow"
                >
                  حساب جديد
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="القائمة"
              className="2xl:hidden p-2.5 rounded-xl text-white hover:bg-white/10"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="border-t border-white/10 bg-[#080F1B]/95 backdrop-blur-xl">
            <form onSubmit={handleSearch} className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-3">
              <Search className="w-5 h-5 text-[#A0A8B5] shrink-0" />
              <input
                autoFocus
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="ابحث بالعنوان، الممثل، المخرج، القسم، أو سنة الإنتاج..."
                className="w-full bg-transparent text-white placeholder-[#A0A8B5] text-sm focus:outline-none"
              />
              <button type="submit" className="px-4 py-1.5 rounded-lg bg-[#E50920] text-white text-xs font-bold shrink-0">
                بحث
              </button>
              <button type="button" onClick={() => setSearchOpen(false)} className="text-[#A0A8B5] hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}
      </header>

      {drawerOpen && (
        <div className="fixed inset-0 z-[70] 2xl:hidden">
          <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={() => setDrawerOpen(false)} />
          <aside className="absolute top-0 right-0 bottom-0 w-72 bg-[#080F1B] border-l border-white/10 p-5 flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-white/10">
                <OfficialLogo size="sm" logoUrl={logoUrl} />
                <button onClick={() => setDrawerOpen(false)} className="p-2 text-[#A0A8B5] hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="mt-4 flex flex-col gap-1">
                {NAV_LINKS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setDrawerOpen(false)}
                      className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold text-slate-200 hover:bg-[#101B2B] hover:text-white"
                    >
                      <Icon className="w-4 h-4 text-[#E50920]" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
                <Link
                  href="/search"
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold text-slate-200 hover:bg-[#101B2B]"
                >
                  <Search className="w-4 h-4 text-[#E50920]" />
                  <span>البحث المتقدم</span>
                </Link>
                {isAdmin && (
                  <Link
                    href="/admin"
                    onClick={() => setDrawerOpen(false)}
                    className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-[#E50920]/15 border border-[#E50920]/40 text-red-200 font-bold text-sm mt-2"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>لوحة الإدارة</span>
                  </Link>
                )}
              </nav>
            </div>
            <div className="pt-4 border-t border-white/10">
              {user ? (
                <div className="space-y-2">
                  <Link href="/profile" onClick={() => setDrawerOpen(false)} className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#101B2B] text-white text-sm font-bold">
                    <UserIcon className="w-4 h-4 text-[#E50920]" />
                    <span>{user.fullName}</span>
                  </Link>
                  <button onClick={() => { setDrawerOpen(false); logout(); }} className="w-full py-2 rounded-xl bg-red-500/15 text-red-300 text-sm font-bold">
                    تسجيل الخروج
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link href="/login" onClick={() => setDrawerOpen(false)} className="text-center py-2.5 rounded-xl bg-[#101B2B] text-white text-sm font-bold">دخول</Link>
                  <Link href="/register" onClick={() => setDrawerOpen(false)} className="text-center py-2.5 rounded-xl bg-[#E50920] text-white text-sm font-bold">حساب جديد</Link>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
