import type { Movie, FilmActivity } from '@reelstory/validation';

export interface MergeResult {
  mergedMovies: Movie[];
  mergedActivities: FilmActivity[];
  newActivitiesCount: number;
  duplicateActivitiesSkipped: number;
}

export function mergeImportedLibrary(
  existingMovies: Movie[],
  existingActivities: FilmActivity[],
  incomingMovies: Movie[],
  incomingActivities: FilmActivity[]
): MergeResult {
  const movieMap = new Map<string, Movie>();
  existingMovies.forEach((m) => movieMap.set(m.id, { ...m }));

  // Merge movies, enriching metadata if missing
  for (const incMovie of incomingMovies) {
    if (!movieMap.has(incMovie.id)) {
      movieMap.set(incMovie.id, incMovie);
    } else {
      const existing = movieMap.get(incMovie.id)!;
      // Upgrade poster if existing is placeholder and incoming is real
      if (
        existing.posterUrl.includes('unsplash') &&
        incMovie.posterUrl &&
        !incMovie.posterUrl.includes('unsplash')
      ) {
        existing.posterUrl = incMovie.posterUrl;
      }
      if (!existing.letterboxdUri && incMovie.letterboxdUri) {
        existing.letterboxdUri = incMovie.letterboxdUri;
      }
      if (incMovie.director && !existing.director) {
        existing.director = incMovie.director;
      }
    }
  }

  // Deduplicate activities
  // An activity is considered identical if:
  // 1. Exact same ID, OR
  // 2. Same movieId AND same watchedDate AND same rating
  const activityFingerprints = new Set<string>();
  const mergedActivities: FilmActivity[] = [];

  for (const act of existingActivities) {
    const key = `${act.movieId}|${act.watchedDate || ''}|${act.rating ?? ''}`;
    activityFingerprints.add(key);
    activityFingerprints.add(act.id);
    mergedActivities.push(act);
  }

  let newActivitiesCount = 0;
  let duplicateActivitiesSkipped = 0;

  for (const incAct of incomingActivities) {
    const key = `${incAct.movieId}|${incAct.watchedDate || ''}|${incAct.rating ?? ''}`;
    if (activityFingerprints.has(incAct.id) || activityFingerprints.has(key)) {
      duplicateActivitiesSkipped++;
    } else {
      activityFingerprints.add(incAct.id);
      activityFingerprints.add(key);
      mergedActivities.push(incAct);
      newActivitiesCount++;
    }
  }

  // Sort activities newest watchedDate first
  mergedActivities.sort((a, b) => {
    const dateA = a.watchedDate || a.loggedDate;
    const dateB = b.watchedDate || b.loggedDate;
    return dateB.localeCompare(dateA);
  });

  return {
    mergedMovies: Array.from(movieMap.values()),
    mergedActivities,
    newActivitiesCount,
    duplicateActivitiesSkipped,
  };
}
