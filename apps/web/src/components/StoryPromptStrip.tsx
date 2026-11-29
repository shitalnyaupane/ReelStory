import React from 'react';
import type { FilmWithActivity } from '../data/mockFilms';
import { Sparkles, Star } from 'lucide-react';

interface StoryPromptStripProps {
  item: FilmWithActivity;
  onCreateStory: (item: FilmWithActivity) => void;
}

export function StoryPromptStrip({ item, onCreateStory }: StoryPromptStripProps) {
  const { movie, activity } = item;

  return (
    <section
      aria-label="Latest watch story prompt"
      className="w-full bg-surface border border-line rounded-md p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-300 hover:border-line/80 shadow-level0"
    >
      <div className="flex items-center gap-4 min-w-0">
        {/* Small thumbnail poster */}
        <div className="relative w-14 h-20 rounded-sm overflow-hidden bg-elev border border-white/10 shrink-0 shadow-sm">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={movie.posterUrl}
            alt={`Poster for ${movie.title} (${movie.releaseYear})`}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Content & Metadata */}
        <div className="flex flex-col min-w-0">
          <span className="font-body text-xs tracking-eyebrow uppercase text-accent font-medium mb-1">
            Watched 2 days ago
          </span>
          <div className="flex items-baseline gap-2 flex-wrap">
            <h3 className="font-display text-xl sm:text-2xl font-semibold text-text truncate">
              {movie.title}
            </h3>
            <span className="font-mono text-xs text-muted tracking-wide">
              {movie.releaseYear} • {movie.director}
            </span>
          </div>
          {activity.rating && (
            <div className="flex items-center gap-1.5 mt-1" aria-label={`Rating: ${activity.rating} out of 5 stars`}>
              <div className="flex text-accent" aria-hidden="true">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-3.5 h-3.5 ${
                      i < Math.floor(activity.rating!)
                        ? 'fill-accent text-accent'
                        : i < activity.rating!
                        ? 'fill-accent/50 text-accent'
                        : 'text-muted/30'
                    }`}
                  />
                ))}
              </div>
              <span className="font-mono text-xs text-accent font-medium">
                {activity.rating.toFixed(1)}
              </span>
              {activity.reviewText && (
                <span className="text-muted text-xs truncate max-w-[280px] sm:max-w-md hidden md:inline ml-2 italic">
                  &ldquo;{activity.reviewText}&rdquo;
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Primary Call to Action Button */}
      <div className="sm:self-center shrink-0">
        <button
          onClick={() => onCreateStory(item)}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-pill bg-accent hover:bg-accent-hover text-on-accent font-body font-semibold text-sm transition-all duration-200 shadow-accent focus-visible:outline-2 focus-visible:outline-accent active:scale-[0.98]"
        >
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          <span>Turn into Story</span>
        </button>
      </div>
    </section>
  );
}
