import { z } from 'zod';

export const MovieSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  releaseYear: z.number().int().min(1880).max(2100),
  tmdbId: z.number().int().optional(),
  letterboxdSlug: z.string().optional(),
  letterboxdUri: z.string().url().optional(),
  posterUrl: z.string().url().or(z.string().min(1)),
  backdropUrl: z.string().url().optional(),
  director: z.string().optional(),
  runtimeMinutes: z.number().int().positive().optional(),
  genres: z.array(z.string()).default([]),
});

export type Movie = z.infer<typeof MovieSchema>;

export const ActivityTypeSchema = z.enum([
  'watch',
  'like',
  'review',
  'rating',
  'top_four',
]);

export type ActivityType = z.infer<typeof ActivityTypeSchema>;

export const ActivitySourceSchema = z.enum([
  'letterboxd_csv',
  'letterboxd_rss',
  'letterboxd_api',
  'manual',
  'tmdb',
]);

export type ActivitySource = z.infer<typeof ActivitySourceSchema>;

export const FilmActivitySchema = z.object({
  id: z.string().min(1),
  movieId: z.string().min(1),
  type: ActivityTypeSchema,
  watchedDate: z.string().optional(), // ISO YYYY-MM-DD
  loggedDate: z.string(), // ISO datetime
  rating: z.number().min(0.5).max(5.0).optional(),
  reviewText: z.string().optional(),
  isRewatch: z.boolean().default(false),
  like: z.boolean().default(false),
  tags: z.array(z.string()).default([]),
  source: ActivitySourceSchema,
});

export type FilmActivity = z.infer<typeof FilmActivitySchema>;

export const ImportedProfileSchema = z.object({
  id: z.string().min(1),
  username: z.string().min(1),
  displayName: z.string().optional(),
  letterboxdUrl: z.string().url(),
  avatarUrl: z.string().url().optional(),
  streakCount: z.number().int().nonnegative().default(0),
  yearFilmCount: z.number().int().nonnegative().default(0),
  totalLogged: z.number().int().nonnegative().default(0),
  lastSyncedAt: z.string().optional(),
});

export type ImportedProfile = z.infer<typeof ImportedProfileSchema>;

// Profile URL or Username normalizer schema
export const ProfileInputSchema = z
  .string()
  .trim()
  .min(1, 'Username or Letterboxd URL required')
  .transform((val) => {
    // Strip trailing slashes
    let cleaned = val.replace(/\/+$/, '');
    // If user provided a URL:
    if (cleaned.includes('letterboxd.com/')) {
      const match = cleaned.match(/letterboxd\.com\/([a-zA-Z0-9_\-]+)/i);
      if (match && match[1]) {
        return {
          username: match[1].toLowerCase(),
          profileUrl: `https://letterboxd.com/${match[1].toLowerCase()}/`,
          rssUrl: `https://letterboxd.com/${match[1].toLowerCase()}/rss/`,
        };
      }
    }
    // If plain username:
    const username = cleaned.replace(/^@/, '').toLowerCase();
    return {
      username,
      profileUrl: `https://letterboxd.com/${username}/`,
      rssUrl: `https://letterboxd.com/${username}/rss/`,
    };
  });

// Letterboxd CSV schemas
export const LetterboxdDiaryRowSchema = z.object({
  Date: z.string().optional(),
  Name: z.string().min(1),
  Year: z.string().transform((v) => parseInt(v, 10) || 0),
  'Letterboxd URI': z.string().optional(),
  Rating: z
    .string()
    .optional()
    .transform((v) => (v ? parseFloat(v) : undefined)),
  Rewatch: z
    .string()
    .optional()
    .transform((v) => v?.toLowerCase() === 'yes'),
  Tags: z.string().optional(),
  'Watched Date': z.string().optional(),
});

export const LetterboxdRatingsRowSchema = z.object({
  Date: z.string().optional(),
  Name: z.string().min(1),
  Year: z.string().transform((v) => parseInt(v, 10) || 0),
  'Letterboxd URI': z.string().optional(),
  Rating: z.string().transform((v) => parseFloat(v) || 0),
});

export const LetterboxdWatchedRowSchema = z.object({
  Date: z.string().optional(),
  Name: z.string().min(1),
  Year: z.string().transform((v) => parseInt(v, 10) || 0),
  'Letterboxd URI': z.string().optional(),
});

export const LetterboxdReviewsRowSchema = z.object({
  Date: z.string().optional(),
  Name: z.string().min(1),
  Year: z.string().transform((v) => parseInt(v, 10) || 0),
  'Letterboxd URI': z.string().optional(),
  Rating: z
    .string()
    .optional()
    .transform((v) => (v ? parseFloat(v) : undefined)),
  Rewatch: z
    .string()
    .optional()
    .transform((v) => v?.toLowerCase() === 'yes'),
  Review: z.string().optional(),
  Tags: z.string().optional(),
  'Watched Date': z.string().optional(),
});
