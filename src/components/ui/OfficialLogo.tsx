"use client";

import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils/helpers";

interface OfficialLogoProps {
  size?: "sm" | "md" | "lg";
  href?: string;
  logoUrl?: string;
  className?: string;
}

export function OfficialLogo({
  size = "md",
  href = "/",
  logoUrl = "/images/aflamak-logo.jpg",
  className,
}: OfficialLogoProps) {
  const px = { sm: 44, md: 54, lg: 76 }[size];

  const visual = (
    <span className={cn("inline-flex items-center gap-2.5 select-none group", className)}>
      <span
        className="relative overflow-hidden rounded-xl border border-white/10 bg-[#080F1B] shadow-lg transition-transform duration-300 group-hover:scale-105 shrink-0"
        style={{ width: px, height: px }}
      >
        <Image
          src={logoUrl}
          alt="شعار أفلامك"
          fill
          sizes={`${px}px`}
          priority
          className="object-contain"
        />
      </span>
    </span>
  );

  if (!href) return visual;
  return (
    <Link href={href} aria-label="أفلامك - الرئيسية">
      {visual}
    </Link>
  );
}
