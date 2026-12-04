export const STORY_CANVAS = {
  width: 1080,
  height: 1920,
  aspectRatio: "9:16",
} as const;

export const STORY_SAFE_ZONES = {
  top: 269,
  bottom: 340,
  left: 65,
  right: 65,
} as const;

export const STORY_SAFE_AREA = {
  x: STORY_SAFE_ZONES.left,
  y: STORY_SAFE_ZONES.top,
  width: STORY_CANVAS.width - STORY_SAFE_ZONES.left - STORY_SAFE_ZONES.right,
  height: STORY_CANVAS.height - STORY_SAFE_ZONES.top - STORY_SAFE_ZONES.bottom,
} as const;
