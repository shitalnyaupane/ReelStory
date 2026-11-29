import { ProfileInputSchema } from '@reelstory/validation';

export interface NormalizedProfileSource {
  username: string;
  profileUrl: string;
  rssUrl: string;
}

export function normalizeLetterboxdInput(raw: string): NormalizedProfileSource {
  const result = ProfileInputSchema.safeParse(raw);
  if (!result.success) {
    throw new Error(`Invalid Letterboxd profile or username: ${raw}`);
  }
  return result.data;
}
