import type { Movie } from '@reelstory/validation';

export interface TmdbMovieSearchResult {
  id: number;
  title: string;
  release_date?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  overview?: string;
}

export interface TmdbMovieDetails {
  id: number;
  title: string;
  release_date: string;
  runtime?: number;
  poster_path?: string | null;
  backdrop_path?: string | null;
  overview?: string;
  genres?: { id: number; name: string }[];
  credits?: {
    crew?: { job: string; name: string }[];
  };
}

export class TmdbClient {
  private apiKey?: string;
  private cache = new Map<string, any>();
  private readonly baseUrl = 'https://api.themoviedb.org/3';
  private readonly imageBaseUrl = 'https://image.tmdb.org/t/p/w780';

  constructor(apiKey?: string) {
    this.apiKey = apiKey;
  }

  setApiKey(key: string) {
    this.apiKey = key;
  }

  hasApiKey(): boolean {
    return Boolean(this.apiKey && this.apiKey.trim().length > 0);
  }

  async searchMovie(title: string, year?: number): Promise<TmdbMovieSearchResult | null> {
    if (!this.hasApiKey()) return null;

    const cacheKey = `search:${title.toLowerCase()}:${year || ''}`;
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    try {
      const url = new URL(`${this.baseUrl}/search/movie`);
      url.searchParams.set('api_key', this.apiKey!);
      url.searchParams.set('query', title);
      if (year) {
        url.searchParams.set('year', year.toString());
      }

      const res = await fetch(url.toString());
      if (!res.ok) return null;

      const data = await res.json();
      const first = data.results && data.results[0] ? data.results[0] : null;
      this.cache.set(cacheKey, first);
      return first;
    } catch {
      return null;
    }
  }

  async getMovieDetails(tmdbId: number): Promise<TmdbMovieDetails | null> {
    if (!this.hasApiKey()) return null;

    const cacheKey = `details:${tmdbId}`;
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    try {
      const url = new URL(`${this.baseUrl}/movie/${tmdbId}`);
      url.searchParams.set('api_key', this.apiKey!);
      url.searchParams.set('append_to_response', 'credits');

      const res = await fetch(url.toString());
      if (!res.ok) return null;

      const data = await res.json();
      this.cache.set(cacheKey, data);
      return data;
    } catch {
      return null;
    }
  }

  resolvePosterUrl(posterPath?: string | null): string | undefined {
    if (!posterPath) return undefined;
    return `${this.imageBaseUrl}${posterPath}`;
  }

  /**
   * Enriches an existing Movie entity with TMDB metadata (poster, director, runtime)
   */
  async enrichMovie(movie: Movie): Promise<Movie> {
    if (!this.hasApiKey()) return movie;

    const search = await this.searchMovie(movie.title, movie.releaseYear);
    if (!search) return movie;

    const details = await this.getMovieDetails(search.id);
    const director = details?.credits?.crew?.find((c) => c.job === 'Director')?.name;
    const posterUrl = this.resolvePosterUrl(details?.poster_path || search.poster_path);
    const backdropUrl = search.backdrop_path
      ? `https://image.tmdb.org/t/p/w1280${search.backdrop_path}`
      : undefined;

    return {
      ...movie,
      tmdbId: search.id,
      posterUrl: posterUrl || movie.posterUrl,
      backdropUrl: backdropUrl || movie.backdropUrl,
      director: director || movie.director,
      runtimeMinutes: details?.runtime || movie.runtimeMinutes,
      genres: details?.genres ? details.genres.map((g) => g.name) : movie.genres,
    };
  }

  static getAttributionNotice(): string {
    return 'This product uses the TMDB API but is not endorsed or certified by TMDB.';
  }
}
