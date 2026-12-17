import type { Metadata } from "next";
import { db } from "@/lib/database/repository";
import { LiveTvClient } from "@/components/live/LiveTvClient";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "البث المباشر" };

export default function LivePage() {
  const channels = db.listLiveChannels(true);
  return <LiveTvClient channels={channels} />;
}
