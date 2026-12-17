"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Radio } from "lucide-react";
import type { LiveChannelRecord } from "@/types/platform";
import { ProVideoPlayer } from "@/components/player/ProVideoPlayer";

export function LiveTvClient({ channels }: { channels: LiveChannelRecord[] }) {
  const [selected, setSelected] = useState<LiveChannelRecord | undefined>(channels[0]);
  const [catFilter, setCatFilter] = useState("all");

  const categories = Array.from(new Set(channels.map((c) => c.category)));
  const visible = catFilter === "all" ? channels : channels.filter((c) => c.category === catFilter);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E50920]/20 border border-[#E50920]/40 text-red-200 text-xs font-extrabold mb-2">
            <Radio className="w-3.5 h-3.5 text-[#E50920]" />
            <span>البث المباشر المرخّص</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white">البث المباشر</h1>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCatFilter("all")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold ${catFilter === "all" ? "bg-[#E50920] text-white" : "bg-[#101B2B] text-[#A0A8B5]"}`}
          >
            كل القنوات
          </button>
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCatFilter(c)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold ${catFilter === c ? "bg-[#E50920] text-white" : "bg-[#101B2B] text-[#A0A8B5]"}`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {selected && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#E50920] animate-pulse" />
              <span>{selected.name}</span>
              <span className="text-xs text-[#A0A8B5] font-semibold">({selected.category})</span>
            </h2>
          </div>
          <ProVideoPlayer
            sources={[
              {
                id: selected.id,
                label: selected.streamType === "hls" ? "HLS Live" : "HD Live",
                streamUrl: selected.streamUrl,
                streamType: selected.streamType,
              },
            ]}
            title={selected.name}
            isLive
          />
        </div>
      )}

      {/* Channel Switcher Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {visible.map((ch) => {
          const isCurrent = selected?.id === ch.id;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => setSelected(ch)}
              className={`text-right p-4 rounded-2xl border flex items-center gap-4 transition ${
                isCurrent
                  ? "bg-[#E50920]/15 border-[#E50920]"
                  : "bg-[#101B2B] border-white/10 hover:border-white/25"
              }`}
            >
              <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-[#080F1B] border border-white/10 shrink-0">
                <Image src={ch.logoUrl} alt={ch.name} fill sizes="56px" className="object-contain" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-extrabold text-white truncate">{ch.name}</p>
                <p className="text-xs text-[#A0A8B5]">{ch.category}</p>
                {ch.isLive && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-[#E50920] mt-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#E50920] animate-pulse" />
                    مباشر الآن
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
