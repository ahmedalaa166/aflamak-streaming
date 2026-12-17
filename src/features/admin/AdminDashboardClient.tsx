"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Activity,
  Film,
  FolderKanban,
  LayoutDashboard,
  LayoutTemplate,
  Plus,
  Radio,
  Settings,
  Trash2,
  Tv,
  Upload,
  Users,
} from "lucide-react";
import type {
  ActivityLogRecord,
  CatalogCardItem,
  CategoryRecord,
  HomepageBannerRecord,
  HomepageSectionRecord,
  LiveChannelRecord,
  MovieRecord,
  PublicUser,
  SeriesRecord,
  UserRole,
  WebsiteSettingsRecord,
} from "@/types/platform";
import { useAuth } from "@/features/auth/AuthContext";

interface OverviewStats {
  totalMovies: number;
  totalSeries: number;
  totalSeasons: number;
  totalEpisodes: number;
  totalChannels: number;
  totalCategories: number;
  totalUsers: number;
  recentlyAdded: CatalogCardItem[];
}

interface MoviesPageData {
  items: MovieRecord[];
  total: number;
  page: number;
  totalPages: number;
}

type AdminTab =
  | "overview"
  | "movies"
  | "series"
  | "bulk"
  | "homepage"
  | "live"
  | "categories"
  | "users"
  | "settings"
  | "logs";

export function AdminDashboardClient({
  initialStats,
  initialMoviesPage,
  initialSeries,
  initialCategories,
  initialLiveChannels,
  initialBanners,
  initialSections,
  initialSettings,
  initialUsers,
  initialLogs,
}: {
  initialStats: OverviewStats;
  initialMoviesPage: MoviesPageData;
  initialSeries: SeriesRecord[];
  initialCategories: CategoryRecord[];
  initialLiveChannels: LiveChannelRecord[];
  initialBanners: HomepageBannerRecord[];
  initialSections: HomepageSectionRecord[];
  initialSettings: WebsiteSettingsRecord;
  initialUsers: PublicUser[];
  initialLogs: ActivityLogRecord[];
}) {
  const { notify } = useAuth();
  const [tab, setTab] = useState<AdminTab>("overview");
  const [stats, setStats] = useState(initialStats);
  const [moviesPage, setMoviesPage] = useState(initialMoviesPage);
  const [series, setSeries] = useState(initialSeries);
  const [categories, setCategories] = useState(initialCategories);
  const [channels, setChannels] = useState(initialLiveChannels);
  const [banners, setBanners] = useState(initialBanners);
  const [sections, setSections] = useState(initialSections);
  const [settings, setSettings] = useState(initialSettings);
  const [users, setUsers] = useState(initialUsers);
  const [logs, setLogs] = useState(initialLogs);

  // Movie Form
  const [mTitle, setMTitle] = useState("");
  const [mOrig, setMOrig] = useState("");
  const [mCat, setMCat] = useState("arabic-movies");
  const [mYear, setMYear] = useState("2026");
  const [mDur, setMDur] = useState("120");
  const [mRating, setMRating] = useState("8.5");
  const [mDirector, setMDirector] = useState("");
  const [mActors, setMActors] = useState("");
  const [mGenres, setMGenres] = useState("أكشن, دراما");
  const [mPoster, setMPoster] = useState("https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=600&q=80");
  const [mBackdrop, setMBackdrop] = useState("https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1600&q=80");
  const [mStream, setMStream] = useState("https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4");
  const [mStatus, setMStatus] = useState<"published" | "draft">("published");
  const [mDesc, setMDesc] = useState("");

  // Bulk Selection & CSV
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [csvText, setCsvText] = useState(
    "title,originalTitle,description,releaseYear,durationMinutes,rating,categorySlug,genres,director,country,language,posterUrl,backdropUrl,status\n" +
      "فيلم تجريبي 1,Demo Movie 1,وصف فيلم تجريبي مستورد عبر CSV,2026,115,8.4,arabic-movies,أكشن|دراما,مخرج تجريبي,مصر,العربية,https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=600&q=80,https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1600&q=80,published"
  );

  // Episode Form
  const [epSeriesId, setEpSeriesId] = useState(initialSeries[0]?.id ?? "");
  const [epSeason, setEpSeason] = useState("1");
  const [epNum, setEpNum] = useState("4");
  const [epTitle, setEpTitle] = useState("");
  const [epDesc, setEpDesc] = useState("");
  const [epStream, setEpStream] = useState("https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4");

  // Banner Form
  const [banTitle, setBanTitle] = useState("");
  const [banSlug, setBanSlug] = useState("welad-rizk-3");
  const [banDesc, setBanDesc] = useState("");
  const [banImg, setBanImg] = useState("https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1600&q=80");

  // Live Channel Form
  const [chName, setChName] = useState("");
  const [chCat, setChCat] = useState("أفلام عربية");
  const [chUrl, setChUrl] = useState("https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4");

  // Category Form
  const [catAr, setCatAr] = useState("");
  const [catEn, setCatEn] = useState("");

  const refresh = async (pageNum = moviesPage.page) => {
    const res = await fetch(`/api/admin/overview?moviePage=${pageNum}`, { cache: "no-store" });
    if (res.ok) {
      const d = await res.json();
      setStats(d.stats);
      setMoviesPage(d.moviesPage);
      setSeries(d.series);
      setCategories(d.categories);
      setChannels(d.liveChannels);
      setBanners(d.banners);
      setSections(d.sections);
      setSettings(d.settings);
      setUsers(d.users);
      setLogs(d.activityLogs);
    }
  };

  const handleFileUpload = async (file: File, target: "poster" | "backdrop") => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", target === "poster" ? "posters" : "backdrops");
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "فشل رفع الصورة", "error");
      return;
    }
    if (target === "poster") setMPoster(data.url);
    else setMBackdrop(data.url);
    notify("تم رفع الصورة بنجاح", "success");
  };

  const createMovie = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/movies", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: mTitle,
        originalTitle: mOrig,
        description: mDesc,
        posterUrl: mPoster,
        backdropUrl: mBackdrop,
        releaseYear: Number(mYear),
        durationMinutes: Number(mDur),
        rating: Number(mRating),
        director: mDirector || "غير محدد",
        actors: mActors.split(",").map((a) => a.trim()).filter(Boolean),
        genres: mGenres.split(",").map((g) => g.trim()).filter(Boolean),
        categorySlug: mCat,
        streamUrl: mStream,
        status: mStatus,
      }),
    });
    const d = await res.json();
    if (!res.ok) {
      notify(d.error || "فشل إضافة الفيلم", "error");
      return;
    }
    notify("تمت إضافة الفيلم وتحديث الموقع العام تلقائياً", "success");
    setMTitle("");
    setMOrig("");
    setMDesc("");
    await refresh(1);
  };

  const toggleMovieStatus = async (m: MovieRecord) => {
    const next = m.status === "published" ? "draft" : "published";
    const res = await fetch("/api/admin/movies", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: m.id, patch: { status: next } }),
    });
    if (res.ok) {
      notify(next === "published" ? "تم نشر الفيلم" : "تم تحويل الفيلم لمسودة", "success");
      await refresh();
    }
  };

  const deleteMovie = async (id: string) => {
    if (!confirm("هل أنت متأكد من حذف هذا الفيلم؟")) return;
    const res = await fetch(`/api/admin/movies?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      notify("تم حذف الفيلم", "info");
      await refresh();
    }
  };

  const runCsvImport = async () => {
    const res = await fetch("/api/admin/bulk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "csv_import", csvText }),
    });
    const d = await res.json();
    if (!res.ok) {
      notify(d.error || "فشل الاستيراد", "error");
      return;
    }
    notify(`تم استيراد ${d.importedCount} فيلم بنجاح`, "success");
    await refresh(1);
  };

  const runBulkAction = async (action: "bulk_status" | "bulk_delete", status?: "published" | "draft") => {
    if (selectedIds.length === 0) {
      notify("اختر فيلماً واحداً على الأقل", "error");
      return;
    }
    if (action === "bulk_delete" && !confirm(`حذف ${selectedIds.length} فيلم نهائياً؟`)) return;
    const res = await fetch("/api/admin/bulk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, ids: selectedIds, status }),
    });
    if (res.ok) {
      notify("تم تنفيذ العملية الجماعية بنجاح", "success");
      setSelectedIds([]);
      await refresh();
    }
  };

  const addEpisode = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/series", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "episode",
        data: {
          seriesId: epSeriesId,
          seasonNumber: Number(epSeason),
          episodeNumber: Number(epNum),
          title: epTitle,
          description: epDesc,
          thumbnailUrl: "https://images.unsplash.com/photo-1505664194779-8beaceb93744?auto=format&fit=crop&w=640&q=80",
          durationMinutes: 45,
          streamUrl: epStream,
        },
      }),
    });
    if (res.ok) {
      notify("تمت إضافة الحلقة للمسلسل", "success");
      setEpTitle("");
      setEpDesc("");
      await refresh();
    } else {
      notify("تأكد من بيانات الحلقة", "error");
    }
  };

  const addBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/homepage", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contentKind: "movie",
        contentSlug: banSlug,
        title: banTitle,
        description: banDesc,
        backdropUrl: banImg,
        sortOrder: banners.length + 1,
        isVisible: true,
      }),
    });
    if (res.ok) {
      notify("تمت إضافة البانر للصفحة الرئيسية", "success");
      setBanTitle("");
      setBanDesc("");
      await refresh();
    }
  };

  const toggleSection = async (sec: HomepageSectionRecord) => {
    const res = await fetch("/api/admin/homepage", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entity: "section", id: sec.id, patch: { isEnabled: !sec.isEnabled } }),
    });
    if (res.ok) {
      notify("تم تحديث عرض القسم في الصفحة الرئيسية", "success");
      await refresh();
    }
  };

  const addChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/live", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: chName,
        category: chCat,
        logoUrl: "/images/aflamak-logo.jpg",
        streamUrl: chUrl,
        streamType: chUrl.endsWith(".m3u8") ? "hls" : "mp4",
      }),
    });
    if (res.ok) {
      notify("تمت إضافة قناة البث المباشر", "success");
      setChName("");
      await refresh();
    }
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entity: "settings", settings }),
    });
    if (res.ok) {
      notify("تم حفظ إعدادات الموقع", "success");
      await refresh();
    }
  };

  const TABS: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: "overview", label: "نظرة عامة", icon: LayoutDashboard },
    { id: "movies", label: "الأفلام", icon: Film },
    { id: "series", label: "المسلسلات والحلقات", icon: Tv },
    { id: "bulk", label: "الاستيراد الجماعي CSV", icon: Upload },
    { id: "homepage", label: "الصفحة الرئيسية", icon: LayoutTemplate },
    { id: "live", label: "البث المباشر", icon: Radio },
    { id: "categories", label: "الأقسام", icon: FolderKanban },
    { id: "users", label: "المستخدمون", icon: Users },
    { id: "settings", label: "إعدادات الموقع", icon: Settings },
    { id: "logs", label: "سجل النشاط", icon: Activity },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                tab === t.id ? "bg-[#E50920] text-white" : "bg-[#101B2B] text-[#A0A8B5] hover:text-white"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* OVERVIEW */}
      {tab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
            {[
              { label: "الأفلام", value: stats.totalMovies },
              { label: "المسلسلات", value: stats.totalSeries },
              { label: "المواسم", value: stats.totalSeasons },
              { label: "الحلقات", value: stats.totalEpisodes },
              { label: "القنوات المباشرة", value: stats.totalChannels },
              { label: "الأقسام", value: stats.totalCategories },
              { label: "المستخدمون", value: stats.totalUsers },
            ].map((s) => (
              <div key={s.label} className="p-4 rounded-2xl bg-[#101B2B] border border-white/10">
                <p className="text-xs text-[#A0A8B5] font-bold">{s.label}</p>
                <p className="text-2xl font-black text-white mt-1">{s.value}</p>
              </div>
            ))}
          </div>

          <div className="p-6 rounded-2xl bg-[#101B2B] border border-white/10 space-y-3">
            <h2 className="font-extrabold text-white">أحدث المحتوى المضاف</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {stats.recentlyAdded.map((r) => (
                <Link
                  key={`${r.kind}-${r.id}`}
                  href={r.kind === "series" ? `/series/${r.slug}` : `/movie/${r.slug}`}
                  className="p-3 rounded-xl bg-[#080F1B] border border-white/10 hover:border-[#E50920] text-xs"
                >
                  <p className="font-bold text-white truncate">{r.title}</p>
                  <p className="text-[#A0A8B5] mt-0.5">{r.categoryNameAr} • {r.releaseYear}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MOVIES */}
      {tab === "movies" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={createMovie} className="lg:col-span-4 p-5 rounded-2xl bg-[#101B2B] border border-white/10 space-y-3 h-fit">
            <h2 className="font-extrabold text-white flex items-center gap-2"><Plus className="w-4 h-4 text-[#E50920]" /> إضافة فيلم جديد</h2>
            <input required value={mTitle} onChange={(e) => setMTitle(e.target.value)} placeholder="عنوان الفيلم" className="w-full rounded-xl bg-[#080F1B] border border-white/10 px-3 py-2 text-xs text-white" />
            <input required value={mOrig} onChange={(e) => setMOrig(e.target.value)} placeholder="Original Title" className="w-full rounded-xl bg-[#080F1B] border border-white/10 px-3 py-2 text-xs text-white" />
            <div className="grid grid-cols-2 gap-2">
              <select value={mCat} onChange={(e) => setMCat(e.target.value)} className="rounded-xl bg-[#080F1B] border border-white/10 px-3 py-2 text-xs text-white">
                {categories.filter((c) => c.slug !== "live" && c.slug !== "latest").map((c) => <option key={c.id} value={c.slug}>{c.nameAr}</option>)}
              </select>
              <select value={mStatus} onChange={(e) => setMStatus(e.target.value as "published" | "draft")} className="rounded-xl bg-[#080F1B] border border-white/10 px-3 py-2 text-xs text-white">
                <option value="published">منشور (Published)</option>
                <option value="draft">مسودة (Draft)</option>
              </select>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input type="number" value={mYear} onChange={(e) => setMYear(e.target.value)} placeholder="السنة" className="rounded-xl bg-[#080F1B] border border-white/10 px-2.5 py-2 text-xs text-white" />
              <input type="number" value={mDur} onChange={(e) => setMDur(e.target.value)} placeholder="المدة (د)" className="rounded-xl bg-[#080F1B] border border-white/10 px-2.5 py-2 text-xs text-white" />
              <input type="number" step="0.1" value={mRating} onChange={(e) => setMRating(e.target.value)} placeholder="التقييم" className="rounded-xl bg-[#080F1B] border border-white/10 px-2.5 py-2 text-xs text-white" />
            </div>
            <input value={mDirector} onChange={(e) => setMDirector(e.target.value)} placeholder="المخرج" className="w-full rounded-xl bg-[#080F1B] border border-white/10 px-3 py-2 text-xs text-white" />
            <input value={mActors} onChange={(e) => setMActors(e.target.value)} placeholder="الممثلون (مفصولين بفاصلة)" className="w-full rounded-xl bg-[#080F1B] border border-white/10 px-3 py-2 text-xs text-white" />
            <input value={mGenres} onChange={(e) => setMGenres(e.target.value)} placeholder="التصنيفات (أكشن, دراما)" className="w-full rounded-xl bg-[#080F1B] border border-white/10 px-3 py-2 text-xs text-white" />
            <div className="space-y-1">
              <input required value={mPoster} onChange={(e) => setMPoster(e.target.value)} placeholder="رابط البوستر" className="w-full rounded-xl bg-[#080F1B] border border-white/10 px-3 py-2 text-xs text-white" />
              <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], "poster")} className="text-[11px] text-[#A0A8B5]" />
            </div>
            <input required value={mBackdrop} onChange={(e) => setMBackdrop(e.target.value)} placeholder="رابط الخلفية" className="w-full rounded-xl bg-[#080F1B] border border-white/10 px-3 py-2 text-xs text-white" />
            <input value={mStream} onChange={(e) => setMStream(e.target.value)} placeholder="رابط البث المرخّص (MP4/HLS)" className="w-full rounded-xl bg-[#080F1B] border border-white/10 px-3 py-2 text-xs text-white" />
            <textarea required rows={3} value={mDesc} onChange={(e) => setMDesc(e.target.value)} placeholder="وصف الفيلم..." className="w-full rounded-xl bg-[#080F1B] border border-white/10 px-3 py-2 text-xs text-white" />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[#E50920] text-white font-bold text-xs">حفظ الفيلم</button>
          </form>

          <div className="lg:col-span-8 p-5 rounded-2xl bg-[#101B2B] border border-white/10 space-y-4 overflow-x-auto">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-extrabold text-white">الأفلام ({moviesPage.total})</h2>
              <div className="flex gap-2">
                <button type="button" onClick={() => runBulkAction("bulk_status", "published")} className="px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 text-xs font-bold">نشر المحدد</button>
                <button type="button" onClick={() => runBulkAction("bulk_status", "draft")} className="px-3 py-1.5 rounded-lg bg-amber-500/20 text-amber-300 text-xs font-bold">مسودة للمحدد</button>
                <button type="button" onClick={() => runBulkAction("bulk_delete")} className="px-3 py-1.5 rounded-lg bg-red-500/20 text-red-300 text-xs font-bold">حذف المحدد ({selectedIds.length})</button>
              </div>
            </div>
            <table className="w-full text-right text-xs">
              <thead>
                <tr className="border-b border-white/10 text-[#A0A8B5]">
                  <th className="py-2">#</th>
                  <th className="py-2">العنوان</th>
                  <th className="py-2">القسم</th>
                  <th className="py-2">السنة</th>
                  <th className="py-2">الحالة</th>
                  <th className="py-2">حذف</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {moviesPage.items.map((m) => (
                  <tr key={m.id}>
                    <td className="py-2.5">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(m.id)}
                        onChange={(e) =>
                          setSelectedIds((prev) =>
                            e.target.checked ? [...prev, m.id] : prev.filter((id) => id !== m.id)
                          )
                        }
                      />
                    </td>
                    <td className="py-2.5 font-bold text-white"><Link href={`/movie/${m.slug}`}>{m.title}</Link></td>
                    <td className="py-2.5 text-[#A0A8B5]">{m.categoryNameAr}</td>
                    <td className="py-2.5 text-[#A0A8B5]">{m.releaseYear}</td>
                    <td className="py-2.5">
                      <button type="button" onClick={() => toggleMovieStatus(m)} className={`px-2.5 py-1 rounded-lg font-bold ${m.status === "published" ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300"}`}>
                        {m.status === "published" ? "منشور" : "مسودة"}
                      </button>
                    </td>
                    <td className="py-2.5">
                      <button type="button" onClick={() => deleteMovie(m.id)} className="text-red-400"><Trash2 className="w-4 h-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {moviesPage.totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-2">
                <button disabled={moviesPage.page <= 1} onClick={() => refresh(moviesPage.page - 1)} className="px-3 py-1.5 rounded-lg bg-[#080F1B] text-xs disabled:opacity-40">السابق</button>
                <span className="text-xs text-[#A0A8B5]">{moviesPage.page} / {moviesPage.totalPages}</span>
                <button disabled={moviesPage.page >= moviesPage.totalPages} onClick={() => refresh(moviesPage.page + 1)} className="px-3 py-1.5 rounded-lg bg-[#080F1B] text-xs disabled:opacity-40">التالي</button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SERIES & EPISODES */}
      {tab === "series" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={addEpisode} className="lg:col-span-4 p-5 rounded-2xl bg-[#101B2B] border border-white/10 space-y-3 h-fit">
            <h2 className="font-extrabold text-white">إضافة حلقة لمسلسل</h2>
            <select value={epSeriesId} onChange={(e) => setEpSeriesId(e.target.value)} className="w-full rounded-xl bg-[#080F1B] border border-white/10 px-3 py-2 text-xs text-white">
              {series.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input type="number" value={epSeason} onChange={(e) => setEpSeason(e.target.value)} placeholder="رقم الموسم" className="rounded-xl bg-[#080F1B] border border-white/10 px-3 py-2 text-xs text-white" />
              <input type="number" value={epNum} onChange={(e) => setEpNum(e.target.value)} placeholder="رقم الحلقة" className="rounded-xl bg-[#080F1B] border border-white/10 px-3 py-2 text-xs text-white" />
            </div>
            <input required value={epTitle} onChange={(e) => setEpTitle(e.target.value)} placeholder="عنوان الحلقة" className="w-full rounded-xl bg-[#080F1B] border border-white/10 px-3 py-2 text-xs text-white" />
            <input required value={epStream} onChange={(e) => setEpStream(e.target.value)} placeholder="رابط البث المرخّص" className="w-full rounded-xl bg-[#080F1B] border border-white/10 px-3 py-2 text-xs text-white" />
            <textarea required rows={2} value={epDesc} onChange={(e) => setEpDesc(e.target.value)} placeholder="وصف الحلقة..." className="w-full rounded-xl bg-[#080F1B] border border-white/10 px-3 py-2 text-xs text-white" />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[#E50920] text-white font-bold text-xs">إضافة الحلقة</button>
          </form>

          <div className="lg:col-span-8 space-y-4">
            {series.map((s) => (
              <div key={s.id} className="p-5 rounded-2xl bg-[#101B2B] border border-white/10 space-y-2">
                <div className="flex items-center justify-between">
                  <Link href={`/series/${s.slug}`} className="font-extrabold text-white hover:text-[#E50920]">{s.title}</Link>
                  <span className="text-xs text-[#A0A8B5]">{s.seasons.length} مواسم</span>
                </div>
                {s.seasons.map((sea) => (
                  <div key={sea.id} className="p-3 rounded-xl bg-[#080F1B] text-xs space-y-1">
                    <p className="font-bold text-white">{sea.title} ({sea.episodes.length} حلقات)</p>
                    <div className="flex flex-wrap gap-2">
                      {sea.episodes.map((ep) => (
                        <Link key={ep.id} href={`/series/${s.slug}/season/${sea.seasonNumber}/episode/${ep.episodeNumber}`} className="px-2.5 py-1 rounded-lg bg-[#101B2B] text-slate-200 hover:bg-[#E50920]">
                          ح{ep.episodeNumber}: {ep.title}
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* BULK CSV IMPORT */}
      {tab === "bulk" && (
        <div className="p-6 rounded-2xl bg-[#101B2B] border border-white/10 space-y-4 max-w-4xl">
          <h2 className="font-extrabold text-white">الاستيراد الجماعي للأفلام عبر CSV</h2>
          <p className="text-xs text-[#A0A8B5]">يتم التحقق من كل صف باستخدام Zod قبل إدراجه في قاعدة البيانات.</p>
          <textarea
            rows={8}
            dir="ltr"
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            className="w-full rounded-xl bg-[#080F1B] border border-white/10 p-3 font-mono text-xs text-slate-200"
          />
          <button type="button" onClick={runCsvImport} className="px-6 py-2.5 rounded-xl bg-[#E50920] text-white font-bold text-xs">
            استيراد ملف CSV الآن
          </button>
        </div>
      )}

      {/* HOMEPAGE MANAGEMENT */}
      {tab === "homepage" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-5 rounded-2xl bg-[#101B2B] border border-white/10 space-y-4">
            <h2 className="font-extrabold text-white">إدارة البانرات الرئيسية (Hero Banner)</h2>
            <form onSubmit={addBanner} className="space-y-2.5">
              <input required value={banTitle} onChange={(e) => setBanTitle(e.target.value)} placeholder="عنوان البانر" className="w-full rounded-xl bg-[#080F1B] border border-white/10 px-3 py-2 text-xs text-white" />
              <input required value={banSlug} onChange={(e) => setBanSlug(e.target.value)} placeholder="Slug الفيلم (مثل welad-rizk-3)" className="w-full rounded-xl bg-[#080F1B] border border-white/10 px-3 py-2 text-xs text-white" />
              <input required value={banImg} onChange={(e) => setBanImg(e.target.value)} placeholder="رابط صورة الخلفية" className="w-full rounded-xl bg-[#080F1B] border border-white/10 px-3 py-2 text-xs text-white" />
              <textarea required rows={2} value={banDesc} onChange={(e) => setBanDesc(e.target.value)} placeholder="وصف البانر..." className="w-full rounded-xl bg-[#080F1B] border border-white/10 px-3 py-2 text-xs text-white" />
              <button type="submit" className="w-full py-2 rounded-xl bg-[#E50920] text-white font-bold text-xs">إضافة بانر</button>
            </form>
            <div className="space-y-2">
              {banners.map((b) => (
                <div key={b.id} className="flex items-center justify-between p-3 rounded-xl bg-[#080F1B] text-xs">
                  <span className="font-bold text-white">{b.title}</span>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/admin/homepage?id=${b.id}`, { method: "DELETE" });
                      await refresh();
                    }}
                    className="text-red-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-[#101B2B] border border-white/10 space-y-3">
            <h2 className="font-extrabold text-white">أقسام الصفحة الرئيسية (تفعيل / إخفاء)</h2>
            {sections.map((sec) => (
              <div key={sec.id} className="flex items-center justify-between p-3 rounded-xl bg-[#080F1B] text-xs">
                <span className="font-bold text-white">{sec.sortOrder}. {sec.titleAr}</span>
                <button
                  type="button"
                  onClick={() => toggleSection(sec)}
                  className={`px-3 py-1 rounded-lg font-bold ${sec.isEnabled ? "bg-emerald-500/20 text-emerald-300" : "bg-white/10 text-[#A0A8B5]"}`}
                >
                  {sec.isEnabled ? "مفعّل" : "مخفي"}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* LIVE TV */}
      {tab === "live" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={addChannel} className="p-5 rounded-2xl bg-[#101B2B] border border-white/10 space-y-3 h-fit">
            <h2 className="font-extrabold text-white">إضافة قناة بث مباشر</h2>
            <input required value={chName} onChange={(e) => setChName(e.target.value)} placeholder="اسم القناة" className="w-full rounded-xl bg-[#080F1B] border border-white/10 px-3 py-2 text-xs text-white" />
            <input required value={chCat} onChange={(e) => setChCat(e.target.value)} placeholder="التصنيف" className="w-full rounded-xl bg-[#080F1B] border border-white/10 px-3 py-2 text-xs text-white" />
            <input required value={chUrl} onChange={(e) => setChUrl(e.target.value)} placeholder="رابط البث المرخّص (HLS / MP4)" className="w-full rounded-xl bg-[#080F1B] border border-white/10 px-3 py-2 text-xs text-white" />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[#E50920] text-white font-bold text-xs">إضافة القناة</button>
          </form>

          <div className="space-y-2">
            {channels.map((ch) => (
              <div key={ch.id} className="p-4 rounded-2xl bg-[#101B2B] border border-white/10 flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold text-white">{ch.name}</p>
                  <p className="text-[#A0A8B5]">{ch.category} • {ch.streamType.toUpperCase()}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`/api/admin/live?id=${ch.id}`, { method: "DELETE" });
                    await refresh();
                  }}
                  className="text-red-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CATEGORIES */}
      {tab === "categories" && (
        <div className="max-w-2xl p-6 rounded-2xl bg-[#101B2B] border border-white/10 space-y-4">
          <h2 className="font-extrabold text-white">إدارة الأقسام</h2>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await fetch("/api/admin/settings", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ nameAr: catAr, nameEn: catEn }),
              });
              setCatAr("");
              setCatEn("");
              await refresh();
            }}
            className="grid grid-cols-3 gap-2"
          >
            <input required value={catAr} onChange={(e) => setCatAr(e.target.value)} placeholder="الاسم بالعربية" className="rounded-xl bg-[#080F1B] border border-white/10 px-3 py-2 text-xs text-white" />
            <input required value={catEn} onChange={(e) => setCatEn(e.target.value)} placeholder="English Name" className="rounded-xl bg-[#080F1B] border border-white/10 px-3 py-2 text-xs text-white" />
            <button type="submit" className="rounded-xl bg-[#E50920] text-white font-bold text-xs">إضافة</button>
          </form>
          <div className="space-y-2">
            {categories.map((c) => (
              <div key={c.id} className="flex items-center justify-between p-3 rounded-xl bg-[#080F1B] text-xs">
                <span className="font-bold text-white">{c.nameAr} ({c.slug})</span>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`/api/admin/settings?id=${c.id}`, { method: "DELETE" });
                    await refresh();
                  }}
                  className="text-red-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* USERS */}
      {tab === "users" && (
        <div className="p-6 rounded-2xl bg-[#101B2B] border border-white/10 overflow-x-auto">
          <h2 className="font-extrabold text-white mb-4">المستخدمون والصلاحيات</h2>
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="border-b border-white/10 text-[#A0A8B5]">
                <th className="py-2">الاسم</th>
                <th className="py-2">البريد</th>
                <th className="py-2">الصلاحية</th>
                <th className="py-2">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="py-3 font-bold text-white">{u.fullName}</td>
                  <td className="py-3 text-[#A0A8B5]">{u.email}</td>
                  <td className="py-3">
                    <select
                      value={u.role}
                      onChange={async (e) => {
                        await fetch("/api/admin/settings", {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ entity: "user", userId: u.id, role: e.target.value as UserRole }),
                        });
                        await refresh();
                      }}
                      className="rounded-lg bg-[#080F1B] border border-white/10 px-2 py-1 text-white"
                    >
                      <option value="user">user</option>
                      <option value="moderator">moderator</option>
                      <option value="admin">admin</option>
                      <option value="super_admin">super_admin</option>
                    </select>
                  </td>
                  <td className="py-3">
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch("/api/admin/settings", {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ entity: "user", userId: u.id, isActive: !u.isActive }),
                        });
                        await refresh();
                      }}
                      className={`px-3 py-1 rounded-lg font-bold ${u.isActive ? "bg-emerald-500/20 text-emerald-300" : "bg-red-500/20 text-red-300"}`}
                    >
                      {u.isActive ? "نشط" : "موقوف"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* SETTINGS */}
      {tab === "settings" && (
        <form onSubmit={saveSettings} className="max-w-xl p-6 rounded-2xl bg-[#101B2B] border border-white/10 space-y-3">
          <h2 className="font-extrabold text-white">إعدادات الموقع والـ SEO</h2>
          <input value={settings.siteName} onChange={(e) => setSettings({ ...settings, siteName: e.target.value })} placeholder="اسم الموقع" className="w-full rounded-xl bg-[#080F1B] border border-white/10 px-3 py-2.5 text-sm text-white" />
          <input value={settings.seoTitle} onChange={(e) => setSettings({ ...settings, seoTitle: e.target.value })} placeholder="عنوان SEO" className="w-full rounded-xl bg-[#080F1B] border border-white/10 px-3 py-2.5 text-sm text-white" />
          <textarea rows={2} value={settings.seoDescription} onChange={(e) => setSettings({ ...settings, seoDescription: e.target.value })} placeholder="وصف SEO" className="w-full rounded-xl bg-[#080F1B] border border-white/10 px-3 py-2.5 text-sm text-white" />
          <input value={settings.contactEmail} onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })} placeholder="البريد الإلكتروني للتواصل" className="w-full rounded-xl bg-[#080F1B] border border-white/10 px-3 py-2.5 text-sm text-white" />
          <input value={settings.footerText} onChange={(e) => setSettings({ ...settings, footerText: e.target.value })} placeholder="نص الفوتر" className="w-full rounded-xl bg-[#080F1B] border border-white/10 px-3 py-2.5 text-sm text-white" />
          <label className="flex items-center gap-2 text-xs text-slate-200">
            <input type="checkbox" checked={settings.allowRegistration} onChange={(e) => setSettings({ ...settings, allowRegistration: e.target.checked })} />
            <span>السماح بتسجيل مستخدمين جدد</span>
          </label>
          <button type="submit" className="px-6 py-2.5 rounded-xl bg-[#E50920] text-white font-bold text-sm">حفظ الإعدادات</button>
        </form>
      )}

      {/* ACTIVITY LOGS */}
      {tab === "logs" && (
        <div className="p-6 rounded-2xl bg-[#101B2B] border border-white/10 space-y-2">
          <h2 className="font-extrabold text-white mb-3">سجل نشاط الإدارة (Activity Logs)</h2>
          {logs.map((log) => (
            <div key={log.id} className="p-3 rounded-xl bg-[#080F1B] border border-white/5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div>
                <span className="font-extrabold text-[#E50920] ml-2">{log.action}</span>
                <span className="text-white font-semibold">{log.details}</span>
              </div>
              <span className="text-[#A0A8B5]">
                {log.adminName} • {new Date(log.createdAt).toLocaleString("ar-EG")}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
