import { DynamicHeroBanner } from "@/components/hero/DynamicHeroBanner";
import { HorizontalCarousel } from "@/components/catalog/HorizontalCarousel";
import { ContinueWatchingRow } from "@/components/catalog/ContinueWatchingRow";
import { db } from "@/lib/database/repository";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const { banners, sections } = db.getHomepageData();

  return (
    <div className="pb-12">
      <DynamicHeroBanner banners={banners} />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20 space-y-12">
        <ContinueWatchingRow />

        {sections.map(({ section, items }) => {
          const viewAllHref =
            section.sourceType === "category" && section.categorySlug
              ? `/category/${section.categorySlug}`
              : section.sourceType === "most_viewed"
                ? "/search?sort=views"
                : section.sourceType === "top_rated"
                  ? "/search?sort=rating"
                  : "/category/latest";

          return (
            <HorizontalCarousel
              key={section.id}
              title={section.titleAr}
              items={items}
              viewAllHref={viewAllHref}
            />
          );
        })}
      </div>
    </div>
  );
}
