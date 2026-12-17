import Image from "next/image";

export default function Loading() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[#080F1B]">
      <div className="relative w-20 h-20 rounded-2xl overflow-hidden border border-white/10 animate-pulse">
        <Image src="/images/aflamak-logo.jpg" alt="أفلامك" fill sizes="80px" className="object-contain" />
      </div>
      <div className="w-40 h-1.5 rounded-full bg-white/10 overflow-hidden">
        <div className="h-full w-1/2 bg-[#E50920] rounded-full animate-pulse" />
      </div>
    </div>
  );
}
