import type { Movie, FilmActivity, ImportedProfile } from '@reelstory/validation';
import type { IStorageAdapter, UserSettings } from './storage-adapter';

export class InMemoryStorageAdapter implements IStorageAdapter {
  private movies = new Map<string, Movie>();
  private activities = new Map<string, FilmActivity>();
  private profile: ImportedProfile | null = null;
  private settings: UserSettings = {
    theme: 'dark',
    defaultTemplateId: 'noir',
  };

  async init(): Promise<void> {}

  async saveMovies(movies: Movie[]): Promise<void> {
    movies.forEach((m) => this.movies.set(m.id, m));
  }

  async getMovies(): Promise<Movie[]> {
    return Array.from(this.movies.values());
  }

  async getMovieById(id: string): Promise<Movie | null> {
    return this.movies.get(id) || null;
  }

  async saveActivities(activities: FilmActivity[]): Promise<void> {
    activities.forEach((a) => this.activities.set(a.id, a));
  }

  async getActivities(): Promise<FilmActivity[]> {
    return Array.from(this.activities.values());
  }

  async getActivitiesByMovieId(movieId: string): Promise<FilmActivity[]> {
    return Array.from(this.activities.values()).filter((a) => a.movieId === movieId);
  }

  async saveProfile(profile: ImportedProfile): Promise<void> {
    this.profile = profile;
  }

  async getProfile(): Promise<ImportedProfile | null> {
    return this.profile;
  }

  async saveSettings(settings: Partial<UserSettings>): Promise<void> {
    this.settings = { ...this.settings, ...settings };
  }

  async getSettings(): Promise<UserSettings> {
    return { ...this.settings };
  }

  async clearAll(): Promise<void> {
    this.movies.clear();
    this.activities.clear();
    this.profile = null;
  }
}
