import { readFileSync } from "node:fs";
import type { FilmActivity, Movie } from "@reelstory/validation";

export interface LegacyFixture {
  name: string;
  movie: Movie;
  activity: FilmActivity;
  posterFile: string;
}

const fixtures: Omit<LegacyFixture, "movie"> &
  {
    movie: Omit<Movie, "posterUrl">;
  }[] = [
  {
    name: "past-lives",
    posterFile: "past-lives.jpg",
    movie: {
      id: "fixture-past-lives",
      title: "Past Lives",
      releaseYear: 2023,
      director: "Celine Song",
      runtimeMinutes: 106,
      genres: ["Romance", "Drama"],
    },
    activity: {
      id: "act-past-lives",
      movieId: "fixture-past-lives",
      type: "watch",
      watchedDate: "2026-11-28",
      loggedDate: "2026-11-28T22:30:00Z",
      rating: 5,
      reviewText:
        "A quiet, aching masterpiece about the lives we leave behind and the invisible threads that keep pulling us back.",
      isRewatch: false,
      like: true,
      tags: [],
      source: "letterboxd_csv",
    },
  },
  {
    name: "aftersun",
    posterFile: "aftersun.jpg",
    movie: {
      id: "fixture-aftersun",
      title: "Aftersun",
      releaseYear: 2022,
      director: "Charlotte Wells",
      runtimeMinutes: 102,
      genres: ["Drama"],
    },
    activity: {
      id: "act-aftersun",
      movieId: "fixture-aftersun",
      type: "watch",
      watchedDate: "2026-11-26",
      loggedDate: "2026-11-26T21:15:00Z",
      rating: 5,
      reviewText:
        "Memory filtered through miniDV tape and strobing lights. The final dance under pressure broke me completely.",
      isRewatch: true,
      like: true,
      tags: [],
      source: "letterboxd_csv",
    },
  },
  {
    name: "anatomy-of-a-fall",
    posterFile: "anatomy-of-a-fall.jpg",
    movie: {
      id: "fixture-anatomy-of-a-fall",
      title: "Anatomy of a Fall",
      releaseYear: 2023,
      director: "Justine Triet",
      runtimeMinutes: 151,
      genres: ["Crime", "Drama", "Mystery"],
    },
    activity: {
      id: "act-anatomy-of-a-fall",
      movieId: "fixture-anatomy-of-a-fall",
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
    },
  },
];

export function posterDataUri(fileName: string): string {
  const data = readFileSync(new URL(`./artwork/${fileName}`, import.meta.url));
  return `data:image/jpeg;base64,${data.toString("base64")}`;
}

export const legacyFixtures: LegacyFixture[] = fixtures.map((fixture) => ({
  ...fixture,
  movie: {
    ...fixture.movie,
    posterUrl: posterDataUri(fixture.posterFile),
  },
}));

export function goldenPath(name: string): string {
  return new URL(`./golden/${name}.png`, import.meta.url).pathname;
}
