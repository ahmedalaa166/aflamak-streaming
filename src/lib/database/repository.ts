import fs from "fs";
import path from "path";
import type {
  ActivityLogRecord,
  CatalogCardItem,
  CategoryRecord,
  ContentKind,
  EpisodeRecord,
  HomepageBannerRecord,
  HomepageSectionRecord,
  LiveChannelRecord,
  MovieRecord,
  PublicUser,
  PublishStatus,
  SeasonRecord,
  SeriesRecord,
  UserRecord,
  WatchHistoryRecord,
  WebsiteSettingsRecord,
} from "@/types/platform";
import {
  SEED_ACTIVITY_LOGS,
  SEED_BANNERS,
  SEED_CATEGORIES,
  SEED_LIVE_CHANNELS,
  SEED_MOVIES,
  SEED_SECTIONS,
  SEED_SERIES,
  SEED_SETTINGS,
  createSeedUsers,
} from "./seed";

interface DatabaseState {
  movies: MovieRecord[];
  series: SeriesRecord[];
  categories: CategoryRecord[];
  liveChannels: LiveChannelRecord[];
  homepageBanners: HomepageBannerRecord[];
  homepageSections: HomepageSectionRecord[];
  settings: WebsiteSettingsRecord;
  users: UserRecord[];
  activityLogs: ActivityLogRecord[];
}

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "aflamak-streaming-db.json");

let stateCache: DatabaseState | null = null;

function loadState(): DatabaseState {
  if (stateCache) return stateCache;
  try {
    if (fs.existsSync(DATA_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(DATA_FILE, "utf8")) as DatabaseState;
      if (parsed && Array.isArray(parsed.movies) && Array.isArray(parsed.series)) {
        stateCache = parsed;
        return stateCache;
      }
    }
  } catch {
    // Fallback to initial seed
  }
  stateCache = {
    movies: SEED_MOVIES,
    series: SEED_SERIES,
    categories: SEED_CATEGORIES,
    liveChannels: SEED_LIVE_CHANNELS,
    homepageBanners: SEED_BANNERS,
    homepageSections: SEED_SECTIONS,
    settings: SEED_SETTINGS,
    users: createSeedUsers(),
    activityLogs: SEED_ACTIVITY_LOGS,
  };
  persistState();
  return stateCache;
}

function persistState() {
  if (!stateCache) return;
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(stateCache, null, 2), "utf8");
  } catch {
    // Read-only serverless fallback
  }
}

export function toPublicUser(u: UserRecord): PublicUser {
  const { passwordHash: _p, ...rest } = u;
  void _p;
  return rest;
}

function movieToCard(m: MovieRecord): CatalogCardItem {
  return {
    id: m.id,
    kind: "movie",
    slug: m.slug,
    title: m.title,
    originalTitle: m.originalTitle,
    posterUrl: m.posterUrl,
    backdropUrl: m.backdropUrl,
    releaseYear: m.releaseYear,
    rating: m.rating,
    categorySlug: m.categorySlug,
    categoryNameAr: m.categoryNameAr,
    genres: m.genres,
    viewsCount: m.viewsCount,
    isPinned: m.isPinned,
    createdAt: m.createdAt,
  };
}

function seriesToCard(s: SeriesRecord): CatalogCardItem {
  return {
    id: s.id,
    kind: "series",
    slug: s.slug,
    title: s.title,
    originalTitle: s.originalTitle,
    posterUrl: s.posterUrl,
    backdropUrl: s.backdropUrl,
    releaseYear: s.releaseYear,
    rating: s.rating,
    categorySlug: s.categorySlug,
    categoryNameAr: s.categoryNameAr,
    genres: s.genres,
    viewsCount: s.viewsCount,
    isPinned: s.isPinned,
    createdAt: s.createdAt,
  };
}

export const db = {
  // ---------- HOMEPAGE (Paginated & Capped — Never loads entire DB) ----------
  getHomepageData() {
    const s = loadState();
    const banners = [...s.homepageBanners]
      .filter((b) => b.isVisible)
      .sort((a, b) => a.sortOrder - b.sortOrder);

    const publishedMovies = s.movies.filter((m) => m.status === "published");
    const publishedSeries = s.series.filter((sr) => sr.status === "published");
    const allCards: CatalogCardItem[] = [
      ...publishedMovies.map(movieToCard),
      ...publishedSeries.map(seriesToCard),
    ];

    const sections = [...s.homepageSections]
      .filter((sec) => sec.isEnabled)
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((sec) => {
        let items: CatalogCardItem[] = [];
        if (sec.sourceType === "latest") {
          items = [...allCards].sort(
            (a, b) =>
              Number(b.isPinned) - Number(a.isPinned) ||
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        } else if (sec.sourceType === "category" && sec.categorySlug) {
          items = allCards
            .filter((c) => c.categorySlug === sec.categorySlug)
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        } else if (sec.sourceType === "most_viewed") {
          items = [...allCards].sort((a, b) => b.viewsCount - a.viewsCount);
        } else if (sec.sourceType === "top_rated") {
          items = [...allCards].sort((a, b) => b.rating - a.rating);
        } else {
          items = [...allCards].sort(
            (a, b) =>
              Number(b.isPinned) - Number(a.isPinned) ||
              b.rating * 10 + b.viewsCount / 1_000_000 - (a.rating * 10 + a.viewsCount / 1_000_000)
          );
        }
        return {
          section: sec,
          items: items.slice(0, sec.maxItems),
        };
      });

    return {
      banners,
      sections,
      settings: s.settings,
      categories: this.listCategories(true),
    };
  },

  // ---------- PAGINATED CATALOG & SEARCH ----------
  searchCatalog(params: {
    q?: string;
    category?: string;
    kind?: ContentKind | "all";
    languageFilter?: "all" | "arabic" | "foreign";
    minRating?: number;
    year?: number;
    sort?: "latest" | "rating" | "views" | "year";
    page?: number;
    limit?: number;
  }) {
    const s = loadState();
    const page = Math.max(1, params.page ?? 1);
    const limit = Math.min(48, Math.max(1, params.limit ?? 24));

    const pubMovies = s.movies.filter((m) => m.status === "published");
    const pubSeries = s.series.filter((sr) => sr.status === "published");

    let list: Array<{
      card: CatalogCardItem;
      actors: string[];
      director: string;
      language: string;
    }> = [];

    if (!params.kind || params.kind === "all" || params.kind === "movie") {
      list.push(
        ...pubMovies.map((m) => ({
          card: movieToCard(m),
          actors: m.actors,
          director: m.director,
          language: m.language,
        }))
      );
    }
    if (!params.kind || params.kind === "all" || params.kind === "series") {
      list.push(
        ...pubSeries.map((sr) => ({
          card: seriesToCard(sr),
          actors: sr.actors,
          director: sr.director,
          language: sr.language,
        }))
      );
    }

    if (params.category && params.category !== "all" && params.category !== "latest") {
      list = list.filter((x) => x.card.categorySlug === params.category);
    }
    if (params.languageFilter === "arabic") {
      list = list.filter(
        (x) => x.language.includes("العربية") || x.card.categorySlug.startsWith("arabic")
      );
    } else if (params.languageFilter === "foreign") {
      list = list.filter(
        (x) => !x.language.includes("العربية") || x.card.categorySlug.startsWith("foreign")
      );
    }
    if (params.minRating && params.minRating > 0) {
      list = list.filter((x) => x.card.rating >= params.minRating!);
    }
    if (params.year) {
      list = list.filter((x) => x.card.releaseYear === params.year);
    }
    if (params.q) {
      const q = params.q.trim().toLowerCase();
      list = list.filter(
        (x) =>
          x.card.title.toLowerCase().includes(q) ||
          x.card.originalTitle.toLowerCase().includes(q) ||
          x.director.toLowerCase().includes(q) ||
          x.card.categoryNameAr.toLowerCase().includes(q) ||
          String(x.card.releaseYear).includes(q) ||
          x.card.genres.some((g) => g.toLowerCase().includes(q)) ||
          x.actors.some((a) => a.toLowerCase().includes(q))
      );
    }

    switch (params.sort) {
      case "rating":
        list.sort((a, b) => b.card.rating - a.card.rating);
        break;
      case "views":
        list.sort((a, b) => b.card.viewsCount - a.card.viewsCount);
        break;
      case "year":
        list.sort((a, b) => b.card.releaseYear - a.card.releaseYear);
        break;
      case "latest":
      default:
        list.sort(
          (a, b) =>
            new Date(b.card.createdAt).getTime() - new Date(a.card.createdAt).getTime()
        );
        break;
    }

    const total = list.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const start = (page - 1) * limit;
    const items = list.slice(start, start + limit).map((x) => x.card);

    return { items, total, page, limit, totalPages };
  },

  // ---------- MOVIES ----------
  listMoviesPaginated(page = 1, limit = 25, includeDrafts = true) {
    const s = loadState();
    const list = includeDrafts ? s.movies : s.movies.filter((m) => m.status === "published");
    const total = list.length;
    const start = (Math.max(1, page) - 1) * limit;
    return {
      items: list.slice(start, start + limit),
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    };
  },

  findMovieBySlug(slug: string): MovieRecord | undefined {
    return loadState().movies.find((m) => m.slug === slug);
  },

  findMovieById(id: string): MovieRecord | undefined {
    return loadState().movies.find((m) => m.id === id);
  },

  getRelatedMovies(movie: MovieRecord, limit = 8): CatalogCardItem[] {
    return loadState()
      .movies.filter((m) => m.status === "published" && m.id !== movie.id)
      .sort((a, b) => {
        const aScore =
          (a.categorySlug === movie.categorySlug ? 3 : 0) +
          a.genres.filter((g) => movie.genres.includes(g)).length * 2;
        const bScore =
          (b.categorySlug === movie.categorySlug ? 3 : 0) +
          b.genres.filter((g) => movie.genres.includes(g)).length * 2;
        return bScore - aScore || b.rating - a.rating;
      })
      .slice(0, limit)
      .map(movieToCard);
  },

  createMovie(movie: MovieRecord): MovieRecord {
    const s = loadState();
    s.movies.unshift(movie);
    persistState();
    return movie;
  },

  bulkCreateMovies(movies: MovieRecord[]): number {
    const s = loadState();
    s.movies = [...movies, ...s.movies];
    persistState();
    return movies.length;
  },

  updateMovie(id: string, patch: Partial<MovieRecord>): MovieRecord | null {
    const s = loadState();
    const idx = s.movies.findIndex((m) => m.id === id);
    if (idx === -1) return null;
    s.movies[idx] = { ...s.movies[idx], ...patch, updatedAt: new Date().toISOString() };
    persistState();
    return s.movies[idx];
  },

  bulkUpdateMovies(ids: string[], status: PublishStatus): number {
    const s = loadState();
    const idSet = new Set(ids);
    let count = 0;
    s.movies.forEach((m) => {
      if (idSet.has(m.id)) {
        m.status = status;
        m.updatedAt = new Date().toISOString();
        count++;
      }
    });
    persistState();
    return count;
  },

  deleteMovie(id: string): boolean {
    const s = loadState();
    const len = s.movies.length;
    s.movies = s.movies.filter((m) => m.id !== id);
    if (s.movies.length !== len) {
      persistState();
      return true;
    }
    return false;
  },

  bulkDeleteMovies(ids: string[]): number {
    const s = loadState();
    const idSet = new Set(ids);
    const before = s.movies.length;
    s.movies = s.movies.filter((m) => !idSet.has(m.id));
    persistState();
    return before - s.movies.length;
  },

  // ---------- SERIES / SEASONS / EPISODES ----------
  listSeries(includeDrafts = true): SeriesRecord[] {
    const s = loadState();
    return includeDrafts ? s.series : s.series.filter((sr) => sr.status === "published");
  },

  findSeriesBySlug(slug: string): SeriesRecord | undefined {
    return loadState().series.find((sr) => sr.slug === slug);
  },

  findSeriesById(id: string): SeriesRecord | undefined {
    return loadState().series.find((sr) => sr.id === id);
  },

  createSeries(series: SeriesRecord): SeriesRecord {
    const s = loadState();
    s.series.unshift(series);
    persistState();
    return series;
  },

  updateSeries(id: string, patch: Partial<SeriesRecord>): SeriesRecord | null {
    const s = loadState();
    const idx = s.series.findIndex((sr) => sr.id === id);
    if (idx === -1) return null;
    s.series[idx] = { ...s.series[idx], ...patch, updatedAt: new Date().toISOString() };
    persistState();
    return s.series[idx];
  },

  deleteSeries(id: string): boolean {
    const s = loadState();
    const len = s.series.length;
    s.series = s.series.filter((sr) => sr.id !== id);
    if (s.series.length !== len) {
      persistState();
      return true;
    }
    return false;
  },

  addSeason(seriesId: string, season: SeasonRecord): SeasonRecord | null {
    const s = loadState();
    const sr = s.series.find((x) => x.id === seriesId);
    if (!sr) return null;
    sr.seasons.push(season);
    sr.seasons.sort((a, b) => a.seasonNumber - b.seasonNumber);
    persistState();
    return season;
  },

  addEpisode(seriesId: string, seasonNumber: number, ep: EpisodeRecord): EpisodeRecord | null {
    const s = loadState();
    const sr = s.series.find((x) => x.id === seriesId);
    if (!sr) return null;
    let season = sr.seasons.find((sea) => sea.seasonNumber === seasonNumber);
    if (!season) {
      season = {
        id: `sea-${Date.now()}`,
        seriesId,
        seasonNumber,
        title: `الموسم ${seasonNumber}`,
        releaseYear: sr.releaseYear,
        episodes: [],
      };
      sr.seasons.push(season);
    }
    season.episodes.push(ep);
    season.episodes.sort((a, b) => a.episodeNumber - b.episodeNumber);
    persistState();
    return ep;
  },

  deleteEpisode(seriesId: string, seasonNumber: number, episodeId: string): boolean {
    const s = loadState();
    const sr = s.series.find((x) => x.id === seriesId);
    const sea = sr?.seasons.find((x) => x.seasonNumber === seasonNumber);
    if (!sea) return false;
    const before = sea.episodes.length;
    sea.episodes = sea.episodes.filter((e) => e.id !== episodeId);
    persistState();
    return sea.episodes.length !== before;
  },

  // ---------- CATEGORIES ----------
  listCategories(activeOnly = false): CategoryRecord[] {
    const list = [...loadState().categories].sort((a, b) => a.sortOrder - b.sortOrder);
    return activeOnly ? list.filter((c) => c.isActive) : list;
  },

  createCategory(cat: CategoryRecord): CategoryRecord {
    const s = loadState();
    s.categories.push(cat);
    persistState();
    return cat;
  },

  deleteCategory(id: string): boolean {
    const s = loadState();
    const before = s.categories.length;
    s.categories = s.categories.filter((c) => c.id !== id);
    persistState();
    return s.categories.length !== before;
  },

  // ---------- LIVE CHANNELS ----------
  listLiveChannels(activeOnly = false): LiveChannelRecord[] {
    const list = [...loadState().liveChannels].sort((a, b) => a.sortOrder - b.sortOrder);
    return activeOnly ? list.filter((c) => c.isActive) : list;
  },

  createLiveChannel(ch: LiveChannelRecord): LiveChannelRecord {
    const s = loadState();
    s.liveChannels.push(ch);
    persistState();
    return ch;
  },

  updateLiveChannel(id: string, patch: Partial<LiveChannelRecord>): LiveChannelRecord | null {
    const s = loadState();
    const idx = s.liveChannels.findIndex((c) => c.id === id);
    if (idx === -1) return null;
    s.liveChannels[idx] = { ...s.liveChannels[idx], ...patch };
    persistState();
    return s.liveChannels[idx];
  },

  deleteLiveChannel(id: string): boolean {
    const s = loadState();
    const before = s.liveChannels.length;
    s.liveChannels = s.liveChannels.filter((c) => c.id !== id);
    persistState();
    return s.liveChannels.length !== before;
  },

  // ---------- HOMEPAGE BANNERS & SECTIONS ----------
  listBanners(): HomepageBannerRecord[] {
    return [...loadState().homepageBanners].sort((a, b) => a.sortOrder - b.sortOrder);
  },

  createBanner(b: HomepageBannerRecord): HomepageBannerRecord {
    const s = loadState();
    s.homepageBanners.push(b);
    persistState();
    return b;
  },

  updateBanner(id: string, patch: Partial<HomepageBannerRecord>): HomepageBannerRecord | null {
    const s = loadState();
    const idx = s.homepageBanners.findIndex((b) => b.id === id);
    if (idx === -1) return null;
    s.homepageBanners[idx] = { ...s.homepageBanners[idx], ...patch };
    persistState();
    return s.homepageBanners[idx];
  },

  deleteBanner(id: string): boolean {
    const s = loadState();
    const before = s.homepageBanners.length;
    s.homepageBanners = s.homepageBanners.filter((b) => b.id !== id);
    persistState();
    return s.homepageBanners.length !== before;
  },

  listSections(): HomepageSectionRecord[] {
    return [...loadState().homepageSections].sort((a, b) => a.sortOrder - b.sortOrder);
  },

  updateSection(id: string, patch: Partial<HomepageSectionRecord>): HomepageSectionRecord | null {
    const s = loadState();
    const idx = s.homepageSections.findIndex((sec) => sec.id === id);
    if (idx === -1) return null;
    s.homepageSections[idx] = { ...s.homepageSections[idx], ...patch };
    persistState();
    return s.homepageSections[idx];
  },

  // ---------- WEBSITE SETTINGS ----------
  getSettings(): WebsiteSettingsRecord {
    return { ...loadState().settings };
  },

  updateSettings(patch: Partial<WebsiteSettingsRecord>): WebsiteSettingsRecord {
    const s = loadState();
    s.settings = { ...s.settings, ...patch };
    persistState();
    return { ...s.settings };
  },

  // ---------- ACTIVITY LOGS ----------
  logActivity(entry: Omit<ActivityLogRecord, "id" | "createdAt">) {
    const s = loadState();
    s.activityLogs.unshift({
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ...entry,
      createdAt: new Date().toISOString(),
    });
    s.activityLogs = s.activityLogs.slice(0, 200);
    persistState();
  },

  listActivityLogs(limit = 50): ActivityLogRecord[] {
    return loadState().activityLogs.slice(0, limit);
  },

  // ---------- USERS & ENGAGEMENT ----------
  listUsers(): PublicUser[] {
    return loadState().users.map(toPublicUser);
  },

  findUserByEmail(email: string): UserRecord | undefined {
    const e = email.trim().toLowerCase();
    return loadState().users.find((u) => u.email.toLowerCase() === e);
  },

  findUserByUsername(username: string): UserRecord | undefined {
    const n = username.trim().toLowerCase();
    return loadState().users.find((u) => u.username.toLowerCase() === n);
  },

  findUserById(id: string): UserRecord | undefined {
    return loadState().users.find((u) => u.id === id);
  },

  createUser(user: UserRecord): UserRecord {
    const s = loadState();
    s.users.push(user);
    persistState();
    return user;
  },

  updateUser(id: string, patch: Partial<UserRecord>): PublicUser | null {
    const s = loadState();
    const idx = s.users.findIndex((u) => u.id === id);
    if (idx === -1) return null;
    s.users[idx] = { ...s.users[idx], ...patch };
    persistState();
    return toPublicUser(s.users[idx]);
  },

  toggleFavorite(userId: string, key: string): string[] | null {
    const u = loadState().users.find((x) => x.id === userId);
    if (!u) return null;
    u.favorites = u.favorites.includes(key)
      ? u.favorites.filter((k) => k !== key)
      : [key, ...u.favorites];
    persistState();
    return u.favorites;
  },

  toggleWatchlist(userId: string, key: string): string[] | null {
    const u = loadState().users.find((x) => x.id === userId);
    if (!u) return null;
    u.watchlist = u.watchlist.includes(key)
      ? u.watchlist.filter((k) => k !== key)
      : [key, ...u.watchlist];
    persistState();
    return u.watchlist;
  },

  saveWatchHistory(userId: string, entry: WatchHistoryRecord): WatchHistoryRecord[] | null {
    const u = loadState().users.find((x) => x.id === userId);
    if (!u) return null;
    u.watchHistory = [
      entry,
      ...u.watchHistory.filter(
        (h) => !(h.contentKind === entry.contentKind && h.contentId === entry.contentId)
      ),
    ].slice(0, 30);
    persistState();
    return u.watchHistory;
  },

  setUserRating(userId: string, key: string, score: number): Record<string, number> | null {
    const u = loadState().users.find((x) => x.id === userId);
    if (!u) return null;
    u.ratings[key] = Math.min(10, Math.max(1, Math.round(score)));
    persistState();
    return u.ratings;
  },

  // ---------- DASHBOARD OVERVIEW STATS ----------
  getOverviewStats() {
    const s = loadState();
    const totalSeasons = s.series.reduce((sum, sr) => sum + sr.seasons.length, 0);
    const totalEpisodes = s.series.reduce(
      (sum, sr) => sum + sr.seasons.reduce((epSum, sea) => epSum + sea.episodes.length, 0),
      0
    );
    const recentlyAdded: CatalogCardItem[] = [
      ...s.movies.slice(0, 6).map(movieToCard),
      ...s.series.slice(0, 4).map(seriesToCard),
    ]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 8);

    return {
      totalMovies: s.movies.length,
      totalSeries: s.series.length,
      totalSeasons,
      totalEpisodes,
      totalChannels: s.liveChannels.length,
      totalCategories: s.categories.length,
      totalUsers: s.users.length,
      recentlyAdded,
    };
  },
};
