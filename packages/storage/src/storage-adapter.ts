import type { Movie, FilmActivity, ImportedProfile } from '@reelstory/validation';

export interface UserSettings {
  tmdbApiKey?: string;
  theme: 'dark' | 'light';
  defaultTemplateId: string;
}

export interface IStorageAdapter {
  init(): Promise<void>;
  
  // Movies
  saveMovies(movies: Movie[]): Promise<void>;
  getMovies(): Promise<Movie[]>;
  getMovieById(id: string): Promise<Movie | null>;

  // Activities
  saveActivities(activities: FilmActivity[]): Promise<void>;
  getActivities(): Promise<FilmActivity[]>;
  getActivitiesByMovieId(movieId: string): Promise<FilmActivity[]>;

  // Profile
  saveProfile(profile: ImportedProfile): Promise<void>;
  getProfile(): Promise<ImportedProfile | null>;

  // Settings
  saveSettings(settings: Partial<UserSettings>): Promise<void>;
  getSettings(): Promise<UserSettings>;

  // Reset
  clearAll(): Promise<void>;
}
