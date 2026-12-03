'use client';

import { storyTemplates, type TemplatePreset } from '@reelstory/ui-tokens';

interface TemplateGalleryViewProps {
  selectedTemplateId: string;
  onSelect: (template: TemplatePreset) => void;
  onBack: () => void;
}

export function TemplateGalleryView({
  selectedTemplateId,
  onSelect,
  onBack,
}: TemplateGalleryViewProps) {
  return (
    <section className="flex flex-col gap-8" aria-labelledby="template-gallery-heading">
      <header className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="mb-3 min-h-11 text-sm text-muted hover:text-text"
          >
            Back to studio
          </button>
          <p className="text-sm text-accent">Template library</p>
          <h1
            id="template-gallery-heading"
            className="font-display text-4xl font-medium text-text sm:text-5xl"
          >
            Find a frame for the film.
          </h1>
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Object.values(storyTemplates).map((template) => (
          <article key={template.id} className="flex min-w-0 flex-col border border-line bg-surface">
            <div
              className="flex aspect-[4/3] flex-col justify-between p-5"
              style={{ backgroundColor: template.bg, color: template.text }}
            >
              <div className="flex items-start justify-between gap-3">
                <span className="font-mono text-xs">{template.name}</span>
                <span aria-hidden="true" className="h-5 w-5 rounded-full border border-white/30"
                  style={{ backgroundColor: template.accent }}
                />
              </div>
              <div>
                <p className="font-display text-2xl">[Poster artwork]</p>
                <p className="mt-1 font-mono text-xs">[Film title]</p>
              </div>
              <span className="font-mono text-xs opacity-80">9:16 · 1080 × 1920</span>
            </div>
            <div className="flex flex-1 flex-col items-start gap-4 p-4">
              <div>
                <h2 className="font-display text-2xl text-text">{template.name}</h2>
                <p className="mt-1 text-sm text-muted">{template.bestFor}</p>
              </div>
              <button
                type="button"
                onClick={() => onSelect(template)}
                aria-pressed={selectedTemplateId === template.id}
                className="mt-auto min-h-11 w-full border border-accent px-4 text-sm font-medium text-accent hover:bg-accent/10"
              >
                {selectedTemplateId === template.id ? 'Selected · Edit story' : 'Use this template'}
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
