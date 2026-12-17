import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("بريد إلكتروني غير صالح"),
  password: z.string().min(1, "كلمة المرور مطلوبة"),
});

export const registerSchema = z.object({
  fullName: z.string().min(2, "الاسم الكامل مطلوب").max(80),
  username: z
    .string()
    .min(3, "اسم المستخدم 3 أحرف على الأقل")
    .max(30)
    .regex(/^[a-zA-Z0-9_.-]+$/, "أحرف إنجليزية وأرقام فقط"),
  email: z.string().email("بريد إلكتروني غير صالح"),
  password: z.string().min(8, "كلمة المرور 8 أحرف على الأقل").max(100),
});

export const movieSchema = z.object({
  title: z.string().min(1, "عنوان الفيلم مطلوب").max(200),
  originalTitle: z.string().min(1, "العنوان الأصلي مطلوب").max(200),
  description: z.string().min(10, "الوصف يجب أن يكون 10 أحرف على الأقل").max(3000),
  posterUrl: z.string().min(1, "رابط البوستر مطلوب"),
  backdropUrl: z.string().min(1, "رابط الخلفية مطلوب"),
  trailerUrl: z.string().optional().default(""),
  releaseYear: z.coerce.number().int().min(1900).max(2100),
  durationMinutes: z.coerce.number().int().min(1).max(600).default(120),
  country: z.string().default("مصر"),
  language: z.string().default("العربية"),
  rating: z.coerce.number().min(0).max(10).default(8.0),
  director: z.string().default("غير محدد"),
  actors: z.array(z.string()).default([]),
  genres: z.array(z.string()).min(1, "اختر تصنيفاً واحداً على الأقل"),
  categorySlug: z.string().min(1),
  streamUrl: z.string().optional().default(""),
  streamType: z.enum(["mp4", "hls"]).default("mp4"),
  status: z.enum(["draft", "published"]).default("published"),
  isFeatured: z.boolean().default(false),
  isPinned: z.boolean().default(false),
});

export const seriesSchema = z.object({
  title: z.string().min(1).max(200),
  originalTitle: z.string().min(1).max(200),
  description: z.string().min(10).max(3000),
  posterUrl: z.string().min(1),
  backdropUrl: z.string().min(1),
  trailerUrl: z.string().optional().default(""),
  releaseYear: z.coerce.number().int().min(1900).max(2100),
  country: z.string().default("مصر"),
  language: z.string().default("العربية"),
  rating: z.coerce.number().min(0).max(10).default(8.0),
  director: z.string().default("غير محدد"),
  actors: z.array(z.string()).default([]),
  genres: z.array(z.string()).min(1),
  categorySlug: z.string().min(1),
  status: z.enum(["draft", "published"]).default("published"),
  isFeatured: z.boolean().default(false),
  isPinned: z.boolean().default(false),
});

export const seasonSchema = z.object({
  seriesId: z.string().min(1),
  seasonNumber: z.coerce.number().int().min(1),
  title: z.string().min(1).max(120),
  description: z.string().max(1000).optional().default(""),
  releaseYear: z.coerce.number().int().min(1900).max(2100).default(2026),
});

export const episodeSchema = z.object({
  seriesId: z.string().min(1),
  seasonNumber: z.coerce.number().int().min(1),
  episodeNumber: z.coerce.number().int().min(1),
  title: z.string().min(1).max(180),
  description: z.string().min(3).max(2000),
  thumbnailUrl: z.string().min(1),
  durationMinutes: z.coerce.number().int().min(1).max(300).default(45),
  streamUrl: z.string().min(1),
  streamType: z.enum(["mp4", "hls"]).default("mp4"),
});

export const liveChannelSchema = z.object({
  name: z.string().min(1).max(120),
  logoUrl: z.string().min(1),
  category: z.string().min(1).max(80),
  streamUrl: z.string().min(1),
  streamType: z.enum(["hls", "mp4"]).default("mp4"),
  isLive: z.boolean().default(true),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(1),
});

export const bannerSchema = z.object({
  contentKind: z.enum(["movie", "series"]),
  contentSlug: z.string().min(1),
  title: z.string().min(1).max(200),
  description: z.string().min(5).max(1000),
  backdropUrl: z.string().min(1),
  releaseYear: z.coerce.number().int().default(2026),
  rating: z.coerce.number().min(0).max(10).default(8.5),
  genre: z.string().default("أكشن"),
  sortOrder: z.coerce.number().int().default(1),
  isVisible: z.boolean().default(true),
});

export const csvMovieRowSchema = z.object({
  title: z.string().min(1),
  originalTitle: z.string().min(1),
  description: z.string().min(5),
  releaseYear: z.coerce.number().int().min(1900).max(2100),
  durationMinutes: z.coerce.number().int().min(1).max(600).default(115),
  rating: z.coerce.number().min(0).max(10).default(7.8),
  categorySlug: z.string().min(1).default("arabic-movies"),
  genres: z.string().default("دراما"),
  director: z.string().default("غير محدد"),
  country: z.string().default("مصر"),
  language: z.string().default("العربية"),
  posterUrl: z.string().min(1),
  backdropUrl: z.string().min(1),
  streamUrl: z.string().optional().default(""),
  status: z.enum(["draft", "published"]).default("published"),
});
