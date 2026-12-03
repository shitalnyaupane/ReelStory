'use client';

import { useEffect, useMemo, useReducer, useState } from 'react';
import {
  buildSingleFilmDocument,
  buildTopFourStoryDocument,
  type SingleFilmLayout,
} from '@reelstory/templates';
import { renderStoryDocumentToSvg } from '@reelstory/renderer';
import { downloadImageBlob, rasterizeSvgToBlob } from '@reelstory/export';
import type { StoryProject, IStorageAdapter } from '@reelstory/storage';
import type { StoryDocument, StoryElement } from '@reelstory/validation';
import type { FilmWithActivity } from '@/data/mockFilms';
import type { Movie } from '@reelstory/validation';
import { storyTemplates } from '@reelstory/ui-tokens';
import { tmdbPosterImageUrl } from '@reelstory/movie-providers';

interface StoryEditorProps {
  film: FilmWithActivity;
  mode: 'single' | 'top4';
  topFourFilms: Movie[];
  topFourTitle: string;
  singleLayout: SingleFilmLayout;
  templateId: string;
  storage: IStorageAdapter;
  storageReady: boolean;
  initialProject: StoryProject | null;
  onBack: () => void;
}

interface HistoryState {
  past: StoryDocument[];
  present: StoryDocument;
  future: StoryDocument[];
  lastGroup: string | null;
}

type HistoryAction =
  | { type: 'update'; document: StoryDocument; group: string }
  | { type: 'undo' }
  | { type: 'redo' }
  | { type: 'replace'; document: StoryDocument };

function historyReducer(state: HistoryState, action: HistoryAction): HistoryState {
  if (action.type === 'undo') {
    if (state.past.length === 0) return state;
    const previous = state.past[state.past.length - 1];
    if (!previous) return state;
    return {
      past: state.past.slice(0, -1),
      present: previous,
      future: [state.present, ...state.future],
      lastGroup: null,
    };
  }

  if (action.type === 'redo') {
    if (state.future.length === 0) return state;
    const next = state.future[0];
    if (!next) return state;
    return {
      past: [...state.past, state.present].slice(-50),
      present: next,
      future: state.future.slice(1),
      lastGroup: null,
    };
  }

  if (action.type === 'replace') {
    return { past: [], present: action.document, future: [], lastGroup: null };
  }

  const past =
    state.lastGroup === action.group
      ? state.past
      : [...state.past, state.present].slice(-50);

  return {
    past,
    present: action.document,
    future: [],
    lastGroup: action.group,
  };
}

function createDocument(props: StoryEditorProps): StoryDocument {
  if (props.initialProject) return props.initialProject.document;

  if (props.mode === 'top4') {
    const templateId = props.templateId === 'poster-glow' ? 'midnight' : props.templateId;
    const document = buildTopFourStoryDocument(
      props.topFourFilms,
      templateId === 'film-stock' ? 'film-stock' : templateId === 'midnight' ? 'midnight' : 'noir',
      { title: props.topFourTitle }
    );
    if (props.templateId !== 'poster-glow') return document;

    const preset = Object.values(storyTemplates).find(
      (template) => template.id === 'poster-glow'
    );
    if (!preset) return document;
    return {
      ...document,
      templateId: preset.id,
      canvas: { ...document.canvas, backgroundColor: preset.bg },
      elements: document.elements.map((element) => ({
        ...element,
        style: {
          ...element.style,
          fill:
            element.type === 'rating_stars' || element.type === 'date_badge'
              ? preset.accent
              : element.type === 'text' || element.type === 'footer_mark'
                ? preset.text
                : element.style.fill,
        },
      })),
    };
  }

  const allowedTemplate =
    props.templateId === 'film-stock' ||
    props.templateId === 'midnight' ||
    props.templateId === 'poster-glow'
      ? props.templateId
      : 'noir';

  return buildSingleFilmDocument(props.film.movie, props.film.activity, {
    layout: props.singleLayout,
    templateId: allowedTemplate,
  });
}

function getElementLabel(element: StoryElement): string {
  if (element.id.includes('review')) return 'Review';
  if (element.id.includes('title')) return 'Headline';
  if (element.id.includes('label')) return 'Film label';
  if (element.type === 'date_badge') return 'Eyebrow';
  if (element.type === 'footer_mark') return 'Signature';
  return 'Text';
}

function updateElement(
  document: StoryDocument,
  elementId: string,
  changes: Partial<StoryElement>
): StoryDocument {
  return {
    ...document,
    elements: document.elements.map((element) =>
      element.id === elementId ? { ...element, ...changes } : element
    ),
    metadata: { ...document.metadata, updatedAt: new Date().toISOString() },
  };
}

export function StoryEditor(props: StoryEditorProps) {
  const initialDocument = useMemo(() => createDocument(props), [props]);
  const [history, dispatch] = useReducer(
    historyReducer,
    initialDocument,
    (document): HistoryState => ({
      past: [],
      present: document,
      future: [],
      lastGroup: null,
    })
  );
  const [projects, setProjects] = useState<StoryProject[]>([]);
  const [projectState, setProjectState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [isSaving, setIsSaving] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [projectId, setProjectId] = useState(props.initialProject?.id ?? initialDocument.id);
  const document = history.present;
  const svg = useMemo(() => renderStoryDocumentToSvg(document), [document]);
  const selectedTemplate =
    Object.values(storyTemplates).find((template) => template.id === document.templateId) ??
    storyTemplates.noir!;
  const textColor =
    document.elements.find((element) => element.type === 'text')?.style.fill ??
    selectedTemplate.text;
  const accentColor =
    document.elements.find((element) => element.type === 'rating_stars')?.style.fill ??
    document.elements.find((element) => element.type === 'date_badge')?.style.fill ??
    selectedTemplate.accent;
  const editableElements = document.elements.filter(
    (element) =>
      element.type === 'text' ||
      element.type === 'date_badge' ||
      element.type === 'footer_mark'
  );
  const posterElements = document.elements.filter((element) => element.type === 'poster');
  const isMultiPoster = posterElements.length > 1;

  useEffect(() => {
    let active = true;
    if (!props.storageReady) return;

    setProjectState('loading');
    props.storage
      .getProjects()
      .then((savedProjects) => {
        if (!active) return;
        setProjects(savedProjects);
        setProjectState('ready');
      })
      .catch(() => {
        if (!active) return;
        setProjectState('error');
      });

    return () => {
      active = false;
    };
  }, [props.storage, props.storageReady]);

  const updateDocument = (next: StoryDocument, group: string) => {
    dispatch({ type: 'update', document: next, group });
    setMessage(null);
    setErrorMessage(null);
  };

  const handleTemplateSelect = (nextTemplateId: string) => {
    const template = Object.values(storyTemplates).find(
      (candidate) => candidate.id === nextTemplateId
    );
    if (!template) return;
    const canvas = { ...document.canvas, backgroundColor: template.bg };
    delete canvas.backgroundGradient;

    const nextDocument: StoryDocument = {
      ...document,
      templateId: template.id,
      canvas,
      elements: document.elements.map((element) => ({
        ...element,
        style: {
          ...element.style,
          fill:
            element.type === 'rating_stars' || element.type === 'date_badge'
              ? template.accent
              : element.type === 'text' || element.type === 'footer_mark'
                ? template.text
                : element.style.fill,
        },
      })),
      metadata: { ...document.metadata, updatedAt: new Date().toISOString() },
    };
    updateDocument(nextDocument, 'template');
  };

  const handleColorChange = (kind: 'background' | 'text' | 'accent', color: string) => {
    if (kind === 'background') {
      const canvas = { ...document.canvas, backgroundColor: color };
      delete canvas.backgroundGradient;
      updateDocument(
        {
          ...document,
          canvas,
          metadata: { ...document.metadata, updatedAt: new Date().toISOString() },
        },
        kind
      );
      return;
    }

    const nextDocument: StoryDocument = {
      ...document,
      elements: document.elements.map((element) => {
        const shouldChange =
          kind === 'text'
            ? element.type === 'text' || element.type === 'footer_mark'
            : element.type === 'rating_stars' || element.type === 'date_badge';
        return shouldChange
          ? { ...element, style: { ...element.style, fill: color } }
          : element;
      }),
      metadata: { ...document.metadata, updatedAt: new Date().toISOString() },
    };
    updateDocument(nextDocument, kind);
  };

  const handleArrangement = (arrangement: 'left' | 'center' | 'right' | 'grid' | 'row') => {
    const posters = document.elements.filter((element) => element.type === 'poster');
    const nextElements = document.elements.map((element) => {
      if (element.type !== 'poster') return element;

      const posterIndex = posters.findIndex((poster) => poster.id === element.id);
      if (!isMultiPoster) {
        const x =
          arrangement === 'left'
            ? 90
            : arrangement === 'right'
              ? document.canvas.width - element.rect.width - 90
              : Math.round((document.canvas.width - element.rect.width) / 2);
        return { ...element, rect: { ...element.rect, x } };
      }

      const slot = Number(element.metadata?.slotIndex ?? posterIndex);
      if (arrangement === 'row') {
        const posterWidth = 210;
        const posterHeight = 294;
        const gap = 18;
        const startX = Math.round(
          (document.canvas.width - (posterWidth * 4 + gap * 3)) / 2
        );
        return {
          ...element,
          rect: {
            ...element.rect,
            x: startX + slot * (posterWidth + gap),
            y: 680,
            width: posterWidth,
            height: posterHeight,
          },
        };
      }

      const posterWidth = 430;
      const posterHeight = 580;
      const column = slot % 2;
      const row = Math.floor(slot / 2);
      return {
        ...element,
        rect: {
          ...element.rect,
          x: Math.round((document.canvas.width - (posterWidth * 2 + 40)) / 2) +
            column * (posterWidth + 40),
          y: 360 + row * (posterHeight + 50),
          width: posterWidth,
          height: posterHeight,
        },
      };
    });

    const adjustedElements =
      isMultiPoster
        ? nextElements.map((element) => {
            if (element.type !== 'text' || !element.id.includes('label')) return element;
            const poster = nextElements.find(
              (candidate) => candidate.type === 'poster' && candidate.id.endsWith(element.id.slice(-1))
            );
            if (!poster) return element;
            return {
              ...element,
              rect: {
                ...element.rect,
                x: poster.rect.x,
                y: poster.rect.y + poster.rect.height + 14,
                width: poster.rect.width,
              },
            };
          })
        : nextElements;

    updateDocument(
      {
        ...document,
        elements: adjustedElements,
        metadata: { ...document.metadata, updatedAt: new Date().toISOString() },
      },
      'arrangement'
    );
  };

  const handleSave = async () => {
    setIsSaving(true);
    setErrorMessage(null);
    try {
      const updatedAt = new Date().toISOString();
      const savedDocument: StoryDocument = {
        ...document,
        metadata: { ...document.metadata, updatedAt },
      };
      const project: StoryProject = {
        id: projectId,
        title: savedDocument.title,
        document: savedDocument,
        updatedAt,
      };
      await props.storage.saveProject(project);
      setProjectId(project.id);
      setProjects(await props.storage.getProjects());
      setMessage('Story saved on this device.');
    } catch {
      setErrorMessage('Could not save this story. Check browser storage and try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleOpenProject = (project: StoryProject) => {
    dispatch({ type: 'replace', document: project.document });
    setProjectId(project.id);
    setMessage(`Opened “${project.title}”.`);
    setErrorMessage(null);
  };

  const handleExport = async () => {
    setIsExporting(true);
    setErrorMessage(null);
    try {
      const exportDocument: StoryDocument = {
        ...document,
        elements: document.elements.map((element) => {
          if (element.type !== 'poster') return element;
          const posterPath = element.metadata?.posterPath;
          if (typeof posterPath !== 'string') return element;
          const originalUrl = tmdbPosterImageUrl(posterPath, 'export');
          return originalUrl ? { ...element, content: originalUrl } : element;
        }),
      };
      const exportSvg = renderStoryDocumentToSvg(exportDocument);
      const blob = await rasterizeSvgToBlob(exportSvg, {
        format: 'png',
        width: document.canvas.width,
        height: document.canvas.height,
      });
      const slug = document.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      downloadImageBlob(blob, `${slug || 'reelstory-story'}.png`);
      setMessage('PNG downloaded.');
    } catch {
      setErrorMessage('PNG export failed. Try again after the preview finishes loading.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <section className="flex flex-col gap-6" aria-labelledby="editor-heading">
      <header className="flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={props.onBack}
            className="w-fit min-h-11 text-sm text-muted hover:text-text"
          >
            Back to studio
          </button>
          <div>
            <p className="text-sm text-accent">Story editor</p>
            <h1 id="editor-heading" className="font-display text-4xl font-medium text-text">
              {document.title}
            </h1>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => dispatch({ type: 'undo' })}
            disabled={history.past.length === 0}
            className="min-h-11 border border-line px-4 text-sm text-text hover:bg-surface disabled:opacity-50"
          >
            Undo
          </button>
          <button
            type="button"
            onClick={() => dispatch({ type: 'redo' })}
            disabled={history.future.length === 0}
            className="min-h-11 border border-line px-4 text-sm text-text hover:bg-surface disabled:opacity-50"
          >
            Redo
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving || !props.storageReady}
            className="min-h-11 bg-accent px-4 text-sm font-semibold text-on-accent hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? 'Saving…' : 'Save story'}
          </button>
          <button
            type="button"
            onClick={handleExport}
            disabled={isExporting}
            className="min-h-11 border border-accent px-4 text-sm font-semibold text-accent hover:bg-accent/10 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isExporting ? 'Exporting…' : 'Export PNG'}
          </button>
        </div>
      </header>

      {(message || errorMessage) && (
        <p
          role={errorMessage ? 'alert' : 'status'}
          className={`border px-4 py-3 text-sm ${
            errorMessage
              ? 'border-red-700 bg-red-950/40 text-red-100'
              : 'border-line bg-surface text-text'
          }`}
        >
          {errorMessage || message}
        </p>
      )}

      <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(340px,0.9fr)]">
        <section
          aria-label="Story preview"
          className="flex min-h-[560px] min-w-0 items-center justify-center bg-[#111311] p-4 sm:p-8"
        >
          <div
            className="editor-preview aspect-[9/16] w-full max-w-[390px] overflow-hidden border border-white/15 bg-bg"
            aria-label={`Preview of ${document.title}`}
          >
            <div dangerouslySetInnerHTML={{ __html: svg }} />
          </div>
        </section>

        <aside className="flex min-w-0 flex-col gap-5">
          <section className="border-b border-line pb-5">
            <h2 className="font-display text-2xl text-text">Templates</h2>
            <p className="mt-1 text-sm text-muted">
              Change the palette without replacing your story content.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {Object.values(storyTemplates).map((template) => (
                <button
                  type="button"
                  key={template.id}
                  onClick={() => handleTemplateSelect(template.id)}
                  aria-pressed={document.templateId === template.id}
                  className={`min-h-[76px] border p-3 text-left transition-colors ${
                    document.templateId === template.id
                      ? 'border-accent bg-surface'
                      : 'border-line hover:border-muted'
                  }`}
                >
                  <span className="flex gap-2" aria-hidden="true">
                    {[template.bg, template.text, template.accent].map((color) => (
                      <span
                        key={color}
                        className="h-4 w-4 rounded-full border border-white/20"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </span>
                  <span className="mt-2 block text-sm font-medium text-text">
                    {template.name}
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section className="border-b border-line pb-5">
            <h2 className="font-display text-2xl text-text">Canvas</h2>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className="flex min-h-11 items-center justify-between gap-2 border border-line px-3 text-sm text-text">
                Background
                <input
                  id="canvas-background-color"
                  name="canvas-background-color"
                  type="color"
                  aria-label="Background color"
                  value={document.canvas.backgroundColor}
                  onChange={(event) => handleColorChange('background', event.target.value)}
                  className="h-8 w-10 cursor-pointer border-0 bg-transparent p-0"
                />
              </label>
              <label className="flex min-h-11 items-center justify-between gap-2 border border-line px-3 text-sm text-text">
                Text
                <input
                  id="canvas-text-color"
                  name="canvas-text-color"
                  type="color"
                  aria-label="Text color"
                  value={textColor}
                  onChange={(event) => handleColorChange('text', event.target.value)}
                  className="h-8 w-10 cursor-pointer border-0 bg-transparent p-0"
                />
              </label>
              <label className="flex min-h-11 items-center justify-between gap-2 border border-line px-3 text-sm text-text">
                Accent
                <input
                  id="canvas-accent-color"
                  name="canvas-accent-color"
                  type="color"
                  aria-label="Accent color"
                  value={accentColor}
                  onChange={(event) => handleColorChange('accent', event.target.value)}
                  className="h-8 w-10 cursor-pointer border-0 bg-transparent p-0"
                />
              </label>
            </div>
          </section>

          <section className="border-b border-line pb-5">
            <h2 className="font-display text-2xl text-text">Poster arrangement</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {!isMultiPoster ? (
                ([
                  ['left', 'Left'],
                  ['center', 'Center'],
                  ['right', 'Right'],
                ] as const).map(([value, label]) => (
                  <button
                    type="button"
                    key={value}
                    onClick={() => handleArrangement(value)}
                    disabled={posterElements.length === 0}
                    className="min-h-11 border border-line px-4 text-sm text-text hover:border-accent disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {label}
                  </button>
                ))
              ) : (
                ([
                  ['grid', '2 × 2 grid'],
                  ['row', 'Film strip'],
                ] as const).map(([value, label]) => (
                  <button
                    type="button"
                    key={value}
                    onClick={() => handleArrangement(value)}
                    disabled={posterElements.length === 0}
                    className="min-h-11 border border-line px-4 text-sm text-text hover:border-accent disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {label}
                  </button>
                ))
              )}
            </div>
          </section>

          <section className="border-b border-line pb-5">
            <h2 className="font-display text-2xl text-text">Text</h2>
            <div className="mt-3 flex flex-col gap-3">
              {editableElements.map((element) => (
                <label key={element.id} className="flex flex-col gap-1.5 text-sm text-text">
                  {getElementLabel(element)}
                  {element.id.includes('review') ? (
                    <textarea
                      id={`editor-${element.id}`}
                      name={`editor-${element.id}`}
                      value={element.content ?? ''}
                      rows={4}
                      onChange={(event) =>
                        updateDocument(
                          updateElement(document, element.id, { content: event.target.value }),
                          `text-${element.id}`
                        )
                      }
                      className="min-h-24 resize-y border border-line bg-bg px-3 py-2 text-text placeholder:text-muted"
                    />
                  ) : (
                    <input
                      id={`editor-${element.id}`}
                      name={`editor-${element.id}`}
                      value={element.content ?? ''}
                      onChange={(event) => {
                        const nextDocument = updateElement(document, element.id, {
                          content: event.target.value,
                        });
                        if (element.id.includes('title')) {
                          nextDocument.title = event.target.value;
                        }
                        updateDocument(nextDocument, `text-${element.id}`);
                      }}
                      className="min-h-11 border border-line bg-bg px-3 text-text"
                    />
                  )}
                </label>
              ))}
            </div>
          </section>

          <section>
            <h2 className="font-display text-2xl text-text">Saved stories</h2>
            {projectState === 'loading' && (
              <p role="status" className="mt-2 text-sm text-muted">
                Loading saved stories…
              </p>
            )}
            {projectState === 'error' && (
              <p role="alert" className="mt-2 text-sm text-red-200">
                Saved stories could not be loaded. Try refreshing the page.
              </p>
            )}
            {projectState === 'ready' && projects.length === 0 && (
              <p className="mt-2 text-sm text-muted">
                No saved stories yet. Save this edit to reopen it later.
              </p>
            )}
            {projectState === 'ready' && projects.length > 0 && (
              <ul className="mt-3 flex flex-col divide-y divide-line">
                {projects.map((project) => (
                  <li key={project.id} className="flex items-center justify-between gap-3 py-2">
                    <span className="min-w-0 truncate text-sm text-text">{project.title}</span>
                    <button
                      type="button"
                      onClick={() => handleOpenProject(project)}
                      className="min-h-11 shrink-0 px-3 text-sm text-accent hover:bg-surface"
                    >
                      Open
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>
    </section>
  );
}
