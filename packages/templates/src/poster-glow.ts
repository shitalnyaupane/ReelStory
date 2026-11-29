export interface PosterGlowPalette {
  topColor: string;
  bottomColor: string;
  textColor: string;
  accentColor: string;
}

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

  const hue = Math.abs(hash) % 360;
  const sat = 40 + (Math.abs(hash >> 3) % 6);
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

