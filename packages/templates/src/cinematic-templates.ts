import type {
  FilmActivity,
  Movie,
  StoryDocument,
  StoryElement,
} from "@reelstory/validation";
import { movieBackdropUrl, moviePosterUrl } from "@reelstory/movie-providers";
import {
  STORY_CANVAS,
  STORY_SAFE_ZONES,
  type CinematicLayoutId,
} from "@reelstory/ui-tokens";
import { computePosterGlowPalette } from "./poster-glow";

export type StoryPaletteId = "noir" | "film-stock" | "midnight" | "poster-glow";

interface CinematicPalette {
  background: string;
  gradient?: string;
  text: string;
  accent: string;
  paper: string;
  ink: string;
  muted: string;
  metaAccent: string;
}

export interface CinematicTemplateOptions {
  layout: CinematicLayoutId;
  templateId?: StoryPaletteId;
  customTitle?: string;
  customReview?: string;
}

const displayFont = '"Cormorant Garamond", Georgia, serif';
const bodyFont = '"Inter", system-ui, sans-serif';
const monoFont = '"JetBrains Mono", "Space Mono", monospace';

function resolvePalette(
  movie: Movie,
  templateId: StoryPaletteId,
): CinematicPalette {
  if (templateId === "film-stock") {
    return {
      background: "#1C1A17",
      text: "#1C1A17",
      accent: "#A63D25",
      paper: "#F3EBDD",
      ink: "#1C1A17",
      muted: "#6F675C",
      metaAccent: "#A63D25",
    };
  }

  if (templateId === "midnight") {
    return {
      background: "#0D1524",
      text: "#E8EEF8",
      accent: "#7FA6E0",
      paper: "#E9EFF8",
      ink: "#101B2E",
      muted: "#66748A",
      metaAccent: "#4E77B8",
    };
  }

  if (templateId === "poster-glow") {
    const glow = computePosterGlowPalette(movie.title, movie.posterUrl ?? "");
    return {
      background: glow.topColor,
      gradient: `linear-gradient(180deg, ${glow.topColor} 0%, ${glow.bottomColor} 100%)`,
      text: glow.textColor,
      accent: glow.accentColor,
      paper: "#F4F1EA",
      ink: "#17191D",
      muted: "#6B6F78",
      metaAccent: glow.accentColor,
    };
  }

  return {
    background: "#0A0A0C",
    text: "#F2EFE8",
    accent: "#E6A94B",
    paper: "#F2EFE8",
    ink: "#17191D",
    muted: "#6B6F78",
    metaAccent: "#B84A32",
  };
}

function formatDate(activity: FilmActivity): string {
  const value = activity.watchedDate || activity.loggedDate;
  if (!value) return "DIARY WATCH";
  return value.slice(0, 10).replace(/-/g, ".");
}

function textElement(
  id: string,
  rect: StoryElement["rect"],
  style: StoryElement["style"],
  content: string,
): StoryElement {
  return {
    id,
    type: "text",
    rect,
    style,
    content,
  };
}

function backdropElement(
  movie: Movie,
  palette: CinematicPalette,
): StoryElement {
  const backdropUrl = movieBackdropUrl(movie, "preview") ?? "";
  return {
    id: "el-backdrop",
    type: "backdrop",
    rect: {
      x: 0,
      y: 0,
      width: STORY_CANVAS.width,
      height: STORY_CANVAS.height,
      rotation: 0,
      zIndex: 0,
    },
    style: { fill: backdropUrl ? "#000000" : "transparent" },
    content: backdropUrl,
    metadata: {
      backdropPath: movie.backdropPath ?? null,
      scrim: backdropUrl ? "bottom" : "none",
    },
  };
}

function posterElement(
  movie: Movie,
  rect: StoryElement["rect"],
  borderRadius: number,
): StoryElement {
  return {
    id: "el-poster",
    type: "poster",
    rect: { ...rect, rotation: 0, zIndex: 2 },
    style: {
      borderRadius,
      fit: "contain",
      stroke: "rgba(255,255,255,0.14)",
      strokeWidth: 2,
      shadowColor: "rgba(0,0,0,0.65)",
      shadowBlur: 55,
      shadowOffsetY: 22,
    },
    content: moviePosterUrl(movie, "preview") ?? "",
    metadata: {
      movieTitle: movie.title,
      releaseYear: movie.releaseYear ?? undefined,
      director: movie.director ?? "",
      posterPath: movie.posterPath ?? null,
      fit: "contain",
    },
  };
}

function cardElement(
  id: string,
  rect: StoryElement["rect"],
  palette: CinematicPalette,
  radius: number,
): StoryElement {
  return {
    id,
    type: "shape",
    rect: { ...rect, rotation: 0, zIndex: 1 },
    style: {
      fill: palette.paper,
      borderRadius: radius,
      stroke: "rgba(0,0,0,0.08)",
      strokeWidth: 2,
    },
    metadata: { surface: "paper" },
  };
}

function dividerElement(
  id: string,
  rect: StoryElement["rect"],
  palette: CinematicPalette,
): StoryElement {
  return {
    id,
    type: "shape",
    rect: { ...rect, rotation: 0, zIndex: 2 },
    style: { fill: palette.ink, opacity: 0.16 },
    metadata: { surface: "divider" },
  };
}

function starsElement(
  activity: FilmActivity,
  rect: StoryElement["rect"],
  accent: string,
  size: number,
  gap: number,
): StoryElement | null {
  if (!activity.rating) return null;
  return {
    id: "el-stars",
    type: "rating_stars",
    rect: { ...rect, rotation: 0, zIndex: 3 },
    style: { fill: accent },
    ratingValue: activity.rating,
    metadata: { starSize: size, starGap: gap, starStyle: "half" },
  };
}

function metaLine(movie: Movie): string {
  return [
    movie.releaseYear,
    movie.director?.toUpperCase(),
    movie.runtimeMinutes ? `${movie.runtimeMinutes} MIN` : null,
  ]
    .filter(Boolean)
    .join(" • ");
}

function buildPosterLayout(
  movie: Movie,
  activity: FilmActivity,
  palette: CinematicPalette,
  titleText: string,
): StoryElement[] {
  const elements: StoryElement[] = [
    backdropElement(movie, palette),
    textElement(
      "el-date-header",
      { x: 65, y: 300, width: 950, height: 34, rotation: 0, zIndex: 1 },
      {
        fill: palette.text,
        opacity: 0.72,
        fontFamily: monoFont,
        fontSize: 22,
        letterSpacing: "0.28em",
        textAlign: "center",
      },
      `DIARY • ${formatDate(activity)}`,
    ),
    posterElement(
      movie,
      { x: 260, y: 370, width: 560, height: 840, rotation: 0, zIndex: 2 },
      18,
    ),
    textElement(
      "el-title",
      { x: 90, y: 1240, width: 900, height: 150, rotation: 0, zIndex: 3 },
      {
        fill: palette.text,
        fontFamily: displayFont,
        fontSize: 68,
        fontWeight: "600",
        textAlign: "center",
        lineHeight: 1.05,
      },
      titleText,
    ),
    textElement(
      "el-meta",
      { x: 90, y: 1395, width: 900, height: 32, rotation: 0, zIndex: 3 },
      {
        fill: palette.text,
        opacity: 0.72,
        fontFamily: monoFont,
        fontSize: 22,
        letterSpacing: "0.2em",
        textAlign: "center",
      },
      metaLine(movie),
    ),
  ];

  const stars = starsElement(
    activity,
    { x: 410, y: 1450, width: 260, height: 36, rotation: 0, zIndex: 3 },
    palette.accent,
    32,
    12,
  );
  if (stars) elements.push(stars);

  elements.push(
    textElement(
      "el-reviewer",
      { x: 90, y: 1512, width: 900, height: 26, rotation: 0, zIndex: 3 },
      {
        fill: palette.text,
        opacity: 0.6,
        fontFamily: monoFont,
        fontSize: 17,
        letterSpacing: "0.24em",
        textAlign: "center",
      },
      "REVIEWED BY YOU",
    ),
    textElement(
      "el-footer",
      { x: 90, y: 1550, width: 900, height: 24, rotation: 0, zIndex: 3 },
      {
        fill: palette.text,
        opacity: 0.42,
        fontFamily: monoFont,
        fontSize: 15,
        letterSpacing: "0.32em",
        textAlign: "center",
      },
      "REELSTORY",
    ),
  );

  return elements;
}

function buildSideReviewLayout(
  movie: Movie,
  activity: FilmActivity,
  palette: CinematicPalette,
  titleText: string,
  reviewText: string,
): StoryElement[] {
  const elements: StoryElement[] = [
    backdropElement(movie, palette),
    cardElement(
      "el-card",
      { x: 80, y: 290, width: 920, height: 1160, rotation: 0, zIndex: 1 },
      palette,
      30,
    ),
    textElement(
      "el-date-header",
      { x: 130, y: 344, width: 420, height: 26, rotation: 0, zIndex: 3 },
      {
        fill: palette.metaAccent,
        fontFamily: monoFont,
        fontSize: 19,
        letterSpacing: "0.24em",
      },
      `REVIEW • ${formatDate(activity)}`,
    ),
    textElement(
      "el-title",
      { x: 130, y: 388, width: 360, height: 170, rotation: 0, zIndex: 3 },
      {
        fill: palette.ink,
        fontFamily: displayFont,
        fontSize: 54,
        fontWeight: "600",
        lineHeight: 1.05,
      },
      titleText,
    ),
    textElement(
      "el-meta",
      { x: 130, y: 570, width: 360, height: 62, rotation: 0, zIndex: 3 },
      {
        fill: palette.ink,
        opacity: 0.72,
        fontFamily: monoFont,
        fontSize: 18,
        letterSpacing: "0.12em",
        lineHeight: 1.4,
      },
      [movie.director?.toUpperCase(), movie.releaseYear]
        .filter(Boolean)
        .join(" • "),
    ),
  ];

  const stars = starsElement(
    activity,
    { x: 130, y: 650, width: 300, height: 30, rotation: 0, zIndex: 3 },
    palette.accent,
    26,
    10,
  );
  if (stars) elements.push(stars);

  elements.push(
    textElement(
      "el-reviewer",
      { x: 130, y: 712, width: 300, height: 24, rotation: 0, zIndex: 3 },
      {
        fill: palette.muted,
        fontFamily: monoFont,
        fontSize: 16,
        letterSpacing: "0.18em",
      },
      "REVIEWED BY YOU",
    ),
    posterElement(
      movie,
      { x: 540, y: 380, width: 340, height: 510, rotation: 0, zIndex: 2 },
      12,
    ),
    dividerElement(
      "el-divider",
      { x: 130, y: 980, width: 800, height: 1, rotation: 0, zIndex: 2 },
      palette,
    ),
    textElement(
      "el-review",
      { x: 130, y: 1010, width: 800, height: 330, rotation: 0, zIndex: 3 },
      {
        fill: palette.ink,
        fontFamily: displayFont,
        fontStyle: "italic",
        fontSize: 38,
        lineHeight: 1.45,
      },
      reviewText,
    ),
    textElement(
      "el-footer",
      { x: 130, y: 1370, width: 800, height: 24, rotation: 0, zIndex: 3 },
      {
        fill: palette.muted,
        fontFamily: monoFont,
        fontSize: 15,
        letterSpacing: "0.3em",
      },
      "REELSTORY",
    ),
  );

  return elements;
}

function buildHalfAndHalfLayout(
  movie: Movie,
  activity: FilmActivity,
  palette: CinematicPalette,
  titleText: string,
  reviewText: string,
): StoryElement[] {
  const elements: StoryElement[] = [
    {
      ...backdropElement(movie, palette),
      rect: {
        x: 0,
        y: 0,
        width: STORY_CANVAS.width,
        height: 780,
        rotation: 0,
        zIndex: 0,
      },
    },
    cardElement(
      "el-card",
      { x: 70, y: 680, width: 940, height: 800, rotation: 0, zIndex: 1 },
      palette,
      30,
    ),
    posterElement(
      movie,
      { x: 400, y: 150, width: 280, height: 420, rotation: 0, zIndex: 2 },
      12,
    ),
  ];

  const stars = starsElement(
    activity,
    { x: 130, y: 740, width: 300, height: 30, rotation: 0, zIndex: 3 },
    palette.accent,
    28,
    10,
  );
  if (stars) elements.push(stars);

  elements.push(
    textElement(
      "el-title",
      { x: 130, y: 790, width: 820, height: 140, rotation: 0, zIndex: 3 },
      {
        fill: palette.ink,
        fontFamily: displayFont,
        fontSize: 62,
        fontWeight: "600",
        lineHeight: 1.05,
      },
      titleText,
    ),
    textElement(
      "el-meta",
      { x: 130, y: 930, width: 820, height: 28, rotation: 0, zIndex: 3 },
      {
        fill: palette.metaAccent,
        fontFamily: monoFont,
        fontSize: 19,
        letterSpacing: "0.16em",
      },
      metaLine(movie),
    ),
    textElement(
      "el-review",
      { x: 130, y: 990, width: 820, height: 340, rotation: 0, zIndex: 3 },
      {
        fill: palette.ink,
        fontFamily: displayFont,
        fontStyle: "italic",
        fontSize: 36,
        lineHeight: 1.45,
      },
      reviewText,
    ),
    textElement(
      "el-reviewer",
      { x: 130, y: 1280, width: 820, height: 26, rotation: 0, zIndex: 3 },
      {
        fill: palette.metaAccent,
        fontFamily: monoFont,
        fontSize: 17,
        letterSpacing: "0.2em",
      },
      "BY YOU",
    ),
    textElement(
      "el-footer",
      { x: 130, y: 1350, width: 820, height: 24, rotation: 0, zIndex: 3 },
      {
        fill: palette.muted,
        fontFamily: monoFont,
        fontSize: 15,
        letterSpacing: "0.3em",
      },
      "REELSTORY",
    ),
  );

  return elements;
}

function buildReviewCardLayout(
  movie: Movie,
  activity: FilmActivity,
  palette: CinematicPalette,
  titleText: string,
  reviewText: string,
): StoryElement[] {
  const elements: StoryElement[] = [
    backdropElement(movie, palette),
    posterElement(
      movie,
      { x: 430, y: 300, width: 220, height: 330, rotation: 0, zIndex: 2 },
      10,
    ),
    cardElement(
      "el-card",
      { x: 90, y: 520, width: 900, height: 680, rotation: 0, zIndex: 3 },
      palette,
      34,
    ),
    textElement(
      "el-title",
      { x: 130, y: 560, width: 820, height: 110, rotation: 0, zIndex: 4 },
      {
        fill: palette.ink,
        fontFamily: displayFont,
        fontSize: 58,
        fontWeight: "600",
        textAlign: "center",
        lineHeight: 1.05,
      },
      titleText,
    ),
  ];

  const stars = starsElement(
    activity,
    { x: 420, y: 672, width: 240, height: 28, rotation: 0, zIndex: 4 },
    palette.accent,
    24,
    10,
  );
  if (stars) elements.push(stars);

  elements.push(
    dividerElement(
      "el-divider",
      { x: 150, y: 744, width: 780, height: 1, rotation: 0, zIndex: 4 },
      palette,
    ),
    textElement(
      "el-review",
      { x: 150, y: 780, width: 780, height: 420, rotation: 0, zIndex: 4 },
      {
        fill: palette.ink,
        fontFamily: bodyFont,
        fontSize: 31,
        lineHeight: 1.55,
        textAlign: "center",
      },
      reviewText,
    ),
    textElement(
      "el-date-header",
      { x: 90, y: 1240, width: 900, height: 26, rotation: 0, zIndex: 4 },
      {
        fill: palette.text,
        opacity: 0.78,
        fontFamily: monoFont,
        fontSize: 17,
        letterSpacing: "0.22em",
        textAlign: "center",
      },
      `REVIEWED BY YOU • ${formatDate(activity)}`,
    ),
    textElement(
      "el-footer",
      { x: 90, y: 1290, width: 900, height: 24, rotation: 0, zIndex: 4 },
      {
        fill: palette.text,
        opacity: 0.5,
        fontFamily: monoFont,
        fontSize: 15,
        letterSpacing: "0.32em",
        textAlign: "center",
      },
      "REELSTORY",
    ),
  );

  return elements;
}

export function buildCinematicDocument(
  movie: Movie,
  activity: FilmActivity,
  options: CinematicTemplateOptions,
): StoryDocument {
  const palette = resolvePalette(movie, options.templateId ?? "noir");
  const titleText = options.customTitle || movie.title;
  const reviewText = options.customReview || activity.reviewText || "";

  const builders: Record<CinematicLayoutId, () => StoryElement[]> = {
    poster: () => buildPosterLayout(movie, activity, palette, titleText),
    "side-review": () =>
      buildSideReviewLayout(movie, activity, palette, titleText, reviewText),
    "half-and-half": () =>
      buildHalfAndHalfLayout(movie, activity, palette, titleText, reviewText),
    "review-card": () =>
      buildReviewCardLayout(movie, activity, palette, titleText, reviewText),
  };

  return {
    version: "1.0.0",
    id: `doc-${movie.id}-${options.layout}-${Date.now()}`,
    templateId: options.templateId ?? "noir",
    layoutId: options.layout,
    title: `${movie.title} Story`,
    canvas: {
      width: STORY_CANVAS.width,
      height: STORY_CANVAS.height,
      aspectRatio: "9:16",
      backgroundColor: palette.background,
      backgroundGradient: palette.gradient,
      safeZones: { ...STORY_SAFE_ZONES },
    },
    elements: builders[options.layout](),
    metadata: {
      movieId: movie.id,
      activityId: activity.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  };
}
