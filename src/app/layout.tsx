import type { Metadata, Viewport } from "next";
import "@/styles/globals.css";
import { AuthProvider } from "@/features/auth/AuthContext";
import { db } from "@/lib/database/repository";

export function generateMetadata(): Metadata {
  const settings = db.getSettings();
  return {
    title: {
      default: settings.seoTitle || "أفلامك | منصة البث السينمائي",
      template: `%s | ${settings.siteName}`,
    },
    description: settings.seoDescription,
    icons: { icon: settings.faviconUrl, apple: settings.logoUrl },
    openGraph: {
      title: settings.seoTitle,
      description: settings.seoDescription,
      siteName: settings.siteName,
      locale: "ar_EG",
      type: "website",
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#080F1B",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased bg-[#080F1B] text-white selection:bg-[#E50920] selection:text-white">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
