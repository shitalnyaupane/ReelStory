'use client';

import React, { useState, useMemo } from 'react';
import type { FilmWithActivity } from '@/data/mockFilms';
import type { Movie, StoryDocument } from '@reelstory/validation';
import type { TemplatePreset } from '@reelstory/ui-tokens';
import {
  buildSingleFilmDocument,
  buildTopFourStoryDocument,
  type SingleFilmLayout,
} from '@reelstory/templates';
import { renderStoryDocumentToSvg } from '@reelstory/renderer';
import { rasterizeSvgToBlob, downloadImageBlob } from '@reelstory/export';
import { tmdbPosterImageUrl } from '@reelstory/movie-providers';
import { Download, Loader2, Check } from 'lucide-react';

interface StoryCardPreviewProps {
  mode: 'single' | 'top4';
  singleFilm: FilmWithActivity;
  topFourFilms: Movie[];
  topFourTitle?: string;
  singleLayout: SingleFilmLayout;
  template: TemplatePreset;
}

export function StoryCardPreview({
  mode,
  singleFilm,
  topFourFilms,
  topFourTitle,
  singleLayout,
  template,
}: StoryCardPreviewProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [showSafeZones, setShowSafeZones] = useState(false);

  const templateKey = (
    template.id === 'film-stock'
      ? 'film-stock'
      : template.id === 'midnight'
      ? 'midnight'
      : template.id === 'poster-glow'
      ? 'poster-glow'
      : 'noir'
  ) as 'noir' | 'film-stock' | 'midnight' | 'poster-glow';

  const storyDoc: StoryDocument = useMemo(() => {
    if (mode === 'top4') {
      const top4Key = templateKey === 'poster-glow' ? 'midnight' : templateKey;
      return buildTopFourStoryDocument(topFourFilms, top4Key, {
        title: topFourTitle || 'TOP FOUR FAVORITES',
      });
    }

    return buildSingleFilmDocument(singleFilm.movie, singleFilm.activity, {
      layout: singleLayout,
      templateId: templateKey,
    });
  }, [mode, singleFilm, topFourFilms, topFourTitle, singleLayout, templateKey]);

  const svgString = useMemo(() => {
    return renderStoryDocumentToSvg(storyDoc, { showSafeZones });
  }, [storyDoc, showSafeZones]);

  const handleExport = async (format: 'png' | 'jpeg') => {
    setIsExporting(true);
    setDownloadSuccess(false);

    try {
      const exportDocument: StoryDocument = {
        ...storyDoc,
        elements: storyDoc.elements.map((element) => {
          if (element.type !== 'poster') return element;
          const posterPath = element.metadata?.posterPath;
          if (typeof posterPath !== 'string') return element;
          const originalUrl = tmdbPosterImageUrl(posterPath, 'export');
          return originalUrl ? { ...element, content: originalUrl } : element;
        }),
      };
      const exportSvg = renderStoryDocumentToSvg(exportDocument, { showSafeZones: false });
      const blob = await rasterizeSvgToBlob(exportSvg, {
        format,
        width: 1080,
        height: 1920,
        quality: 0.95,
      });

      const titleSlug = (
        mode === 'top4' ? 'top-four' : singleFilm.movie.title
      ).toLowerCase().replace(/[^a-z0-9]+/g, '-');

      const fileName = `${titleSlug}-reelstory.${format}`;
      downloadImageBlob(blob, fileName);
      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 3000);
    } catch (err) {
      console.error('Export failed:', err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="relative flex flex-col items-center gap-3">
      <div className="relative w-full max-w-[340px] aspect-[9/16] rounded-lg overflow-hidden border border-line shadow-level2 flex flex-col bg-bg">
        <div
          className="w-full h-full flex items-center justify-center pointer-events-none select-none"
          dangerouslySetInnerHTML={{ __html: svgString }}
        />

        <button
          type="button"
          onClick={() => setShowSafeZones((prev) => !prev)}
          className={`absolute bottom-3 right-3 px-2 py-1 rounded font-mono text-[9px] uppercase tracking-wider backdrop-blur-md transition-colors ${
            showSafeZones
              ? 'bg-red-500/30 text-red-300 border border-red-500/50'
              : 'bg-black/60 text-muted/70 hover:text-text border border-white/10'
          }`}
          title="Toggle Instagram Safe Zones (250px top & bottom)"
        >
          {showSafeZones ? 'Zones On' : 'Safe Zones'}
        </button>
      </div>

      <div className="w-full max-w-[340px] flex items-center justify-between gap-2">
        <span className="font-mono text-xs text-muted">
          1080 × 1920 • 9:16 Story
        </span>

        <button
          type="button"
          onClick={() => handleExport('png')}
          disabled={isExporting}
          className="px-3.5 py-1.5 rounded-pill bg-accent hover:bg-accent-hover text-on-accent font-semibold text-xs transition-all shadow-accent disabled:opacity-50 inline-flex items-center gap-1.5 focus-visible:outline-2 focus-visible:outline-accent active:scale-95"
          title="Download full 1080x1920 PNG for Instagram Story"
        >
          {isExporting ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Exporting...</span>
            </>
          ) : downloadSuccess ? (
            <>
              <Check className="w-3.5 h-3.5 text-on-accent" />
              <span>Saved!</span>
            </>
          ) : (
            <>
              <Download className="w-3.5 h-3.5" />
              <span>Export PNG</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
