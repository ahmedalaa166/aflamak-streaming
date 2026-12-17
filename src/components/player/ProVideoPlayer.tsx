"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  FastForward,
  Maximize,
  Minimize,
  Pause,
  Play,
  Rewind,
  SkipForward,
  Subtitles,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { ContentKind, StreamingSource } from "@/types/platform";
import { useAuth } from "@/features/auth/AuthContext";

interface ProVideoPlayerProps {
  sources: StreamingSource[];
  posterUrl?: string;
  title: string;
  contentKind?: ContentKind;
  contentId?: string;
  contentSlug?: string;
  episodeLabel?: string;
  episodePath?: string;
  nextEpisodeHref?: string;
  isLive?: boolean;
}

function formatClock(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s < 10 ? "0" : ""}${s}`;
}

export function ProVideoPlayer({
  sources,
  posterUrl,
  title,
  contentKind,
  contentId,
  contentSlug,
  episodeLabel,
  episodePath,
  nextEpisodeHref,
  isLive = false,
}: ProVideoPlayerProps) {
  const { saveWatchHistory } = useAuth();
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const lastSavedRef = useRef(0);

  const safeSources: StreamingSource[] =
    sources.length > 0
      ? sources
      : [
          {
            id: "fallback",
            label: "1080p FHD",
            streamUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
            streamType: "mp4",
          },
        ];

  const [activeSource, setActiveSource] = useState<StreamingSource>(safeSources[0]);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [speed, setSpeed] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [subtitlesOn, setSubtitlesOn] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    setActiveSource(safeSources[0]);
    setErrorMsg("");
  }, [sources]);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => setErrorMsg("تعذر بدء التشغيل التلقائي، اضغط تشغيل مجدداً."));
    } else {
      v.pause();
    }
  };

  const seekBy = (delta: number) => {
    const v = videoRef.current;
    if (!v || isLive) return;
    v.currentTime = Math.max(0, Math.min(v.duration || 0, v.currentTime + delta));
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  const handleVolume = (val: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.volume = val;
    v.muted = val === 0;
    setVolume(val);
    setMuted(val === 0);
  };

  const cycleSpeed = () => {
    const speeds = [0.5, 1, 1.25, 1.5, 2];
    const next = speeds[(speeds.indexOf(speed) + 1) % speeds.length];
    if (videoRef.current) videoRef.current.playbackRate = next;
    setSpeed(next);
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen?.().then(() => setFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen?.().then(() => setFullscreen(false)).catch(() => {});
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.code === "Space" || e.key.toLowerCase() === "k") {
        e.preventDefault();
        togglePlay();
      } else if (e.key.toLowerCase() === "f") {
        toggleFullscreen();
      } else if (e.key.toLowerCase() === "m") {
        toggleMute();
      } else if (e.key === "ArrowRight") {
        seekBy(10);
      } else if (e.key === "ArrowLeft") {
        seekBy(-10);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const handleTimeUpdate = () => {
    const v = videoRef.current;
    if (!v) return;
    setCurrentTime(v.currentTime);
    setDuration(v.duration || 0);

    if (!isLive && contentKind && contentId && contentSlug && v.duration > 0 && v.currentTime > 5) {
      const now = Date.now();
      if (now - lastSavedRef.current > 15_000) {
        lastSavedRef.current = now;
        saveWatchHistory({
          contentKind,
          contentId,
          contentSlug,
          title,
          posterUrl: posterUrl || "/images/aflamak-logo.jpg",
          episodeLabel,
          episodePath,
          progressSeconds: Math.floor(v.currentTime),
          durationSeconds: Math.floor(v.duration),
        });
      }
    }
  };

  return (
    <div className="space-y-3">
      <div
        ref={containerRef}
        className="relative group aspect-video w-full rounded-2xl overflow-hidden bg-black border border-white/10 shadow-2xl select-none"
      >
        <video
          ref={videoRef}
          key={activeSource.streamUrl}
          src={activeSource.streamUrl}
          poster={posterUrl}
          playsInline
          onClick={togglePlay}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onTimeUpdate={handleTimeUpdate}
          onError={() =>
            setErrorMsg(
              activeSource.streamType === "hls"
                ? "بث HLS يعمل مباشرة على Safari أو المتصفحات الداعمة؛ يمكنك التبديل إلى جودة MP4 أدناه."
                : "تعذر تحميل مصدر البث الحالي، جرب تبديل الجودة."
            )
          }
          className="w-full h-full object-contain bg-black cursor-pointer"
        >
          {subtitlesOn && activeSource.subtitleUrl && (
            <track kind="subtitles" src={activeSource.subtitleUrl} srcLang="ar" label="العربية" default />
          )}
        </video>

        {errorMsg && (
          <div className="absolute top-4 inset-x-4 p-3 rounded-xl bg-red-950/90 border border-red-500/40 text-red-100 text-xs font-bold text-center">
            {errorMsg}
          </div>
        )}

        {/* Custom Controls Overlay */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/70 to-transparent p-3 sm:p-4 space-y-2.5">
          {/* Progress Bar */}
          {!isLive && (
            <div className="flex items-center gap-3 text-[11px] font-bold text-slate-200" dir="ltr">
              <span>{formatClock(currentTime)}</span>
              <input
                type="range"
                min={0}
                max={duration || 100}
                value={currentTime}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (videoRef.current) videoRef.current.currentTime = val;
                  setCurrentTime(val);
                }}
                aria-label="شريط التقدم"
                className="flex-1 accent-[#E50920] h-1.5 cursor-pointer"
              />
              <span>{formatClock(duration)}</span>
            </div>
          )}

          {/* Control Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={playing ? "إيقاف مؤقت" : "تشغيل"}
                className="p-2 rounded-xl bg-[#E50920] hover:bg-[#B50719] text-white transition"
              >
                {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-white" />}
              </button>

              {!isLive && (
                <>
                  <button type="button" onClick={() => seekBy(-10)} title="-10 ثوانٍ" className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white">
                    <Rewind className="w-4 h-4" />
                  </button>
                  <button type="button" onClick={() => seekBy(10)} title="+10 ثوانٍ" className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white">
                    <FastForward className="w-4 h-4" />
                  </button>
                </>
              )}

              <button type="button" onClick={toggleMute} aria-label="الصوت" className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white">
                {muted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.1}
                value={muted ? 0 : volume}
                onChange={(e) => handleVolume(Number(e.target.value))}
                aria-label="مستوى الصوت"
                className="hidden sm:block w-20 accent-[#E50920]"
              />

              {isLive && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E50920] text-white text-[11px] font-extrabold">
                  <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                  مباشر LIVE
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              {!isLive && (
                <button
                  type="button"
                  onClick={cycleSpeed}
                  className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold"
                >
                  {speed}x
                </button>
              )}

              <button
                type="button"
                onClick={() => setSubtitlesOn((v) => !v)}
                title="الترجمة"
                className={`p-2 rounded-xl transition ${subtitlesOn ? "bg-[#E50920]/30 text-white" : "bg-white/10 text-slate-400"}`}
              >
                <Subtitles className="w-4 h-4" />
              </button>

              {nextEpisodeHref && (
                <Link
                  href={nextEpisodeHref}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#E50920] hover:bg-[#B50719] text-white text-xs font-bold"
                >
                  <span>الحلقة التالية</span>
                  <SkipForward className="w-3.5 h-3.5" />
                </Link>
              )}

              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label="ملء الشاشة"
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white"
              >
                {fullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Quality Selector & Shortcuts Hint */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#101B2B] border border-white/10">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-[#A0A8B5]">مصادر البث والجودة:</span>
          {safeSources.map((src) => (
            <button
              key={src.id}
              type="button"
              onClick={() => {
                setErrorMsg("");
                setActiveSource(src);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                activeSource.id === src.id
                  ? "bg-[#E50920] text-white"
                  : "bg-[#080F1B] text-[#A0A8B5] hover:text-white"
              }`}
            >
              {src.label}
            </button>
          ))}
        </div>
        <span className="hidden md:inline text-[11px] text-[#A0A8B5]">
          اختصارات لوحة المفاتيح: Space تشغيل • F ملء الشاشة • M كتم الصوت • ←/→ تقديم وتأخير
        </span>
      </div>
    </div>
  );
}
