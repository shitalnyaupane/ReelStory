import { describe, expect, it } from "bun:test";
import {
  StoryDocumentSchema,
  type FilmActivity,
  type Movie,
} from "@reelstory/validation";
import {
  STORY_SAFE_ZONES,
  cinematicLayoutIds,
  type CinematicLayoutId,
} from "@reelstory/ui-tokens";
import { buildSingleFilmDocument } from "../src";

const movie: Movie = {
  id: "movie-cinematic",
  title: "Anatomy of a Fall",
  releaseYear: 2023,
  director: "Justine Triet",
  runtimeMinutes: 151,
  posterPath: "/poster.jpg",
  backdropPath: "/backdrop.jpg",
  posterUrl: "https://image.tmdb.org/t/p/w780/poster.jpg",
  genres: ["Crime", "Drama"],
};

const activity: FilmActivity = {
  id: "activity-cinematic",
  movieId: movie.id,
  type: "watch",
  watchedDate: "2026-11-23",
  loggedDate: "2026-11-23T23:00:00Z",
  rating: 4.5,
  reviewText:
    "Tremendous courtroom interrogation where truth is impossible to disentangle from narrative construction.",
  isRewatch: false,
  like: true,
  tags: [],
  source: "letterboxd_csv",
};

function missingArtworkMovie(): Movie {
  return {
    ...movie,
    posterPath: null,
    backdropPath: null,
    posterUrl: "",
  };
}

describe("cinematic templates", () => {
  for (const layout of cinematicLayoutIds) {
    it(`builds a valid ${layout} document with backdrop and poster layers`, () => {
      const document = StoryDocumentSchema.parse(
        buildSingleFilmDocument(movie, activity, {
          layout,
          templateId: "noir",
        }),
      );

      expect(document.layoutId).toBe(layout);
      expect(document.canvas.width).toBe(1080);
      expect(document.canvas.height).toBe(1920);
      expect(document.canvas.safeZones).toEqual(STORY_SAFE_ZONES);

      const backdrop = document.elements.find(
        (element) => element.type === "backdrop",
      );
      const poster = document.elements.find(
        (element) => element.type === "poster",
      );

      expect(backdrop?.content).toContain("/w1280/backdrop.jpg");
      expect(backdrop?.metadata?.backdropPath).toBe("/backdrop.jpg");
      expect(poster?.content).toContain("/w780/poster.jpg");
      expect(poster?.metadata?.posterPath).toBe("/poster.jpg");
      expect(poster?.style.fit).toBe("contain");
    });

    it(`keeps ${layout} text inside the approved safe zones`, () => {
      const document = buildSingleFilmDocument(movie, activity, {
        layout,
        templateId: "film-stock",
      });
      const textElements = document.elements.filter((element) =>
        ["text", "date_badge", "footer_mark"].includes(element.type),
      );

      expect(textElements.length).toBeGreaterThan(0);
      for (const element of textElements) {
        expect(element.rect.y).toBeGreaterThanOrEqual(STORY_SAFE_ZONES.top);
        expect(element.rect.y + element.rect.height).toBeLessThanOrEqual(
          document.canvas.height - STORY_SAFE_ZONES.bottom,
        );
        expect(element.rect.x).toBeGreaterThanOrEqual(STORY_SAFE_ZONES.left);
        expect(element.rect.x + element.rect.width).toBeLessThanOrEqual(
          document.canvas.width - STORY_SAFE_ZONES.right,
        );
      }
    });

    it(`builds a valid ${layout} fallback without artwork`, () => {
      const document = StoryDocumentSchema.parse(
        buildSingleFilmDocument(missingArtworkMovie(), activity, {
          layout,
          templateId: "midnight",
        }),
      );
      const backdrop = document.elements.find(
        (element) => element.type === "backdrop",
      );
      const poster = document.elements.find(
        (element) => element.type === "poster",
      );

      expect(backdrop?.content).toBe("");
      expect(backdrop?.metadata?.scrim).toBe("none");
      expect(poster?.content).toBe("");
      expect(poster?.metadata?.movieTitle).toBe(movie.title);
    });
  }

  it("uses the requested palette for canvas and accents", () => {
    const document = buildSingleFilmDocument(movie, activity, {
      layout: "review-card",
      templateId: "film-stock",
    });
    const card = document.elements.find((element) => element.id === "el-card");
    const stars = document.elements.find(
      (element) => element.type === "rating_stars",
    );

    expect(document.templateId).toBe("film-stock");
    expect(card?.style.fill).toBe("#F3EBDD");
    expect(stars?.style.fill).toBe("#A63D25");
  });

  it("keeps the legacy spotlight layout unchanged", () => {
    const document = buildSingleFilmDocument(movie, activity, {
      layout: "spotlight",
      templateId: "noir",
    });

    expect(document.layoutId).toBeUndefined();
    expect(document.canvas.safeZones).toEqual({
      top: 250,
      bottom: 250,
      left: 65,
      right: 65,
    });
    expect(
      document.elements.find((element) => element.id === "el-date-header")?.rect
        .y,
    ).toBe(180);
  });

  it("supports custom title and review text", () => {
    const document = buildSingleFilmDocument(movie, activity, {
      layout: "half-and-half" satisfies CinematicLayoutId,
      templateId: "noir",
      customTitle: "A Custom Headline",
      customReview: "A custom review body.",
    });

    expect(
      document.elements.find((element) => element.id === "el-title")?.content,
    ).toBe("A Custom Headline");
    expect(
      document.elements.find((element) => element.id === "el-review")?.content,
    ).toBe("A custom review body.");
  });
});
