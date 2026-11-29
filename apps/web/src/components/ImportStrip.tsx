'use client';

import React, { useState } from 'react';
import { ArrowRight, Link2, UploadCloud } from 'lucide-react';

interface ImportStripProps {
  onImportUrl: (url: string) => void;
  onUploadCsv: () => void;
}

export function ImportStrip({ onImportUrl, onUploadCsv }: ImportStripProps) {
  const [url, setUrl] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (url.trim()) {
      onImportUrl(url.trim());
    }
  };

  return (
    <section
      aria-label="Letterboxd profile import"
      className="w-full rounded-md border border-dashed border-line bg-surface/30 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-6"
    >
      <div className="flex flex-col gap-1 max-w-md">
        <div className="flex items-center gap-2">
          <Link2 className="w-4 h-4 text-accent" aria-hidden="true" />
          <h3 className="font-display text-2xl font-medium text-text">
            Import Letterboxd Activity
          </h3>
        </div>
        <p className="text-muted text-sm leading-relaxed">
          Paste your public profile link or RSS feed. Or drop your official Letterboxd data export zip to load your entire viewing history offline.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <form onSubmit={handleSubmit} className="flex items-center gap-2 relative">
          <label htmlFor="letterboxd-url" className="sr-only">
            Letterboxd profile URL
          </label>
          <input
            id="letterboxd-url"
            type="url"
            placeholder="letterboxd.com/username/"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="w-full sm:w-64 px-4 py-2.5 rounded-pill bg-surface border border-line text-text placeholder:text-muted/60 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
          />
          <button
            type="submit"
            aria-label="Import from profile URL"
            className="px-4 py-2.5 rounded-pill bg-elev border border-line hover:border-muted text-text hover:text-accent font-medium text-sm inline-flex items-center gap-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-accent shrink-0"
          >
            <span>Import</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </form>

        <span className="text-muted/40 text-xs text-center hidden sm:inline" aria-hidden="true">
          or
        </span>

        <button
          type="button"
          onClick={onUploadCsv}
          className="px-4 py-2.5 rounded-pill bg-transparent border border-line hover:border-muted text-muted hover:text-text font-medium text-sm inline-flex items-center justify-center gap-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-accent"
        >
          <UploadCloud className="w-4 h-4" aria-hidden="true" />
          <span>Upload CSV</span>
        </button>
      </div>
    </section>
  );
}
