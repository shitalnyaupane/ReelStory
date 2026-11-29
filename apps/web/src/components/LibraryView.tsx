'use client';

import React, { useState, useMemo } from 'react';
import type { Movie, FilmActivity } from '@reelstory/validation';
import type { FilmWithActivity } from '@/data/mockFilms';
import {
  Search,
  SlidersHorizontal,
  Star,
  Sparkles,
  Calendar,
  History,
  Heart,
  MessageSquare,
  Eye,
  Film,
} from 'lucide-react';

interface LibraryViewProps {
  movies: Movie[];
  activities: FilmActivity[];
  onSelectFilmForStory: (item: FilmWithActivity) => void;
  onOpenImport: () => void;
}

export function LibraryView({
  movies,
  activities,
  onSelectFilmForStory,
  onOpenImport,
}: LibraryViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<
    'all' | 'watched' | 'reviewed' | 'liked'
  >('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'rating' | 'title'>('newest');
  const [selectedMovieForHistory, setSelectedMovieForHistory] = useState<Movie | null>(null);

  // Group activities by movieId
  const activitiesByMovieId = useMemo(() => {
    const map = new Map<string, FilmActivity[]>();
    for (const act of activities) {
      if (!map.has(act.movieId)) {
        map.set(act.movieId, []);
      }
      map.get(act.movieId)!.push(act);
    }
    // Sort activities for each movie newest watched first
    map.forEach((list) => {
      list.sort((a, b) => (b.watchedDate || b.loggedDate).localeCompare(a.watchedDate || a.loggedDate));
    });
    return map;
  }, [activities]);

  // Filtered and sorted movie list
  const filteredMovies = useMemo(() => {
    return movies.filter((movie) => {
      const movieActs = activitiesByMovieId.get(movie.id) || [];

      // Category filter
      if (selectedCategory === 'reviewed') {
        const hasReview = movieActs.some((a) => Boolean(a.reviewText && a.reviewText.trim().length > 0));
        if (!hasReview) return false;
      } else if (selectedCategory === 'liked') {
        const hasLike = movieActs.some((a) => a.like);
        if (!hasLike) return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = movie.title.toLowerCase().includes(q);
        const matchesYear = movie.releaseYear.toString().includes(q);
        const matchesDirector = movie.director?.toLowerCase().includes(q);
        if (!matchesTitle && !matchesYear && !matchesDirector) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => {
      const actsA = activitiesByMovieId.get(a.id) || [];
      const actsB = activitiesByMovieId.get(b.id) || [];
      const latestA = actsA[0]?.watchedDate || actsA[0]?.loggedDate || '';
      const latestB = actsB[0]?.watchedDate || actsB[0]?.loggedDate || '';
      const ratingA = actsA[0]?.rating || 0;
      const ratingB = actsB[0]?.rating || 0;

      if (sortBy === 'newest') return latestB.localeCompare(latestA);
      if (sortBy === 'oldest') return latestA.localeCompare(latestB);
      if (sortBy === 'rating') return ratingB - ratingA;
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      return 0;
    });
  }, [movies, activitiesByMovieId, selectedCategory, searchQuery, sortBy]);

  return (
    <div className="w-full flex flex-col gap-8 animate-fade-in">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <span className="font-body text-xs tracking-eyebrow uppercase text-accent font-medium mb-1 block">
            Movie Activity Library
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-text">
            Film Archive
          </h1>
          <p className="text-muted text-sm mt-1">
            Browse and filter {movies.length} films across {activities.length} total logged viewings.
          </p>
        </div>

        <button
          onClick={onOpenImport}
          className="self-start md:self-auto px-5 py-2.5 rounded-pill bg-elev border border-line hover:border-accent text-text hover:text-accent text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-accent inline-flex items-center gap-2"
        >
          <Film className="w-4 h-4" />
          <span>Import More Films</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between">
        {/* Category tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          {(
            [
              { id: 'all', label: `All (${movies.length})`, icon: Eye },
              { id: 'watched', label: 'Watched', icon: Film },
              { id: 'reviewed', label: 'Reviewed', icon: MessageSquare },
              { id: 'liked', label: 'Liked', icon: Heart },
            ] as const
          ).map((cat) => {
            const Icon = cat.icon;
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-1.5 rounded-pill text-xs font-medium transition-all inline-flex items-center gap-1.5 focus-visible:outline-2 focus-visible:outline-accent whitespace-nowrap ${
                  isActive
                    ? 'bg-accent text-on-accent font-semibold shadow-sm'
                    : 'bg-surface border border-line text-muted hover:text-text hover:border-line/80'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Search & Sort */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search title, year, director..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-pill bg-surface border border-line text-text placeholder:text-muted/60 text-xs focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </div>

          <div className="flex items-center gap-1 bg-surface border border-line rounded-pill px-3 py-1.5 text-xs text-muted shrink-0">
            <SlidersHorizontal className="w-3.5 h-3.5 text-accent" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-transparent text-text text-xs focus:outline-none cursor-pointer"
            >
              <option value="newest" className="bg-surface text-text">Newest Watched</option>
              <option value="oldest" className="bg-surface text-text">Oldest Watched</option>
              <option value="rating" className="bg-surface text-text">Highest Rated</option>
              <option value="title" className="bg-surface text-text">Title (A-Z)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Movie Grid */}
      {filteredMovies.length === 0 ? (
        <div className="py-20 text-center flex flex-col items-center justify-center border border-dashed border-line rounded-md">
          <Film className="w-10 h-10 text-muted/40 mb-3" />
          <h3 className="font-display text-2xl font-medium text-text">No movies found</h3>
          <p className="text-muted text-sm mt-1">Try adjusting your search query or category filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
          {filteredMovies.map((movie) => {
            const movieActs = activitiesByMovieId.get(movie.id) || [];
            const latestAct = movieActs[0] || {
              id: `act-${movie.id}`,
              movieId: movie.id,
              type: 'watch' as const,
              loggedDate: new Date().toISOString(),
              isRewatch: false,
              like: false,
              tags: [],
              source: 'manual' as const,
            };
            const watchCount = movieActs.length;

            return (
              <article
                key={movie.id}
                className="group relative flex flex-col bg-surface border border-line rounded-md p-2.5 transition-all duration-300 hover:border-accent hover:-translate-y-1 shadow-level0 hover:shadow-level1"
              >
                {/* Poster container */}
                <div className="relative aspect-[2/3] w-full rounded-sm overflow-hidden bg-elev border border-white/10 shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={movie.posterUrl}
                    alt={`Poster for ${movie.title} (${movie.releaseYear})`}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />

                  {/* Multiple watches badge */}
                  {watchCount > 1 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedMovieForHistory(movie);
                      }}
                      title={`Watched ${watchCount} times. View history.`}
                      className="absolute top-2 right-2 px-2 py-0.5 rounded-pill bg-elev/90 border border-line text-accent font-mono text-[10px] font-semibold flex items-center gap-1 backdrop-blur-sm hover:scale-105 transition-transform"
                    >
                      <History className="w-3 h-3" />
                      <span>{watchCount}×</span>
                    </button>
                  )}

                  {/* Hover overlay with Create Story CTA */}
                  <div className="absolute inset-0 bg-gradient-to-t from-bg/95 via-bg/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3">
                    <button
                      type="button"
                      onClick={() => onSelectFilmForStory({ movie, activity: latestAct })}
                      className="w-full py-2 rounded-pill bg-accent hover:bg-accent-hover text-on-accent font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-accent"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Create Story</span>
                    </button>
                  </div>
                </div>

                {/* Info & Metadata */}
                <div className="mt-2.5 flex flex-col gap-1 px-1">
                  <h4 className="font-body font-medium text-sm text-text truncate group-hover:text-accent transition-colors">
                    {movie.title}
                  </h4>
                  <div className="flex items-center justify-between text-xs font-mono text-muted">
                    <span>{movie.releaseYear}</span>
                    {latestAct.rating && (
                      <div className="flex items-center gap-1 text-accent font-medium">
                        <Star className="w-3 h-3 fill-accent" />
                        <span>{latestAct.rating.toFixed(1)}</span>
                      </div>
                    )}
                  </div>
                  {latestAct.watchedDate && (
                    <span className="font-mono text-[10px] text-muted/70 flex items-center gap-1">
                      <Calendar className="w-2.5 h-2.5" />
                      <span>{latestAct.watchedDate}</span>
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Multiple Watch History Modal Drawer */}
      {selectedMovieForHistory && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in"
          onClick={() => setSelectedMovieForHistory(null)}
        >
          <div
            className="relative w-full max-w-lg bg-surface border border-line rounded-lg p-6 shadow-level2 flex flex-col gap-5 max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="font-body text-xs tracking-eyebrow uppercase text-accent font-medium">
                  Viewing History
                </span>
                <h3 className="font-display text-2xl font-semibold text-text">
                  {selectedMovieForHistory.title} ({selectedMovieForHistory.releaseYear})
                </h3>
                <p className="text-muted text-xs mt-0.5">
                  Preserving all separate viewings and personal diary notes.
                </p>
              </div>
              <button
                onClick={() => setSelectedMovieForHistory(null)}
                className="p-1.5 rounded-sm text-muted hover:text-text hover:bg-elev"
              >
                ✕
              </button>
            </div>

            <div className="flex flex-col gap-3">
              {(activitiesByMovieId.get(selectedMovieForHistory.id) || []).map((act, idx) => (
                <div
                  key={act.id}
                  className="bg-elev/60 border border-line rounded-md p-4 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-text font-semibold flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-accent" />
                      <span>{act.watchedDate || act.loggedDate.slice(0, 10)}</span>
                      {act.isRewatch && (
                        <span className="text-[10px] text-accent px-1.5 py-0.2 rounded bg-accent/15">
                          Rewatch
                        </span>
                      )}
                    </span>
                    {act.rating && (
                      <div className="flex items-center gap-1 text-accent font-mono text-xs font-semibold">
                        <Star className="w-3 h-3 fill-accent" />
                        <span>{act.rating.toFixed(1)}</span>
                      </div>
                    )}
                  </div>
                  {act.reviewText && (
                    <p className="text-xs text-muted italic leading-relaxed bg-surface/50 p-2.5 rounded border border-line/40">
                      &ldquo;{act.reviewText}&rdquo;
                    </p>
                  )}
                  <div className="flex items-center justify-between pt-1">
                    <span className="font-mono text-[10px] text-muted/60 uppercase">
                      Source: {act.source}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectFilmForStory({ movie: selectedMovieForHistory, activity: act });
                        setSelectedMovieForHistory(null);
                      }}
                      className="px-3 py-1 rounded-pill bg-accent hover:bg-accent-hover text-on-accent text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>Use this watch</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
