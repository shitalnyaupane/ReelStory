export interface Movie {
  id: string;
  title: string;
  releaseYear: number;
  tmdbId?: number;
  letterboxdSlug?: string;
  posterUrl: string;
  backdropUrl?: string;
  director?: string;
  runtimeMinutes?: number;
}

export type ActivityType = 'watch' | 'like' | 'review' | 'rating' | 'top_four';

export interface FilmActivity {
  id: string;
  movieId: string;
  type: ActivityType;
  watchedDate?: string;
  loggedDate: string;
  rating?: number; // 0.5 to 5.0
  reviewText?: string;
  isRewatch: boolean;
  like: boolean;
  tags?: string[];
  source: 'letterboxd_csv' | 'letterboxd_rss' | 'letterboxd_api' | 'manual';
}

export interface ImportedProfile {
  id: string;
  username: string;
  displayName?: string;
  letterboxdUrl: string;
  avatarUrl?: string;
  streakCount: number;
  yearFilmCount: number;
  totalLogged: number;
}
