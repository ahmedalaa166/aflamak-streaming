import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/database/repository";
import { MovieDetailClient } from "@/components/catalog/MovieDetailClient";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ watch?: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const movie = db.findMovieBySlug(slug);
  if (!movie) return { title: "غير موجود" };
  return {
    title: `${movie.title} (${movie.releaseYear})`,
    description: movie.description,
    openGraph: { title: movie.title, description: movie.description, images: [movie.backdropUrl] },
  };
}

export default async function MoviePage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { watch } = await searchParams;
  const movie = db.findMovieBySlug(slug);
  if (!movie || movie.status !== "published") notFound();

  const related = db.getRelatedMovies(movie, 8);
  return <MovieDetailClient movie={movie} related={related} autoWatch={watch === "1"} />;
}
