'use client';

import React, { useState, useRef } from 'react';
import {
  X,
  Link2,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowRight,
  Info,
} from 'lucide-react';
import {
  normalizeLetterboxdInput,
  parseLetterboxdRss,
  parseLetterboxdExport,
  mergeImportedLibrary,
} from '@reelstory/profile-import';
import type { Movie, FilmActivity } from '@reelstory/validation';

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  existingMovies: Movie[];
  existingActivities: FilmActivity[];
  onImportComplete: (
    mergedMovies: Movie[],
    mergedActivities: FilmActivity[],
    summary: { newCount: number; skippedCount: number; source: string }
  ) => void;
}

export function ImportModal({
  isOpen,
  onClose,
  existingMovies,
  existingActivities,
  onImportComplete,
}: ImportModalProps) {
  const [activeTab, setActiveTab] = useState<'rss' | 'csv'>('rss');
  const [profileInput, setProfileInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleRssSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileInput.trim()) return;

    setIsLoading(true);
    setError(null);
    setSuccessInfo(null);

    try {
      const normalized = normalizeLetterboxdInput(profileInput);

      // Fetch through our safe Next.js route
      const res = await fetch(
        `/api/letterboxd-rss?username=${encodeURIComponent(normalized.username)}`
      );

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(
          errJson.error || `Unable to fetch Letterboxd feed for "${normalized.username}".`
        );
      }

      const xmlText = await res.text();
      const parsed = parseLetterboxdRss(xmlText, normalized.username);

      if (parsed.activities.length === 0) {
        throw new Error(
          `No recent movie activity found in @${normalized.username}'s public feed.`
        );
      }

      const merged = mergeImportedLibrary(
        existingMovies,
        existingActivities,
        parsed.movies,
        parsed.activities
      );

      setSuccessInfo(
        `Imported ${parsed.totalParsed} recent items from @${normalized.username} (${merged.newActivitiesCount} new added, ${merged.duplicateActivitiesSkipped} already in library).`
      );

      onImportComplete(merged.mergedMovies, merged.mergedActivities, {
        newCount: merged.newActivitiesCount,
        skippedCount: merged.duplicateActivitiesSkipped,
        source: `@${normalized.username} (Letterboxd RSS)`,
      });

      setTimeout(() => {
        onClose();
        setSuccessInfo(null);
      }, 2200);
    } catch (err: any) {
      setError(err.message || 'Failed to import Letterboxd profile.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    setError(null);
    setSuccessInfo(null);

    try {
      let parsed;
      if (file.name.endsWith('.zip')) {
        const arrayBuffer = await file.arrayBuffer();
        parsed = parseLetterboxdExport(file.name, new Uint8Array(arrayBuffer));
      } else {
        const text = await file.text();
        parsed = parseLetterboxdExport(file.name, text);
      }

      if (parsed.activities.length === 0) {
        throw new Error('No valid movie activities found in the uploaded file.');
      }

      const merged = mergeImportedLibrary(
        existingMovies,
        existingActivities,
        parsed.movies,
        parsed.activities
      );

      setSuccessInfo(
        `Processed ${file.name}: ${parsed.totalParsed} activities parsed (${merged.newActivitiesCount} new added, ${merged.duplicateActivitiesSkipped} duplicates skipped).`
      );

      onImportComplete(merged.mergedMovies, merged.mergedActivities, {
        newCount: merged.newActivitiesCount,
        skippedCount: merged.duplicateActivitiesSkipped,
        source: file.name,
      });

      setTimeout(() => {
        onClose();
        setSuccessInfo(null);
      }, 2200);
    } catch (err: any) {
      setError(err.message || 'Failed to parse Letterboxd export file.');
    } finally {
      setIsLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl bg-surface border border-line rounded-lg p-6 sm:p-8 shadow-level2 flex flex-col gap-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute top-5 right-5 p-2 rounded-sm text-muted hover:text-text hover:bg-elev transition-colors focus-visible:outline-2 focus-visible:outline-accent"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div>
          <span className="font-body text-xs tracking-eyebrow uppercase text-accent font-medium mb-1 block">
            Import Movie Library
          </span>
          <h2 id="import-dialog-title" className="font-display text-3xl font-semibold text-text">
            Add Letterboxd Activity
          </h2>
          <p className="text-muted text-sm mt-1">
            Choose your preferred import method. Both feed into your unified private local library.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-line gap-4">
          <button
            type="button"
            onClick={() => {
              setActiveTab('rss');
              setError(null);
            }}
            className={`pb-3 font-body font-medium text-sm transition-colors border-b-2 -mb-px flex items-center gap-2 ${
              activeTab === 'rss'
                ? 'border-accent text-accent'
                : 'border-transparent text-muted hover:text-text'
            }`}
          >
            <Link2 className="w-4 h-4" />
            <span>Profile URL / Username (Quick)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('csv');
              setError(null);
            }}
            className={`pb-3 font-body font-medium text-sm transition-colors border-b-2 -mb-px flex items-center gap-2 ${
              activeTab === 'csv'
                ? 'border-accent text-accent'
                : 'border-transparent text-muted hover:text-text'
            }`}
          >
            <UploadCloud className="w-4 h-4" />
            <span>CSV / ZIP Export (Full History)</span>
          </button>
        </div>

        {/* Tab 1: Profile URL / Username Import (RSS) */}
        {activeTab === 'rss' && (
          <div className="flex flex-col gap-4">
            <div className="bg-elev/60 border border-line rounded-md p-3.5 flex items-start gap-3 text-xs text-muted leading-relaxed">
              <Info className="w-4 h-4 text-accent shrink-0 mt-0.5" />
              <span>
                <strong>Quick Sync:</strong> Imports your most recent ~50 watches, ratings, and reviews from your public Letterboxd RSS feed without needing a file export.
              </span>
            </div>

            <form onSubmit={handleRssSubmit} className="flex flex-col gap-3">
              <label htmlFor="modal-profile-input" className="text-xs font-mono uppercase tracking-wider text-muted">
                Letterboxd Profile URL or Username
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="modal-profile-input"
                  type="text"
                  placeholder="letterboxd.com/username/ or username"
                  value={profileInput}
                  onChange={(e) => setProfileInput(e.target.value)}
                  disabled={isLoading}
                  className="flex-1 px-4 py-3 rounded-pill bg-elev border border-line text-text placeholder:text-muted/50 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
                />
                <button
                  type="submit"
                  disabled={isLoading || !profileInput.trim()}
                  className="px-6 py-3 rounded-pill bg-accent hover:bg-accent-hover text-on-accent font-semibold text-sm transition-all shadow-accent disabled:opacity-50 inline-flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-accent"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Fetching...</span>
                    </>
                  ) : (
                    <>
                      <span>Import</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Tab 2: CSV / ZIP Upload */}
        {activeTab === 'csv' && (
          <div className="flex flex-col gap-4">
            <div className="bg-elev/60 border border-line rounded-md p-3.5 flex items-start gap-3 text-xs text-muted leading-relaxed">
              <Info className="w-4 h-4 text-accent shrink-0 mt-0.5" />
              <span>
                <strong>Full History:</strong> Download your export data from{' '}
                <a
                  href="https://letterboxd.com/settings/data/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-accent hover:underline font-medium"
                >
                  letterboxd.com/settings/data/
                </a>
                . Upload the complete ZIP or individual <code>diary.csv</code> / <code>ratings.csv</code> for your full lifetime diary.
              </span>
            </div>

            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-line hover:border-accent rounded-md p-8 flex flex-col items-center justify-center gap-3 cursor-pointer bg-elev/30 hover:bg-elev/60 transition-colors text-center group"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.zip"
                onChange={handleFileUpload}
                className="hidden"
                disabled={isLoading}
              />
              <div className="w-12 h-12 rounded-full bg-surface border border-line flex items-center justify-center group-hover:scale-110 transition-transform text-accent">
                {isLoading ? (
                  <Loader2 className="w-6 h-6 animate-spin" />
                ) : (
                  <UploadCloud className="w-6 h-6" />
                )}
              </div>
              <div>
                <p className="font-body font-medium text-sm text-text">
                  Click or drag and drop your Letterboxd export
                </p>
                <p className="font-mono text-xs text-muted mt-1">
                  Supports .zip, diary.csv, watched.csv, ratings.csv, reviews.csv
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Status & Alerts */}
        {error && (
          <div className="bg-error/10 border border-error/30 text-error rounded-md p-3.5 flex items-start gap-2.5 text-xs animate-fade-in">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {successInfo && (
          <div className="bg-success/10 border border-success/30 text-success rounded-md p-3.5 flex items-start gap-2.5 text-xs animate-fade-in">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{successInfo}</span>
          </div>
        )}
      </div>
    </div>
  );
}
