import type { StoryDocument } from "@reelstory/validation";

export interface HistoryState {
  past: StoryDocument[];
  present: StoryDocument;
  future: StoryDocument[];
  lastGroup: string | null;
}

export type HistoryAction =
  | { type: "update"; document: StoryDocument; group: string }
  | { type: "undo" }
  | { type: "redo" }
  | { type: "replace"; document: StoryDocument };

export function historyReducer(
  state: HistoryState,
  action: HistoryAction,
): HistoryState {
  if (action.type === "undo") {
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

  if (action.type === "redo") {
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

  if (action.type === "replace") {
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
