-- =====================================================================
-- أفلامك (AFLAMAK) — Supabase PostgreSQL Production Schema & RLS Policies
-- Migration: 001_initial_schema.sql
-- =====================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. roles
CREATE TABLE IF NOT EXISTS public.roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL CHECK (name IN ('user', 'moderator', 'admin', 'super_admin')),
  description TEXT,
  permissions JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO public.roles (name, description, permissions) VALUES
  ('super_admin', 'Full platform control', '["*"]'::jsonb),
  ('admin', 'Content, Live TV, Homepage & Users manager', '["content:*","live:*","homepage:*","users:read"]'::jsonb),
  ('moderator', 'Review content & reports', '["content:read","reports:*"]'::jsonb),
  ('user', 'Standard streaming viewer', '["watchlist:*","favorites:*","ratings:*"]'::jsonb)
ON CONFLICT (name) DO NOTHING;

-- 2. users (application mirror / standalone auth table compatible with Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role_id UUID NOT NULL REFERENCES public.roles(id) ON DELETE RESTRICT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON public.users(role_id);

-- 3. profiles
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  avatar_url TEXT,
  bio TEXT,
  preferred_language TEXT NOT NULL DEFAULT 'ar',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. categories
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name_ar TEXT NOT NULL,
  name_en TEXT NOT NULL,
  description TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_categories_slug ON public.categories(slug);

-- 5. genres
CREATE TABLE IF NOT EXISTS public.genres (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name_ar TEXT NOT NULL,
  name_en TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. actors
CREATE TABLE IF NOT EXISTS public.actors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  name_ar TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_actors_name ON public.actors(name);

-- 7. movies
CREATE TABLE IF NOT EXISTS public.movies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  original_title TEXT NOT NULL,
  description TEXT NOT NULL,
  poster_url TEXT NOT NULL,
  backdrop_url TEXT NOT NULL,
  trailer_url TEXT,
  release_year INT NOT NULL CHECK (release_year BETWEEN 1900 AND 2100),
  duration_minutes INT NOT NULL DEFAULT 120 CHECK (duration_minutes > 0),
  country TEXT NOT NULL DEFAULT 'مصر',
  language TEXT NOT NULL DEFAULT 'العربية',
  rating NUMERIC(3,1) NOT NULL DEFAULT 0 CHECK (rating BETWEEN 0 AND 10),
  rating_count INT NOT NULL DEFAULT 0,
  director TEXT NOT NULL DEFAULT 'غير محدد',
  category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published')),
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  views_count BIGINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_movies_slug ON public.movies(slug);
CREATE INDEX IF NOT EXISTS idx_movies_category_status ON public.movies(category_id, status);
CREATE INDEX IF NOT EXISTS idx_movies_release_year ON public.movies(release_year DESC);
CREATE INDEX IF NOT EXISTS idx_movies_rating ON public.movies(rating DESC);
CREATE INDEX IF NOT EXISTS idx_movies_views ON public.movies(views_count DESC);
CREATE INDEX IF NOT EXISTS idx_movies_created_at ON public.movies(created_at DESC);

-- 8. series
CREATE TABLE IF NOT EXISTS public.series (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  original_title TEXT NOT NULL,
  description TEXT NOT NULL,
  poster_url TEXT NOT NULL,
  backdrop_url TEXT NOT NULL,
  trailer_url TEXT,
  release_year INT NOT NULL CHECK (release_year BETWEEN 1900 AND 2100),
  country TEXT NOT NULL DEFAULT 'مصر',
  language TEXT NOT NULL DEFAULT 'العربية',
  rating NUMERIC(3,1) NOT NULL DEFAULT 0 CHECK (rating BETWEEN 0 AND 10),
  rating_count INT NOT NULL DEFAULT 0,
  director TEXT NOT NULL DEFAULT 'غير محدد',
  category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published')),
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  views_count BIGINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_series_slug ON public.series(slug);
CREATE INDEX IF NOT EXISTS idx_series_category_status ON public.series(category_id, status);
CREATE INDEX IF NOT EXISTS idx_series_created_at ON public.series(created_at DESC);

-- 9. seasons
CREATE TABLE IF NOT EXISTS public.seasons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  series_id UUID NOT NULL REFERENCES public.series(id) ON DELETE CASCADE,
  season_number INT NOT NULL CHECK (season_number > 0),
  title TEXT NOT NULL,
  description TEXT,
  release_year INT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(series_id, season_number)
);
CREATE INDEX IF NOT EXISTS idx_seasons_series ON public.seasons(series_id);

-- 10. episodes
CREATE TABLE IF NOT EXISTS public.episodes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  season_id UUID NOT NULL REFERENCES public.seasons(id) ON DELETE CASCADE,
  episode_number INT NOT NULL CHECK (episode_number > 0),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  thumbnail_url TEXT NOT NULL,
  duration_minutes INT NOT NULL DEFAULT 45 CHECK (duration_minutes > 0),
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(season_id, episode_number)
);
CREATE INDEX IF NOT EXISTS idx_episodes_season ON public.episodes(season_id, episode_number);

-- 11. movie_genres
CREATE TABLE IF NOT EXISTS public.movie_genres (
  movie_id UUID NOT NULL REFERENCES public.movies(id) ON DELETE CASCADE,
  genre_id UUID NOT NULL REFERENCES public.genres(id) ON DELETE CASCADE,
  PRIMARY KEY (movie_id, genre_id)
);

-- 12. series_genres
CREATE TABLE IF NOT EXISTS public.series_genres (
  series_id UUID NOT NULL REFERENCES public.series(id) ON DELETE CASCADE,
  genre_id UUID NOT NULL REFERENCES public.genres(id) ON DELETE CASCADE,
  PRIMARY KEY (series_id, genre_id)
);

-- 13. movie_actors
CREATE TABLE IF NOT EXISTS public.movie_actors (
  movie_id UUID NOT NULL REFERENCES public.movies(id) ON DELETE CASCADE,
  actor_id UUID NOT NULL REFERENCES public.actors(id) ON DELETE CASCADE,
  character_name TEXT,
  PRIMARY KEY (movie_id, actor_id)
);

-- 14. series_actors
CREATE TABLE IF NOT EXISTS public.series_actors (
  series_id UUID NOT NULL REFERENCES public.series(id) ON DELETE CASCADE,
  actor_id UUID NOT NULL REFERENCES public.actors(id) ON DELETE CASCADE,
  character_name TEXT,
  PRIMARY KEY (series_id, actor_id)
);

-- 15. streaming_sources
CREATE TABLE IF NOT EXISTS public.streaming_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  movie_id UUID REFERENCES public.movies(id) ON DELETE CASCADE,
  episode_id UUID REFERENCES public.episodes(id) ON DELETE CASCADE,
  label TEXT NOT NULL DEFAULT '1080p FHD',
  stream_url TEXT NOT NULL,
  stream_type TEXT NOT NULL DEFAULT 'mp4' CHECK (stream_type IN ('mp4', 'hls', 'dash')),
  subtitle_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK ((movie_id IS NOT NULL) <> (episode_id IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS idx_sources_movie ON public.streaming_sources(movie_id);
CREATE INDEX IF NOT EXISTS idx_sources_episode ON public.streaming_sources(episode_id);

-- 16. live_channels
CREATE TABLE IF NOT EXISTS public.live_channels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  logo_url TEXT NOT NULL,
  category TEXT NOT NULL,
  stream_url TEXT NOT NULL,
  stream_type TEXT NOT NULL DEFAULT 'hls' CHECK (stream_type IN ('hls', 'mp4')),
  is_live BOOLEAN NOT NULL DEFAULT true,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 17. homepage_sections
CREATE TABLE IF NOT EXISTS public.homepage_sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_key TEXT UNIQUE NOT NULL,
  title_ar TEXT NOT NULL,
  source_type TEXT NOT NULL,
  category_slug TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  is_enabled BOOLEAN NOT NULL DEFAULT true,
  max_items INT NOT NULL DEFAULT 12
);

-- 18. homepage_banners
CREATE TABLE IF NOT EXISTS public.homepage_banners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  movie_id UUID REFERENCES public.movies(id) ON DELETE SET NULL,
  series_id UUID REFERENCES public.series(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  backdrop_url TEXT NOT NULL,
  cta_link TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 19. website_settings
CREATE TABLE IF NOT EXISTS public.website_settings (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  site_name TEXT NOT NULL DEFAULT 'أفلامك',
  logo_url TEXT NOT NULL DEFAULT '/images/aflamak-logo.jpg',
  favicon_url TEXT NOT NULL DEFAULT '/images/aflamak-logo.jpg',
  footer_text TEXT NOT NULL DEFAULT '© أفلامك — جميع الحقوق محفوظة.',
  contact_email TEXT NOT NULL DEFAULT 'support@aflamak.com',
  social_facebook TEXT,
  social_telegram TEXT,
  social_whatsapp TEXT,
  seo_title TEXT NOT NULL DEFAULT 'أفلامك | منصة البث السينمائي',
  seo_description TEXT NOT NULL DEFAULT 'شاهد أحدث الأفلام والمسلسلات العربية والأجنبية والأنمي والبث المباشر على منصة أفلامك.',
  allow_registration BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 20. admin_activity_logs
CREATE TABLE IF NOT EXISTS public.admin_activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  admin_name TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  details TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_activity_logs_created ON public.admin_activity_logs(created_at DESC);

-- User Engagement Tables
CREATE TABLE IF NOT EXISTS public.user_favorites (
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  content_type TEXT NOT NULL CHECK (content_type IN ('movie', 'series')),
  content_id UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, content_type, content_id)
);

CREATE TABLE IF NOT EXISTS public.user_watchlists (
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  content_type TEXT NOT NULL CHECK (content_type IN ('movie', 'series')),
  content_id UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, content_type, content_id)
);

CREATE TABLE IF NOT EXISTS public.user_watch_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  content_type TEXT NOT NULL CHECK (content_type IN ('movie', 'series')),
  content_id UUID NOT NULL,
  episode_id UUID REFERENCES public.episodes(id) ON DELETE SET NULL,
  progress_seconds INT NOT NULL DEFAULT 0,
  duration_seconds INT NOT NULL DEFAULT 0,
  last_watched_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_watch_history_user ON public.user_watch_history(user_id, last_watched_at DESC);

-- =====================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =====================================================================
ALTER TABLE public.movies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.series ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seasons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.episodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.live_channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.homepage_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.homepage_banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_activity_logs ENABLE ROW LEVEL SECURITY;

-- Public read policies for published content only
CREATE POLICY "Public read published movies" ON public.movies FOR SELECT USING (status = 'published');
CREATE POLICY "Public read published series" ON public.series FOR SELECT USING (status = 'published');
CREATE POLICY "Public read seasons" ON public.seasons FOR SELECT USING (true);
CREATE POLICY "Public read episodes" ON public.episodes FOR SELECT USING (true);
CREATE POLICY "Public read active categories" ON public.categories FOR SELECT USING (is_active = true);
CREATE POLICY "Public read active channels" ON public.live_channels FOR SELECT USING (is_active = true);
CREATE POLICY "Public read enabled sections" ON public.homepage_sections FOR SELECT USING (is_enabled = true);
CREATE POLICY "Public read visible banners" ON public.homepage_banners FOR SELECT USING (is_visible = true);
CREATE POLICY "Public read website settings" ON public.website_settings FOR SELECT USING (true);

-- Admin activity logs are strictly denied to public/anon roles (Service Role only)
CREATE POLICY "Deny public access to activity logs" ON public.admin_activity_logs FOR SELECT USING (false);
