'use client';

import { useEffect, useState } from 'react';
import type { IStorageAdapter, StoryProject } from '@reelstory/storage';

interface SavedProjectsViewProps {
  storage: IStorageAdapter;
  storageReady: boolean;
  onOpen: (project: StoryProject) => void;
  onBack: () => void;
}

export function SavedProjectsView({
  storage,
  storageReady,
  onOpen,
  onBack,
}: SavedProjectsViewProps) {
  const [projects, setProjects] = useState<StoryProject[]>([]);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    let active = true;
    if (!storageReady) return;

    setState('loading');
    storage
      .getProjects()
      .then((items) => {
        if (!active) return;
        setProjects(items);
        setState('ready');
      })
      .catch(() => {
        if (active) setState('error');
      });

    return () => {
      active = false;
    };
  }, [storage, storageReady]);

  const handleDelete = async (id: string) => {
    try {
      await storage.deleteProject(id);
      setProjects((current) => current.filter((project) => project.id !== id));
    } catch {
      setState('error');
    }
  };

  return (
    <section className="flex flex-col gap-6" aria-labelledby="saved-projects-heading">
      <header className="border-b border-line pb-6">
        <button
          type="button"
          onClick={onBack}
          className="mb-3 min-h-11 text-sm text-muted hover:text-text"
        >
          Back to studio
        </button>
        <p className="text-sm text-accent">Local projects</p>
        <h1
          id="saved-projects-heading"
          className="font-display text-4xl font-medium text-text sm:text-5xl"
        >
          Your saved stories
        </h1>
      </header>

      {state === 'loading' && (
        <p role="status" className="border border-line p-5 text-sm text-muted">
          Loading saved stories…
        </p>
      )}
      {state === 'error' && (
        <p role="alert" className="border border-red-800 bg-red-950/30 p-5 text-sm text-red-100">
          Saved stories could not be loaded or updated. Check browser storage and try again.
        </p>
      )}
      {state === 'ready' && projects.length === 0 && (
        <div className="border border-line p-6">
          <h2 className="font-display text-2xl text-text">Nothing saved yet</h2>
          <p className="mt-2 text-sm text-muted">
            Open the editor and save a story to keep it on this device.
          </p>
          <button
            type="button"
            onClick={onBack}
            className="mt-4 min-h-11 border border-accent px-4 text-sm text-accent hover:bg-accent/10"
          >
            Return to the studio
          </button>
        </div>
      )}
      {state === 'ready' && projects.length > 0 && (
        <ul className="divide-y divide-line border-y border-line">
          {projects.map((project) => (
            <li
              key={project.id}
              className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <h2 className="truncate font-display text-2xl text-text">{project.title}</h2>
                <p className="mt-1 text-sm text-muted">
                  Updated {new Date(project.updatedAt).toLocaleString()}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  onClick={() => onOpen(project)}
                  className="min-h-11 border border-accent px-4 text-sm text-accent hover:bg-accent/10"
                >
                  Open story
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(project.id)}
                  className="min-h-11 border border-line px-4 text-sm text-muted hover:border-red-700 hover:text-red-200"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
