import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, Eye, Globe, Play, Star } from "lucide-react";
import { db } from "@/lib/database/repository";
import { formatViews } from "@/lib/utils/helpers";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const sr = db.findSeriesBySlug(slug);
  if (!sr) return { title: "غير موجود" };
  return { title: `${sr.title} (${sr.releaseYear})`, description: sr.description };
}

export default async function SeriesPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const series = db.findSeriesBySlug(slug);
  if (!series || series.status !== "published") notFound();

  const firstSeason = series.seasons[0];
  const firstEpisode = firstSeason?.episodes[0];

  return (
    <div className="pb-16">
      <section className="relative min-h-[500px] pt-28 pb-12 overflow-hidden">
        <div className="absolute inset-0">
          <Image src={series.backdropUrl} alt={series.title} fill priority sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080F1B] via-[#080F1B]/80 to-[#080F1B]/45" />
          <div className="absolute inset-0 bg-gradient-to-l from-[#080F1B]/95 via-[#080F1B]/60 to-transparent" />
        </div>

        <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-3 hidden sm:block max-w-[250px]">
            <div className="relative aspect-[2/3] rounded-2xl overflow-hidden border border-white/15 shadow-2xl">
              <Image src={series.posterUrl} alt={series.title} fill priority sizes="250px" className="object-cover" />
            </div>
          </div>

          <div className="lg:col-span-9 space-y-5">
            <div className="flex flex-wrap gap-2 text-xs font-bold">
              <span className="px-3 py-1 rounded-full bg-[#E50920] text-white">{series.categoryNameAr}</span>
              <span className="px-2.5 py-1 rounded-full bg-white/10 text-white">{series.seasons.length} مواسم</span>
              <span className="px-2.5 py-1 rounded-full bg-white/10 text-white">{series.country}</span>
            </div>

            <div>
              <h1 className="text-3xl sm:text-5xl font-black text-white">{series.title}</h1>
              <p className="text-[#A0A8B5] font-semibold mt-1">{series.originalTitle}</p>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-200 font-semibold">
              <span className="inline-flex items-center gap-1 text-amber-400 font-extrabold">
                <Star className="w-4 h-4 fill-amber-400" />
                {series.rating.toFixed(1)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[#A0A8B5]" />
                {series.releaseYear}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-[#A0A8B5]" />
                {series.language}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Eye className="w-4 h-4 text-[#A0A8B5]" />
                {formatViews(series.viewsCount)}
              </span>
            </div>

            <p className="text-slate-200 text-sm sm:text-base leading-relaxed max-w-3xl">{series.description}</p>
            <p className="text-xs text-[#A0A8B5]">
              المخرج: <strong className="text-white">{series.director}</strong>
            </p>

            {firstSeason && firstEpisode && (
              <Link
                href={`/series/${series.slug}/season/${firstSeason.seasonNumber}/episode/${firstEpisode.episodeNumber}`}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl bg-[#E50920] hover:bg-[#B50719] text-white font-extrabold text-sm red-glow transition"
              >
                <Play className="w-5 h-5 fill-white" />
                <span>ابدأ المشاهدة — الموسم {firstSeason.seasonNumber} الحلقة {firstEpisode.episodeNumber}</span>
              </Link>
            )}
          </div>
        </div>
      </section>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12 mt-8">
        {series.seasons.map((season) => (
          <section key={season.id} className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-1.5 h-7 rounded-full bg-[#E50920]" />
              <div>
                <h2 className="text-2xl font-extrabold text-white">{season.title}</h2>
                {season.description && <p className="text-xs text-[#A0A8B5] mt-0.5">{season.description}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {season.episodes.map((ep) => (
                <Link
                  key={ep.id}
                  href={`/series/${series.slug}/season/${season.seasonNumber}/episode/${ep.episodeNumber}`}
                  className="group rounded-2xl overflow-hidden bg-[#101B2B] border border-white/10 hover:border-[#E50920] transition flex flex-col"
                >
                  <div className="relative aspect-video w-full overflow-hidden">
                    <Image src={ep.thumbnailUrl} alt={ep.title} fill sizes="33vw" className="object-cover group-hover:scale-105 transition" />
                    <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
                      <span className="w-11 h-11 rounded-full bg-[#E50920] flex items-center justify-center shadow-lg">
                        <Play className="w-5 h-5 fill-white text-white" />
                      </span>
                    </div>
                    <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/75 text-white text-[11px] font-bold">
                      {ep.durationMinutes} د
                    </span>
                  </div>
                  <div className="p-4 space-y-1">
                    <span className="text-xs font-extrabold text-[#E50920]">الحلقة {ep.episodeNumber}</span>
                    <h3 className="text-sm font-bold text-white">{ep.title}</h3>
                    <p className="text-xs text-[#A0A8B5] line-clamp-2">{ep.description}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
