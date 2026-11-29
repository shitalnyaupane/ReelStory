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
    let cleaned = val.replace(/\/+$/, '');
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

// ==========================================
// STORY DOCUMENT AST SCHEMAS (Milestone 2)
// ==========================================

export const ElementRectSchema = z.object({
  x: z.number(),
  y: z.number(),
  width: z.number().positive(),
  height: z.number().positive(),
  rotation: z.number().default(0),
  zIndex: z.number().int().default(0),
});

export type ElementRect = z.infer<typeof ElementRectSchema>;

export const ElementStyleSchema = z.object({
  fill: z.string().optional(),
  stroke: z.string().optional(),
  strokeWidth: z.number().optional(),
  opacity: z.number().min(0).max(1).optional(),
  fontFamily: z.string().optional(),
  fontSize: z.number().positive().optional(),
  fontWeight: z.string().optional(),
  fontStyle: z.enum(['normal', 'italic']).optional(),
  textAlign: z.enum(['left', 'center', 'right']).optional(),
  letterSpacing: z.string().optional(),
  lineHeight: z.number().optional(),
  borderRadius: z.number().nonnegative().optional(),
  shadowColor: z.string().optional(),
  shadowBlur: z.number().optional(),
  shadowOffsetY: z.number().optional(),
});

export type ElementStyle = z.infer<typeof ElementStyleSchema>;

export const StoryElementTypeSchema = z.enum([
  'poster',
  'text',
  'rating_stars',
  'date_badge',
  'grain',
  'shape',
  'footer_mark',
]);

export type StoryElementType = z.infer<typeof StoryElementTypeSchema>;

export const StoryElementSchema = z.object({
  id: z.string().min(1),
  type: StoryElementTypeSchema,
  rect: ElementRectSchema,
  style: ElementStyleSchema,
  content: z.string().optional(), // For text or image URL
  ratingValue: z.number().min(0.5).max(5.0).optional(), // For rating stars
  metadata: z.record(z.any()).optional(),
});

export type StoryElement = z.infer<typeof StoryElementSchema>;

export const StoryCanvasSchema = z.object({
  width: z.number().int().positive().default(1080),
  height: z.number().int().positive().default(1920),
  aspectRatio: z.enum(['9:16', '1:1', '1080:566']).default('9:16'),
  backgroundColor: z.string().default('#0A0A0C'),
  backgroundGradient: z.string().optional(), // e.g. linear-gradient
  backgroundImageUrl: z.string().optional(),
  safeZones: z
    .object({
      top: z.number().default(250),
      bottom: z.number().default(250),
    })
    .default({ top: 250, bottom: 250 }),
});

export type StoryCanvas = z.infer<typeof StoryCanvasSchema>;

export const StoryDocumentSchema = z.object({
  version: z.literal('1.0.0'),
  id: z.string().min(1),
  templateId: z.string().min(1),
  title: z.string().min(1),
  canvas: StoryCanvasSchema,
  elements: z.array(StoryElementSchema),
  metadata: z.object({
    movieId: z.string().optional(),
    activityId: z.string().optional(),
    createdAt: z.string(),
    updatedAt: z.string(),
  }),
});

export type StoryDocument = z.infer<typeof StoryDocumentSchema>;
