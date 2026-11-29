import type { Movie, FilmActivity } from '@reelstory/core';

export interface FilmWithActivity {
  movie: Movie;
  activity: FilmActivity;
}

export const mockRecentWatches: FilmWithActivity[] = [
  {
    movie: {
      id: 'film-1',
      title: 'Past Lives',
      releaseYear: 2023,
      director: 'Celine Song',
      runtimeMinutes: 106,
      posterUrl: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=800&q=80',
    },
    activity: {
      id: 'act-1',
      movieId: 'film-1',
      type: 'watch',
      watchedDate: '2026-11-28',
      loggedDate: '2026-11-28T22:30:00Z',
      rating: 5.0,
      reviewText: 'A quiet, aching masterpiece about the lives we leave behind and the invisible threads that keep pulling us back.',
      isRewatch: false,
      like: true,
      source: 'letterboxd_rss',
    },
  },
  {
    movie: {
      id: 'film-2',
      title: 'Aftersun',
      releaseYear: 2022,
      director: 'Charlotte Wells',
      runtimeMinutes: 102,
      posterUrl: 'https://images.unsplash.com/photo-1518676590629-3dcbd9c5a5c9?auto=format&fit=crop&w=800&q=80',
    },
    activity: {
      id: 'act-2',
      movieId: 'film-2',
      type: 'watch',
      watchedDate: '2026-11-26',
      loggedDate: '2026-11-26T21:15:00Z',
      rating: 5.0,
      reviewText: 'Memory filtered through miniDV tape and strobing lights. The final dance under pressure broke me completely.',
      isRewatch: true,
      like: true,
      source: 'letterboxd_csv',
    },
  },
  {
    movie: {
      id: 'film-3',
      title: 'Anatomy of a Fall',
      releaseYear: 2023,
      director: 'Justine Triet',
      runtimeMinutes: 151,
      posterUrl: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=800&q=80',
    },
    activity: {
      id: 'act-3',
      movieId: 'film-3',
      type: 'watch',
      watchedDate: '2026-11-23',
      loggedDate: '2026-11-23T23:00:00Z',
      rating: 4.5,
      reviewText: 'Tremendous courtroom interrogation where truth is impossible to disentangle from narrative construction.',
      isRewatch: false,
      like: true,
      source: 'letterboxd_csv',
    },
  },
  {
    movie: {
      id: 'film-4',
      title: 'Perfect Days',
      releaseYear: 2023,
      director: 'Wim Wenders',
      runtimeMinutes: 124,
      posterUrl: 'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?auto=format&fit=crop&w=800&q=80',
    },
    activity: {
      id: 'act-4',
      movieId: 'film-4',
      type: 'watch',
      watchedDate: '2026-11-20',
      loggedDate: '2026-11-20T20:45:00Z',
      rating: 4.5,
      reviewText: 'Kōji Yakusho giving a masterclass in serene dignity, analog cassettes, and light filtering through trees (komorebi).',
      isRewatch: false,
      like: true,
      source: 'letterboxd_csv',
    },
  },
  {
    movie: {
      id: 'film-5',
      title: 'Challengers',
      releaseYear: 2024,
      director: 'Luca Guadagnino',
      runtimeMinutes: 131,
      posterUrl: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=800&q=80',
    },
    activity: {
      id: 'act-5',
      movieId: 'film-5',
      type: 'watch',
      watchedDate: '2026-11-18',
      loggedDate: '2026-11-18T19:30:00Z',
      rating: 4.0,
      reviewText: 'Pure kinetic propulsive energy. Reznor & Ross synth score turning a tennis baseline into an opera.',
      isRewatch: false,
      like: true,
      source: 'letterboxd_csv',
    },
  },
];
