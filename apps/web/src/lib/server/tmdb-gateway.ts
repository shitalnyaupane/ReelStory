import "server-only";
import {
  TmdbMovieSchema,
  TmdbSearchRequestSchema,
  TmdbSearchResponseSchema,
  type TmdbMovie,
  type TmdbSearchRequest,
  type TmdbSearchResponse,
} from "@reelstory/validation";
import { z } from "zod";

const TMDB_API_BASE = "https://api.themoviedb.org/3";
const SEARCH_REVALIDATE_SECONDS = 300;
const DETAILS_REVALIDATE_SECONDS = 86400;
const UPSTREAM_TIMEOUT_MS = 8000;

const RawSearchMovieSchema = z.object({
  id: z.number().int().positive(),
  title: z.string(),
  original_title: z.string().optional(),
  release_date: z.string().nullable().optional(),
  overview: z.string().optional(),
  poster_path: z.string().nullable().optional(),
  backdrop_path: z.string().nullable().optional(),
});

const RawSearchResponseSchema = z.object({
  page: z.number().int().positive(),
  total_pages: z.number().int().nonnegative(),
  total_results: z.number().int().nonnegative(),
  results: z.array(RawSearchMovieSchema),
});

const RawMovieDetailsSchema = z.object({
  id: z.number().int().positive(),
  title: z.string(),
  original_title: z.string().optional(),
  release_date: z.string().nullable().optional(),
  overview: z.string().optional(),
  poster_path: z.string().nullable().optional(),
  backdrop_path: z.string().nullable().optional(),
  runtime: z.number().int().positive().nullable().optional(),
  genres: z.array(z.object({ name: z.string() })).optional(),
  credits: z
    .object({
      crew: z.array(z.object({ job: z.string(), name: z.string() })).optional(),
    })
    .optional(),
});

export class TmdbGatewayFailure extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly retryAfterSeconds?: number,
  ) {
    super(message);
    this.name = "TmdbGatewayFailure";
  }
}

const inFlight = new Map<string, Promise<unknown>>();

function getAccessToken(): string {
  const token = process.env.TMDB_ACCESS_TOKEN?.trim();
  if (!token) {
    throw new TmdbGatewayFailure(
      503,
      "tmdb_not_configured",
      "Movie search is temporarily unavailable because the server is not configured.",
    );
  }
  return token;
}

function yearFromDate(releaseDate?: string | null): number | null {
  const year = releaseDate?.slice(0, 4);
  if (!year || !/^\d{4}$/.test(year)) return null;
  const parsed = Number(year);
  return parsed >= 1880 && parsed <= 2100 ? parsed : null;
}

function normalizeSearchMovie(movie: z.infer<typeof RawSearchMovieSchema>) {
  return TmdbMovieSchema.parse({
    tmdbId: movie.id,
    title: movie.title,
    originalTitle: movie.original_title || movie.title,
    releaseDate: movie.release_date || null,
    releaseYear: yearFromDate(movie.release_date),
    overview: movie.overview || "",
    posterPath: movie.poster_path || null,
    backdropPath: movie.backdrop_path || null,
    genres: [],
  });
}

function normalizeDetails(
  movie: z.infer<typeof RawMovieDetailsSchema>,
): TmdbMovie {
  const directorNames = [
    ...new Set(
      (movie.credits?.crew ?? [])
        .filter((member) => member.job === "Director")
        .map((member) => member.name.trim())
        .filter(Boolean),
    ),
  ];

  return TmdbMovieSchema.parse({
    tmdbId: movie.id,
    title: movie.title,
    originalTitle: movie.original_title || movie.title,
    releaseDate: movie.release_date || null,
    releaseYear: yearFromDate(movie.release_date),
    overview: movie.overview || "",
    posterPath: movie.poster_path || null,
    backdropPath: movie.backdrop_path || null,
    director: directorNames.length > 0 ? directorNames.join(", ") : null,
    runtimeMinutes: movie.runtime ?? null,
    genres: (movie.genres ?? []).map((genre) => genre.name),
  });
}

async function fetchTmdbJson<T>(
  url: string,
  schema: { parse(value: unknown): T },
  revalidateSeconds: number,
): Promise<T> {
  const existing = inFlight.get(url);
  if (existing) return existing as Promise<T>;

  const request = (async () => {
    const token = getAccessToken();
    let response: Response;

    try {
      response = await fetch(url, {
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        next: { revalidate: revalidateSeconds },
        signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      });
    } catch (error) {
      if (error instanceof Error && error.name === "TimeoutError") {
        throw new TmdbGatewayFailure(
          504,
          "tmdb_timeout",
          "Movie service took too long to respond.",
        );
      }
      throw new TmdbGatewayFailure(
        502,
        "tmdb_unavailable",
        "Movie service could not be reached.",
      );
    }

    if (response.status === 404) {
      throw new TmdbGatewayFailure(
        404,
        "movie_not_found",
        "Movie was not found.",
      );
    }

    if (response.status === 429) {
      const retryAfter = Number(response.headers.get("retry-after"));
      throw new TmdbGatewayFailure(
        429,
        "tmdb_rate_limited",
        "Movie service is busy. Try again shortly.",
        Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : undefined,
      );
    }

    if (response.status === 401 || response.status === 403) {
      throw new TmdbGatewayFailure(
        503,
        "tmdb_credentials_rejected",
        "Movie service credentials are not accepted.",
      );
    }

    if (!response.ok) {
      throw new TmdbGatewayFailure(
        502,
        "tmdb_upstream_failure",
        "Movie service returned an error.",
      );
    }

    let upstreamData: unknown;
    try {
      upstreamData = await response.json();
      return schema.parse(upstreamData);
    } catch {
      throw new TmdbGatewayFailure(
        502,
        "tmdb_invalid_response",
        "Movie service returned invalid data.",
      );
    }
  })();

  inFlight.set(url, request);
  try {
    return await request;
  } finally {
    if (inFlight.get(url) === request) inFlight.delete(url);
  }
}

export async function searchTmdbMovies(
  input: TmdbSearchRequest,
): Promise<TmdbSearchResponse> {
  const params = TmdbSearchRequestSchema.parse(input);
  const query = new URLSearchParams({
    query: params.query,
    page: String(params.page),
  });
  if (params.year !== undefined) query.set("year", String(params.year));

  const url = `${TMDB_API_BASE}/search/movie?${query.toString()}`;
  const raw = await fetchTmdbJson(
    url,
    RawSearchResponseSchema,
    SEARCH_REVALIDATE_SECONDS,
  );

  return TmdbSearchResponseSchema.parse({
    page: raw.page,
    totalPages: raw.total_pages,
    totalResults: raw.total_results,
    results: raw.results.map(normalizeSearchMovie),
  });
}

export async function getTmdbMovieDetails(tmdbId: number): Promise<TmdbMovie> {
  if (!Number.isSafeInteger(tmdbId) || tmdbId <= 0) {
    throw new TmdbGatewayFailure(400, "invalid_tmdb_id", "Invalid movie ID.");
  }

  const query = new URLSearchParams({ append_to_response: "credits" });
  const url = `${TMDB_API_BASE}/movie/${tmdbId}?${query.toString()}`;
  const raw = await fetchTmdbJson(
    url,
    RawMovieDetailsSchema,
    DETAILS_REVALIDATE_SECONDS,
  );

  return normalizeDetails(raw);
}
