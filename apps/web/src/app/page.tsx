'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { SidebarRail } from '@/components/SidebarRail';
import { StoryPromptStrip } from '@/components/StoryPromptStrip';
import { ImportStrip } from '@/components/ImportStrip';
import { PosterCard } from '@/components/PosterCard';
import { TemplateCard } from '@/components/TemplateCard';
import { StoryCardPreview } from '@/components/StoryCardPreview';
import { ImportModal } from '@/components/ImportModal';
import { LibraryView } from '@/components/LibraryView';
import { mockRecentWatches, type FilmWithActivity } from '@/data/mockFilms';
import { storyTemplates, type TemplatePreset } from '@reelstory/ui-tokens';
import { IndexedDbStorageAdapter } from '@reelstory/storage';
import type { Movie, FilmActivity } from '@reelstory/validation';
import { Flame, Film, Sparkles, ShieldCheck } from 'lucide-react';

export default function HomePage() {
  const [activeTab, setActiveTab] = useState('home');
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Storage and Library State
  const storage = useMemo(() => new IndexedDbStorageAdapter(), []);
  const [movies, setMovies] = useState<Movie[]>(() => mockRecentWatches.map((w) => w.movie));
  const [activities, setActivities] = useState<FilmActivity[]>(() =>
    mockRecentWatches.map((w) => w.activity)
  );

  const [selectedFilm, setSelectedFilm] = useState<FilmWithActivity>(
    mockRecentWatches[0] || {
      movie: {
        id: 'film-1',
        title: 'Past Lives',
        releaseYear: 2023,
        posterUrl: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=800&q=80',
        genres: [],
      },
      activity: {
        id: 'act-1',
        movieId: 'film-1',
        type: 'watch',
        loggedDate: '2026-11-28',
        rating: 5.0,
        isRewatch: false,
        like: true,
        tags: [],
        source: 'letterboxd_rss',
      },
    }
  );

  const [selectedTemplate, setSelectedTemplate] = useState<TemplatePreset>(
    storyTemplates.noir || {
      id: 'noir',
      name: 'Noir',
      bestFor: 'Default, any poster',
      bg: '#0A0A0C',
      text: '#F2EFE8',
      accent: '#E6A94B',
      canvas: { width: 1080, height: 1920, aspectRatio: '9:16' },
    }
  );

  // Initialize and load from local IndexedDB
  useEffect(() => {
    async function loadStored() {
      try {
        await storage.init();
        const storedMovies = await storage.getMovies();
        const storedActivities = await storage.getActivities();

        if (storedMovies.length > 0 && storedActivities.length > 0) {
          setMovies(storedMovies);
          setActivities(storedActivities);

          // Find latest activity
          const latestAct = storedActivities[0];
          if (latestAct) {
            const correspondingMovie = storedMovies.find((m) => m.id === latestAct.movieId);
            if (correspondingMovie) {
              setSelectedFilm({ movie: correspondingMovie, activity: latestAct });
            }
          }
        } else {
          // Seed initial mock films into IndexedDB for immediate exploration
          const seedMovies = mockRecentWatches.map((w) => w.movie);
          const seedActivities = mockRecentWatches.map((w) => w.activity);
          await storage.saveMovies(seedMovies);
          await storage.saveActivities(seedActivities);
        }
      } catch (err) {
        console.warn('Storage initialization fallback:', err);
      }
    }
    loadStored();
  }, [storage]);

  const handleCreateStory = (item: FilmWithActivity) => {
    setSelectedFilm(item);
    setActiveTab('home');
    setStatusMessage(`Loaded "${item.movie.title}" into story studio.`);
    setTimeout(() => setStatusMessage(null), 3500);
  };

  const handleImportComplete = async (
    mergedMovies: Movie[],
    mergedActivities: FilmActivity[],
    summary: { newCount: number; skippedCount: number; source: string }
  ) => {
    setMovies(mergedMovies);
    setActivities(mergedActivities);

    // Save to local IndexedDB
    try {
      await storage.saveMovies(mergedMovies);
      await storage.saveActivities(mergedActivities);
    } catch (e) {
      console.warn('Failed to save to IndexedDB:', e);
    }

    if (mergedActivities[0]) {
      const topMovie = mergedMovies.find((m) => m.id === mergedActivities[0]?.movieId);
      if (topMovie) {
        setSelectedFilm({ movie: topMovie, activity: mergedActivities[0] });
      }
    }

    setStatusMessage(`Library updated: +${summary.newCount} activities from ${summary.source}`);
    setTimeout(() => setStatusMessage(null), 4000);
  };

  // Convert current activities into recent watches format
  const recentWatchesList: FilmWithActivity[] = useMemo(() => {
    const movieMap = new Map(movies.map((m) => [m.id, m]));
    const result: FilmWithActivity[] = [];
    const seenMovieIds = new Set<string>();

    for (const act of activities) {
      if (!seenMovieIds.has(act.movieId) && movieMap.has(act.movieId)) {
        seenMovieIds.add(act.movieId);
        result.push({ movie: movieMap.get(act.movieId)!, activity: act });
      }
      if (result.length >= 5) break;
    }
    return result;
  }, [movies, activities]);

  return (
    <div className="min-h-screen bg-bg text-text flex flex-col md:flex-row">
      {/* 76px Fixed Icon Navigation Rail */}
      <SidebarRail activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Main Content Area */}
      <div className="flex-1 md:pl-[76px] flex flex-col">
        <main className="w-full max-w-[1180px] mx-auto px-5 sm:px-8 md:px-10 py-10 sm:py-14 flex flex-col gap-12 sm:gap-14">
          {/* Status toast if active */}
          {statusMessage && (
            <div
              role="status"
              className="fixed top-6 right-6 z-50 bg-elev border border-accent text-text px-4 py-3 rounded-md shadow-accent text-sm flex items-center gap-2 animate-fade-in"
            >
              <Sparkles className="w-4 h-4 text-accent" aria-hidden="true" />
              <span>{statusMessage}</span>
            </div>
          )}

          {/* Conditional View Rendering: Library View vs Studio Home */}
          {activeTab === 'movies' ? (
            <LibraryView
              movies={movies}
              activities={activities}
              onSelectFilmForStory={handleCreateStory}
              onOpenImport={() => setIsImportModalOpen(true)}
            />
          ) : (
            <>
              {/* Hero Section */}
              <header className="relative pt-2 pb-4">
                {/* Ambient teal glow behind hero */}
                <div
                  className="absolute -top-12 -left-12 w-96 h-96 rounded-full bg-glow blur-[100px] pointer-events-none -z-10"
                  aria-hidden="true"
                />

                <div className="flex flex-col gap-4 max-w-3xl">
                  <span className="font-body text-xs tracking-eyebrow uppercase text-accent font-medium">
                    Independent Film Storytelling Studio
                  </span>

                  <h1 className="font-display text-[46px] sm:text-6xl md:text-[76px] font-medium leading-[0.96] tracking-[-0.02em] text-text">
                    Your movies.{' '}
                    <span className="italic text-accent font-normal">Your stories.</span>
                  </h1>

                  <p className="font-body text-muted text-base sm:text-lg max-w-xl leading-relaxed mt-2">
                    Transform your Letterboxd watches, reviews, and top four films into
                    cinematic Instagram stories. Local-first, completely free, without watermarks.
                  </p>

                  {/* Engagement stats row */}
                  <div className="flex items-center gap-6 sm:gap-8 pt-4 border-t border-line/60 mt-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <Flame className="w-4 h-4 text-accent" aria-hidden="true" />
                      <span className="font-mono text-sm font-semibold text-text">14 Days</span>
                      <span className="text-muted text-xs">Diary Streak</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Film className="w-4 h-4 text-muted" aria-hidden="true" />
                      <span className="font-mono text-sm font-semibold text-text">
                        {movies.length} Films
                      </span>
                      <span className="text-muted text-xs">In Library</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-muted" aria-hidden="true" />
                      <span className="font-mono text-sm font-semibold text-text">100% Local</span>
                      <span className="text-muted text-xs">IndexedDB Storage</span>
                    </div>
                  </div>
                </div>
              </header>

              {/* Story Prompt Strip (Main engagement hook for latest watch) */}
              {recentWatchesList[0] && (
                <StoryPromptStrip
                  item={recentWatchesList[0]}
                  onCreateStory={handleCreateStory}
                />
              )}

              {/* Interactive Live Studio Preview & Template Selector */}
              <section
                aria-labelledby="story-studio-heading"
                className="w-full bg-surface/50 border border-line rounded-lg p-6 sm:p-8 flex flex-col lg:flex-row gap-10 items-center justify-between"
              >
                <div className="flex-1 flex flex-col gap-6 w-full">
                  <div>
                    <span className="font-body text-xs tracking-eyebrow uppercase text-accent font-medium mb-1 block">
                      Interactive Preview
                    </span>
                    <h2 id="story-studio-heading" className="font-display text-3xl font-medium text-text">
                      Choose a Design Direction
                    </h2>
                    <p className="text-muted text-sm mt-1">
                      Select a template to instantly art-direct your story card for{' '}
                      <strong className="text-text font-medium">{selectedFilm.movie.title}</strong>.
                    </p>
                  </div>

                  {/* 4 Story Templates from DESIGN.md */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {Object.values(storyTemplates).map((template) => (
                      <TemplateCard
                        key={template.id}
                        template={template}
                        isSelected={selectedTemplate.id === template.id}
                        onSelect={(tmpl) => setSelectedTemplate(tmpl)}
                      />
                    ))}
                  </div>

                  <div className="pt-2 flex items-center justify-between">
                    <span className="font-mono text-xs text-muted">
                      Active Preset: <span className="text-text font-medium">{selectedTemplate.name}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCreateStory(selectedFilm)}
                      className="px-5 py-2.5 rounded-pill bg-accent hover:bg-accent-hover text-on-accent text-sm font-semibold shadow-accent transition-all focus-visible:outline-2 focus-visible:outline-accent"
                    >
                      Open Full Studio Editor
                    </button>
                  </div>
                </div>

                {/* Right: Live Story Card Output Preview */}
                <div className="shrink-0 w-full lg:w-auto flex justify-center">
                  <StoryCardPreview
                    item={selectedFilm}
                    template={selectedTemplate}
                  />
                </div>
              </section>

              {/* Recent Watches Grid */}
              <section aria-labelledby="recent-watches-heading" className="flex flex-col gap-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 id="recent-watches-heading" className="font-display text-3xl font-medium text-text">
                      Recent Diary Watches
                    </h2>
                    <p className="text-muted text-sm mt-0.5">
                      Pick any film from your recent activity to compose a fresh story card.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('movies')}
                    className="text-xs font-mono text-muted hover:text-accent transition-colors hidden sm:block tracking-wide uppercase"
                  >
                    View all {movies.length} films &rarr;
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 sm:gap-5">
                  {recentWatchesList.map((item) => (
                    <PosterCard
                      key={item.movie.id}
                      item={item}
                      onSelect={handleCreateStory}
                    />
                  ))}
                </div>
              </section>

              {/* Letterboxd Import Strip */}
              <ImportStrip
                onImportUrl={() => setIsImportModalOpen(true)}
                onUploadCsv={() => setIsImportModalOpen(true)}
              />
            </>
          )}
        </main>
      </div>

      {/* First-Class Dual Import Modal */}
      <ImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        existingMovies={movies}
        existingActivities={activities}
        onImportComplete={handleImportComplete}
      />
    </div>
  );
}
