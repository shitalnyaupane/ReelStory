import type { Movie } from "@reelstory/validation";

export type PosterImageUse = "thumbnail" | "preview" | "export";
export type BackdropImageUse = "thumbnail" | "preview" | "export";

const posterSizes: Record<PosterImageUse, string> = {
  thumbnail: "w342",
  preview: "w780",
  export: "original",
};

const backdropSizes: Record<BackdropImageUse, string> = {
  thumbnail: "w780",
  preview: "w1280",
  export: "original",
};

function isValidImagePath(path: string | null | undefined): path is string {
  return Boolean(
    path &&
    path.startsWith("/") &&
    !path.startsWith("//") &&
    !path.includes("\\") &&
    !path.includes("?") &&
    !path.includes("#") &&
    !path.split("/").includes(".."),
  );
}

function imageUrl(
  path: string | null | undefined,
  size: string,
): string | undefined {
  if (!isValidImagePath(path)) return undefined;
  return `https://image.tmdb.org/t/p/${size}${path}`;
}

export function tmdbPosterImageUrl(
  path: string | null | undefined,
  use: PosterImageUse,
): string | undefined {
  return imageUrl(path, posterSizes[use]);
}

export function tmdbBackdropImageUrl(
  path: string | null | undefined,
  use: BackdropImageUse,
): string | undefined {
  return imageUrl(path, backdropSizes[use]);
}

export function moviePosterUrl(
  movie: Pick<Movie, "posterPath" | "posterUrl">,
  use: PosterImageUse,
): string | undefined {
  return tmdbPosterImageUrl(movie.posterPath, use) ?? movie.posterUrl;
}

export function movieBackdropUrl(
  movie: Pick<Movie, "backdropPath" | "backdropUrl">,
  use: BackdropImageUse,
): string | undefined {
  return tmdbBackdropImageUrl(movie.backdropPath, use) ?? movie.backdropUrl;
}
