# أفلامك (AFLAMAK) — Advanced Streaming Platform

A complete, scalable, Arabic-first (RTL) streaming platform built from scratch with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **React**, and **Supabase PostgreSQL / Auth / Storage**.

> **Official Brand Name**: `أفلامك` / `AFLAMAK`  
> **Official Color System**: Primary BG `#080F1B` • Secondary BG `#101B2B` • Primary Red `#E50920` • White `#FFFFFF` • Secondary Text `#A0A8B5`

## Core Architecture

- **Dynamic Homepage (`/`)**: Admin-controlled Hero Banner (`homepage_banners`) + Continue Watching + 10 dynamic, reorderable horizontal carousels (`أحدث الإضافات`, `أفلام عربي`, `أفلام أجنبي`, `مسلسلات عربي`, `مسلسلات أجنبي`, `أفلام كرتون`, `مسرحيات`, `الأكثر مشاهدة`, `الأعلى تقييمًا`, `اختيارات أفلامك`) with pagination & capped queries so the homepage never loads the full database.
- **Categories (`/category/[slug]`)**: Full server-side pagination across all 8 categories.
- **Individual Movie Pages (`/movie/[slug]`)**: Dynamic metadata, Open Graph, trailer, authorized multi-quality streams, user rating, favorites, watchlist, cast, director, and related movies.
- **Series → Seasons → Episodes (`/series/[slug]` & `/series/[slug]/season/[seasonNumber]/episode/[episodeNumber]`)**: Full hierarchical navigation with Next/Previous Episode, Season selector, and Episode grid.
- **Pro Responsive Video Player**: Play/Pause, Volume/Mute, Fullscreen, Playback Speed (`0.5x–2x`), Progress Bar/Seek, Subtitles, Quality selector (MP4/HLS), Keyboard shortcuts (`Space/K`, `F`, `M`, `←/→`), Mobile controls, and Next Episode button.
- **Live TV (`/live`)**: Authorized live channels with logos, categories, live status badge, integrated player, and instant channel switching.
- **Advanced Search (`/search`)**: Search by title, actor, director, category, or release year with Arabic/Foreign, Movie/Series, Rating, and Year filters, instant suggestions, and pagination.
- **Independent RBAC Admin Dashboard (`/admin`)**:
  - Protected via server-side session checks (`src/app/admin/page.tsx`) + edge middleware (`src/proxy.ts`) + per-endpoint RBAC checks (`super_admin`, `admin`, `moderator`).
  - Overview stats, Movie CRUD (Draft/Publish + Poster upload), Series/Seasons/Episodes management, Bulk CSV Import + Bulk Publish/Delete, Homepage Banner & Section ordering/visibility, Live TV CRUD, Website Settings & SEO, Users RBAC, and `admin_activity_logs`.
- **Supabase PostgreSQL Schema & RLS**: Full 20-table migration with primary keys, foreign keys, indexes, constraints, and Row Level Security policies in [001_initial_schema.sql](supabase/migrations/001_initial_schema.sql).
- **SEO**: Dynamic metadata, Open Graph, `/sitemap.xml`, and `/robots.txt`.

## Setup & Local Development

```bash
cd aflamak-streaming
npm install
npm run dev
```

### Demo Credentials (Local Persistent Mode)
When Supabase credentials are not set in `.env.local`, the platform runs on a persistent local store (`.data/aflamak-streaming-db.json`):
- **Admin (`/admin`)**: `admin@aflamak.com` / `Admin@12345`
- **User (`/profile`)**: `user@aflamak.com` / `User@12345`

## Production Deployment (Supabase + Vercel)

1. Create a Supabase project and run `supabase/migrations/001_initial_schema.sql` in the Supabase SQL Editor.
2. Create a public Storage bucket named `aflamak-media` in Supabase Storage.
3. Copy `.env.example` to `.env.local` (or add to Vercel Project Environment Variables):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `SUPABASE_STORAGE_BUCKET="aflamak-media"`
   - `JWT_SECRET` (64+ random chars)
   - `NEXT_PUBLIC_SITE_URL` (your production HTTPS domain)
4. Deploy to Vercel:
   ```bash
   npx vercel --prod
   ```
