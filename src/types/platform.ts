export type UserRole = "user" | "moderator" | "admin" | "super_admin";
export type PublishStatus = "draft" | "published";
export type ContentKind = "movie" | "series";

export interface StreamingSource {
  id: string;
  label: string; // e.g. "1080p FHD", "720p HD", "HLS Auto"
  streamUrl: string;
  streamType: "mp4" | "hls";
  subtitleUrl?: string;
}

export interface CategoryRecord {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  description?: string;
  sortOrder: number;
  isActive: boolean;
}

export interface MovieRecord {
  id: string;
  slug: string;
  title: string;
  originalTitle: string;
  description: string;
  posterUrl: string;
  backdropUrl: string;
  trailerUrl?: string;
  releaseYear: number;
  durationMinutes: number;
  country: string;
  language: string;
  rating: number;
  ratingCount: number;
  director: string;
  actors: string[];
  genres: string[];
  categorySlug: string;
  categoryNameAr: string;
  sources: StreamingSource[];
  status: PublishStatus;
  isFeatured: boolean;
  isPinned: boolean;
  viewsCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface EpisodeRecord {
  id: string;
  seasonId: string;
  seasonNumber: number;
  episodeNumber: number;
  title: string;
  description: string;
  thumbnailUrl: string;
  durationMinutes: number;
  sortOrder: number;
  sources: StreamingSource[];
}

export interface SeasonRecord {
  id: string;
  seriesId: string;
  seasonNumber: number;
  title: string;
  description?: string;
  releaseYear: number;
  episodes: EpisodeRecord[];
}

export interface SeriesRecord {
  id: string;
  slug: string;
  title: string;
  originalTitle: string;
  description: string;
  posterUrl: string;
  backdropUrl: string;
  trailerUrl?: string;
  releaseYear: number;
  country: string;
  language: string;
  rating: number;
  ratingCount: number;
  director: string;
  actors: string[];
  genres: string[];
  categorySlug: string;
  categoryNameAr: string;
  seasons: SeasonRecord[];
  status: PublishStatus;
  isFeatured: boolean;
  isPinned: boolean;
  viewsCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface LiveChannelRecord {
  id: string;
  slug: string;
  name: string;
  logoUrl: string;
  category: string;
  streamUrl: string;
  streamType: "hls" | "mp4";
  isLive: boolean;
  isActive: boolean;
  sortOrder: number;
}

export interface HomepageBannerRecord {
  id: string;
  contentKind: ContentKind;
  contentSlug: string;
  title: string;
  description: string;
  backdropUrl: string;
  releaseYear: number;
  rating: number;
  genre: string;
  sortOrder: number;
  isVisible: boolean;
}

export interface HomepageSectionRecord {
  id: string;
  sectionKey: string;
  titleAr: string;
  sourceType: "latest" | "category" | "most_viewed" | "top_rated" | "picks";
  categorySlug?: string;
  sortOrder: number;
  isEnabled: boolean;
  maxItems: number;
}

export interface WebsiteSettingsRecord {
  siteName: string;
  logoUrl: string;
  faviconUrl: string;
  footerText: string;
  contactEmail: string;
  socialFacebook: string;
  socialTelegram: string;
  socialWhatsapp: string;
  seoTitle: string;
  seoDescription: string;
  allowRegistration: boolean;
}

export interface ActivityLogRecord {
  id: string;
  adminId: string;
  adminName: string;
  action: string;
  entityType: string;
  entityId?: string;
  details: string;
  createdAt: string;
}

export interface WatchHistoryRecord {
  contentKind: ContentKind;
  contentId: string;
  contentSlug: string;
  title: string;
  posterUrl: string;
  episodeLabel?: string;
  episodePath?: string;
  progressSeconds: number;
  durationSeconds: number;
  lastWatchedAt: string;
}

export interface UserRecord {
  id: string;
  email: string;
  username: string;
  fullName: string;
  passwordHash: string;
  role: UserRole;
  isActive: boolean;
  favorites: string[]; // "movie:id" | "series:id"
  watchlist: string[]; // "movie:id" | "series:id"
  ratings: Record<string, number>;
  watchHistory: WatchHistoryRecord[];
  createdAt: string;
}

export type PublicUser = Omit<UserRecord, "passwordHash">;

export interface CatalogCardItem {
  id: string;
  kind: ContentKind;
  slug: string;
  title: string;
  originalTitle: string;
  posterUrl: string;
  backdropUrl: string;
  releaseYear: number;
  rating: number;
  categorySlug: string;
  categoryNameAr: string;
  genres: string[];
  viewsCount: number;
  isPinned: boolean;
  createdAt: string;
}
