import Link from "next/link";
import { OfficialLogo } from "@/components/ui/OfficialLogo";
import type { WebsiteSettingsRecord } from "@/types/platform";

export function Footer({ settings }: { settings: WebsiteSettingsRecord }) {
  return (
    <footer className="mt-20 border-t border-white/10 bg-[#060B14]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-2 space-y-4">
            <OfficialLogo size="md" logoUrl={settings.logoUrl} />
            <p className="text-[#A0A8B5] text-sm leading-relaxed max-w-md">
              منصة <strong className="text-white">{settings.siteName}</strong> — منصتك العربية
              المتكاملة لمشاهدة الأفلام والمسلسلات العربية والأجنبية والأنيميشن والمسرحيات والبث
              المباشر بجودة عالية.
            </p>
            <p className="text-xs text-[#A0A8B5]">تواصل معنا: {settings.contactEmail}</p>
          </div>

          <div>
            <h3 className="text-white font-bold text-sm mb-4">الأقسام</h3>
            <ul className="space-y-2 text-sm text-[#A0A8B5]">
              <li><Link href="/category/arabic-movies" className="hover:text-white">أفلام عربي</Link></li>
              <li><Link href="/category/foreign-movies" className="hover:text-white">أفلام أجنبي</Link></li>
              <li><Link href="/category/arabic-series" className="hover:text-white">مسلسلات عربي</Link></li>
              <li><Link href="/category/foreign-series" className="hover:text-white">مسلسلات أجنبي</Link></li>
              <li><Link href="/category/cartoon-movies" className="hover:text-white">أفلام كرتون</Link></li>
              <li><Link href="/category/theater" className="hover:text-white">مسرحيات</Link></li>
              <li><Link href="/live" className="hover:text-white">بث مباشر</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-bold text-sm mb-4">روابط سريعة</h3>
            <ul className="space-y-2 text-sm text-[#A0A8B5]">
              <li><Link href="/search" className="hover:text-white">البحث المتقدم</Link></li>
              <li><Link href="/profile" className="hover:text-white">حسابي والمفضلة</Link></li>
              <li><Link href="/admin" className="hover:text-white">لوحة الإدارة</Link></li>
              {settings.socialTelegram && (
                <li><a href={settings.socialTelegram} target="_blank" rel="noreferrer" className="hover:text-white">تيليجرام</a></li>
              )}
              {settings.socialFacebook && (
                <li><a href={settings.socialFacebook} target="_blank" rel="noreferrer" className="hover:text-white">فيسبوك</a></li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#A0A8B5]">
          <p>{settings.footerText}</p>
          <p>مصادر بث مرخّصة ومتوافقة مع معايير الجودة العالية.</p>
        </div>
      </div>
    </footer>
  );
}
