import React from 'react';
import type { FilmWithActivity } from '../data/mockFilms';
import type { TemplatePreset } from '@reelstory/ui-tokens';
import { Star } from 'lucide-react';

interface StoryCardPreviewProps {
  item: FilmWithActivity;
  template: TemplatePreset;
}

export function StoryCardPreview({ item, template }: StoryCardPreviewProps) {
  const { movie, activity } = item;

  return (
    <div className="relative flex flex-col items-center">
      {/* 9:16 Canvas representation */}
      <div
        className="relative w-full max-w-[340px] aspect-[9/16] rounded-lg overflow-hidden border border-line shadow-level2 flex flex-col justify-between p-6 transition-all duration-500 select-none"
        style={{
          backgroundColor: template.bg,
          color: template.text,
        }}
      >
        {/* Subtle noise grain simulation */}
        <div
          className="absolute inset-0 opacity-[0.04] pointer-events-none mix-blend-overlay bg-repeat"
          style={{
            backgroundImage: `radial-gradient(circle at 50% 50%, ${template.text} 1px, transparent 1px)`,
            backgroundSize: '8px 8px',
          }}
          aria-hidden="true"
        />

        {/* Top safe zone (250px on full canvas, scaled) */}
        <div className="pt-2 flex items-center justify-between z-10 w-full opacity-60">
          <span className="font-mono text-[9px] tracking-storymeta uppercase">
            Letterboxd Diary
          </span>
          <span className="font-mono text-[9px] tracking-storymeta uppercase">
            {activity.watchedDate ? activity.watchedDate.replace(/-/g, '.') : '2026.11'}
          </span>
        </div>

        {/* Center: Poster (62% width centered) */}
        <div className="flex flex-col items-center my-auto z-10 w-full">
          <div className="w-[62%] aspect-[2/3] rounded-[8px] overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.65)] border border-white/10 shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={movie.posterUrl}
              alt={`Poster for ${movie.title}`}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Title in Cormorant Garamond 600 */}
          <h2
            className="font-display font-semibold text-2xl sm:text-3xl text-center mt-5 leading-tight tracking-tight px-2"
            style={{ color: template.text }}
          >
            {movie.title}
          </h2>

          {/* Year and runtime in small caps with wide tracking */}
          <div className="font-mono text-[10px] tracking-storymeta uppercase mt-1.5 opacity-75">
            {movie.releaseYear} • {movie.runtimeMinutes ? `${movie.runtimeMinutes} MIN` : movie.director}
          </div>

          {/* Rating stars in template accent */}
          {activity.rating && (
            <div className="flex items-center gap-1 mt-3" aria-label={`Rating: ${activity.rating} stars`}>
              <div className="flex" style={{ color: template.accent }} aria-hidden="true">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className="w-3.5 h-3.5 fill-current"
                    style={{
                      opacity: i < Math.floor(activity.rating!) ? 1 : 0.25,
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Review quote in Inter italic, max 3 lines, truncated */}
          {activity.reviewText && (
            <p className="font-body italic text-xs leading-relaxed text-center mt-3.5 px-3 line-clamp-3 opacity-85">
              &ldquo;{activity.reviewText}&rdquo;
            </p>
          )}
        </div>

        {/* Bottom safe zone & Footer mark */}
        <div className="pb-2 text-center z-10">
          <span className="font-mono text-[9px] tracking-[0.3em] uppercase opacity-60">
            ReelStory
          </span>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2 text-muted text-xs font-mono">
        <span className="w-2 h-2 rounded-full bg-accent" />
        <span>1080 × 1920 • 9:16 Story Output</span>
      </div>
    </div>
  );
}
