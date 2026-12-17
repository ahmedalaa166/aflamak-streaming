import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { db } from "@/lib/database/repository";
import { ProVideoPlayer } from "@/components/player/ProVideoPlayer";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string; seasonNumber: string; episodeNumber: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, seasonNumber, episodeNumber } = await params;
  const sr = db.findSeriesBySlug(slug);
  if (!sr) return { title: "غير موجود" };
  return { title: `${sr.title} - الموسم ${seasonNumber} الحلقة ${episodeNumber}` };
}

export default async function EpisodePlaybackPage({ params }: Props) {
  const { slug, seasonNumber, episodeNumber } = await params;
  const sNum = Number(seasonNumber);
  const eNum = Number(episodeNumber);

  const series = db.findSeriesBySlug(slug);
  const season = series?.seasons.find((s) => s.seasonNumber === sNum);
  const epIdx = season?.episodes.findIndex((e) => e.episodeNumber === eNum) ?? -1;
  const episode = epIdx >= 0 ? season!.episodes[epIdx] : undefined;

  if (!series || !season || !episode) notFound();

  const prevEp = epIdx > 0 ? season.episodes[epIdx - 1] : undefined;
  const nextEp = epIdx < season.episodes.length - 1 ? season.episodes[epIdx + 1] : undefined;
  const nextHref = nextEp
    ? `/series/${series.slug}/season/${season.seasonNumber}/episode/${nextEp.episodeNumber}`
    : undefined;
  const prevHref = prevEp
    ? `/series/${series.slug}/season/${season.seasonNumber}/episode/${prevEp.episodeNumber}`
    : undefined;

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href={`/series/${series.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#A0A8B5] hover:text-white mb-2"
          >
            <ArrowRight className="w-4 h-4" />
            <span>العودة إلى صفحة {series.title}</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            {series.title} — الموسم {season.seasonNumber} • الحلقة {episode.episodeNumber}: {episode.title}
          </h1>
          <p className="text-sm text-[#A0A8B5] mt-1">{episode.description}</p>
        </div>

        <div className="flex items-center gap-2">
          {prevHref && (
            <Link
              href={prevHref}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#101B2B] hover:bg-white/15 border border-white/10 text-xs font-bold text-white"
            >
              <ChevronRight className="w-4 h-4" />
              <span>الحلقة السابقة</span>
            </Link>
          )}
          {nextHref && (
            <Link
              href={nextHref}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#E50920] hover:bg-[#B50719] text-xs font-bold text-white"
            >
              <span>الحلقة التالية</span>
              <ChevronLeft className="w-4 h-4" />
            </Link>
          )}
        </div>
      </div>

      <ProVideoPlayer
        sources={episode.sources}
        posterUrl={episode.thumbnailUrl}
        title={series.title}
        contentKind="series"
        contentId={series.id}
        contentSlug={series.slug}
        episodeLabel={`م${season.seasonNumber} • ح${episode.episodeNumber}: ${episode.title}`}
        episodePath={`/series/${series.slug}/season/${season.seasonNumber}/episode/${episode.episodeNumber}`}
        nextEpisodeHref={nextHref}
      />

      {/* Season Selection & Episode Navigation */}
      <div className="p-6 rounded-2xl bg-[#101B2B] border border-white/10 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold text-white">التنقل بين المواسم والحلقات</h2>
          <div className="flex flex-wrap gap-2">
            {series.seasons.map((s) => (
              <Link
                key={s.id}
                href={`/series/${series.slug}/season/${s.seasonNumber}/episode/${s.episodes[0]?.episodeNumber ?? 1}`}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold ${
                  s.seasonNumber === season.seasonNumber
                    ? "bg-[#E50920] text-white"
                    : "bg-[#080F1B] text-[#A0A8B5] hover:text-white"
                }`}
              >
                {s.title}
              </Link>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
          {season.episodes.map((ep) => {
            const active = ep.episodeNumber === episode.episodeNumber;
            return (
              <Link
                key={ep.id}
                href={`/series/${series.slug}/season/${season.seasonNumber}/episode/${ep.episodeNumber}`}
                className={`p-3 rounded-xl border text-center transition ${
                  active
                    ? "bg-[#E50920] border-[#E50920] text-white font-extrabold"
                    : "bg-[#080F1B] border-white/10 text-slate-200 hover:border-[#E50920]/60 font-bold"
                }`}
              >
                <div className="text-xs">الحلقة {ep.episodeNumber}</div>
                <div className="text-[11px] opacity-80 truncate mt-0.5">{ep.title}</div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
