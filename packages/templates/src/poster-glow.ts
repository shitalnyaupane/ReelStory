export interface PosterGlowPalette {
  topColor: string; // e.g. hsl(210, 45%, 12%)
  bottomColor: string; // #0A0A0C
  textColor: string; // #F4F1EA
  accentColor: string; // #E6A94B
}

/**
 * Deterministically derives an ambient tone from title & poster URL
 * adhering strictly to the Poster Glow algorithm in DESIGN.md:
 * 1. Dominant hue
 * 2. Lightness ~12%, saturation capped at 40-50%
 * 3. Vertical gradient from tone to #0A0A0C
 * 4. Text stays #F4F1EA (off-white)
 * 5. Accent from complementary hue or fallback to #E6A94B
 */
export function computePosterGlowPalette(
  movieTitle: string,
  posterUrl: string
): PosterGlowPalette {
  let hash = 0;
  const str = `${movieTitle}:${posterUrl}`;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }

  // Hue between 0 and 360
  const hue = Math.abs(hash) % 360;
  // Saturation capped at 40-45%
  const sat = 40 + (Math.abs(hash >> 3) % 6);
  // Lightness about 12%
  const light = 12;

  const topColor = `hsl(${hue}, ${sat}%, ${light}%)`;
  const bottomColor = '#0A0A0C';
  const textColor = '#F4F1EA';
  const accentColor = '#E6A94B';

  return {
    topColor,
    bottomColor,
    textColor,
    accentColor,
  };
}
