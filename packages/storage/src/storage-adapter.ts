import type {
  Movie,
  FilmActivity,
  ImportedProfile,
  StoryDocument,
} from "@reelstory/validation";

export interface StoryProject {
  id: string;
  title: string;
  document: StoryDocument;
  updatedAt: string;
}

export interface UserSettings {
  tmdbApiKey?: string;
  theme: "dark" | "light";
  defaultTemplateId: string;
}

export interface IStorageAdapter {
  init(): Promise<void>;
  saveMovies(movies: Movie[]): Promise<void>;
  getMovies(): Promise<Movie[]>;
  getMovieById(id: string): Promise<Movie | null>;

  saveActivities(activities: FilmActivity[]): Promise<void>;
  getActivities(): Promise<FilmActivity[]>;
  getActivitiesByMovieId(movieId: string): Promise<FilmActivity[]>;

  saveProfile(profile: ImportedProfile): Promise<void>;
  getProfile(): Promise<ImportedProfile | null>;

  saveSettings(settings: Partial<UserSettings>): Promise<void>;
  getSettings(): Promise<UserSettings>;

  saveProject(project: StoryProject): Promise<void>;
  getProjects(): Promise<StoryProject[]>;
  getProjectById(id: string): Promise<StoryProject | null>;
  deleteProject(id: string): Promise<void>;

  clearAll(): Promise<void>;
}
