import React from 'react';
import type { FilmWithActivity } from '../data/mockFilms';
import { Star, Sparkles } from 'lucide-react';

interface PosterCardProps {
  item: FilmWithActivity;
  onSelect: (item: FilmWithActivity) => void;
}

export function PosterCard({ item, onSelect }: PosterCardProps) {
  const { movie, activity } = item;

  return (
    <article
      onClick={() => onSelect(item)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(item);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`Select ${movie.title} (${movie.releaseYear}) to design story`}
      className="group relative flex flex-col cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-accent rounded-sm"
    >
      {/* 2:3 Aspect ratio poster container */}
      <div className="relative aspect-[2/3] w-full rounded-sm overflow-hidden bg-surface border border-white/10 shadow-level0 transition-all duration-300 ease-out group-hover:-translate-y-1.5 group-hover:shadow-level1">
        {/* Poster Image */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={movie.posterUrl}
          alt={`Poster for ${movie.title} (${movie.releaseYear})`}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          loading="lazy"
        />

        {/* Subtle vignette border inside */}
        <div className="absolute inset-0 ring-1 ring-inset ring-white/10 rounded-sm pointer-events-none" />

        {/* Hover overlay with 'Create story' in accent */}
        <div className="absolute inset-0 bg-gradient-to-t from-bg/95 via-bg/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3">
          <div className="flex items-center gap-1.5 text-accent font-body font-semibold text-xs tracking-wider uppercase">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Create story</span>
          </div>
        </div>
      </div>

      {/* Poster metadata info */}
      <div className="mt-2.5 flex flex-col gap-0.5">
        <h4 className="font-body font-medium text-sm text-text truncate group-hover:text-accent transition-colors">
          {movie.title}
        </h4>
        <div className="flex items-center justify-between text-xs font-mono text-muted">
          <span>{movie.releaseYear}</span>
          {activity.rating && (
            <div className="flex items-center gap-1 text-accent font-medium">
              <Star className="w-3 h-3 fill-accent" aria-hidden="true" />
              <span>{activity.rating.toFixed(1)}</span>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
