import type { StoryDocument, StoryElement } from '@reelstory/validation';

export interface SvgRenderOptions {
  showSafeZones?: boolean;
  embedFonts?: boolean;
}

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function renderStars(element: StoryElement): string {
  const rating = element.ratingValue ?? 5;
  const { x, y, width, height } = element.rect;
  const starFill = element.style.fill || '#E6A94B';
  const starSize = 36;
  const gap = 14;
  const totalWidth = 5 * starSize + 4 * gap;
  const startX = x + (width - totalWidth) / 2;

  let starsSvg = `<g id="${element.id}">`;
  const starPath =
    'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z';

  for (let i = 0; i < 5; i++) {
    const starX = startX + i * (starSize + gap);
    const isFull = i < Math.floor(rating);
    const isHalf = i < rating && !isFull;
    const opacity = isFull ? 1 : isHalf ? 0.6 : 0.25;

    starsSvg += `
      <g transform="translate(${starX}, ${y}) scale(${starSize / 24})">
        <path d="${starPath}" fill="${starFill}" opacity="${opacity}" />
      </g>
    `;
  }
  starsSvg += '</g>';
  return starsSvg;
}

function wrapText(text: string, maxCharsPerLine: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    if ((currentLine + ' ' + word).trim().length <= maxCharsPerLine) {
      currentLine = (currentLine + ' ' + word).trim();
    } else {
      if (currentLine) lines.push(currentLine);
      currentLine = word;
    }
  }
  if (currentLine) lines.push(currentLine);
  return lines;
}

export function renderStoryDocumentToSvg(
  doc: StoryDocument,
  options: SvgRenderOptions = {}
): string {
  const { width, height, backgroundColor, backgroundGradient } = doc.canvas;

  let defs = `
    <defs>
      <!-- Poster Shadow Filter -->
      <filter id="story-shadow" x="-20%" y="-20%" width="150%" height="150%">
        <feDropShadow dx="0" dy="24" stdDeviation="30" flood-color="#000000" flood-opacity="0.65" />
      </filter>

      <!-- Film Grain Filter -->
      <filter id="film-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="3" result="noise" />
        <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.05 0" />
        <feComposite operator="in" in2="SourceGraphic" />
      </filter>

      <!-- Poster Rounded Clip -->
      <clipPath id="poster-clip">
        <rect x="0" y="0" width="${Math.round(width * 0.62)}" height="${Math.round(width * 0.62 * 1.35)}" rx="16" ry="16" />
      </clipPath>
  `;

  // Background gradient if specified
  let bgFill = backgroundColor;
  if (backgroundGradient && backgroundGradient.includes('linear-gradient')) {
    defs += `
      <linearGradient id="canvas-gradient" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${backgroundColor}" />
        <stop offset="100%" stop-color="#0A0A0C" />
      </linearGradient>
    `;
    bgFill = 'url(#canvas-gradient)';
  }

  defs += `</defs>`;

  let elementsSvg = '';

  for (const el of doc.elements) {
    const { x, y, width: elW, height: elH } = el.rect;

    switch (el.type) {
      case 'poster': {
        const posterW = elW;
        const posterH = elH;
        elementsSvg += `
          <g id="${el.id}" transform="translate(${x}, ${y})" filter="url(#story-shadow)">
            <rect width="${posterW}" height="${posterH}" rx="16" ry="16" fill="#14161A" />
            <g clip-path="url(#poster-clip)">
              <image href="${escapeXml(el.content || '')}" width="${posterW}" height="${posterH}" preserveAspectRatio="xMidYMid slice" />
            </g>
            <rect width="${posterW}" height="${posterH}" rx="16" ry="16" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="2" />
          </g>
        `;
        break;
      }

      case 'rating_stars': {
        elementsSvg += renderStars(el);
        break;
      }

      case 'text':
      case 'date_badge':
      case 'footer_mark': {
        const style = el.style;
        const fill = style.fill || '#F2EFE8';
        const fontSize = style.fontSize || 32;
        const fontWeight = style.fontWeight || 'normal';
        const fontStyle = style.fontStyle || 'normal';
        const letterSpacing = style.letterSpacing || 'normal';
        const opacity = style.opacity ?? 1;
        const fontFamily = style.fontFamily || '"Inter", sans-serif';

        // Calculate line wrapping based on width & fontSize
        const approxCharsPerLine = Math.floor(elW / (fontSize * 0.52));
        const lines = wrapText(el.content || '', Math.max(16, approxCharsPerLine));
        const lineHeight = fontSize * 1.25;

        const anchor = style.textAlign === 'center' ? 'middle' : style.textAlign === 'right' ? 'end' : 'start';
        const textX = style.textAlign === 'center' ? x + elW / 2 : style.textAlign === 'right' ? x + elW : x;

        elementsSvg += `
          <text
            id="${el.id}"
            x="${textX}"
            y="${y + fontSize}"
            text-anchor="${anchor}"
            fill="${fill}"
            opacity="${opacity}"
            font-family="${escapeXml(fontFamily)}"
            font-size="${fontSize}"
            font-weight="${fontWeight}"
            font-style="${fontStyle}"
            letter-spacing="${letterSpacing}"
          >
        `;

        lines.forEach((line, idx) => {
          elementsSvg += `<tspan x="${textX}" dy="${idx === 0 ? 0 : lineHeight}">${escapeXml(line)}</tspan>`;
        });

        elementsSvg += `</text>`;
        break;
      }
    }
  }

  // Safe zones visualization overlay (for editor mode)
  let safeZonesSvg = '';
  if (options.showSafeZones) {
    safeZonesSvg = `
      <!-- Instagram Safe Zones (250px top & bottom) -->
      <rect x="0" y="0" width="${width}" height="250" fill="rgba(255, 60, 60, 0.12)" />
      <line x1="0" y1="250" x2="${width}" y2="250" stroke="rgba(255, 60, 60, 0.4)" stroke-dasharray="8 8" />
      <text x="20" y="240" fill="rgba(255, 120, 120, 0.8)" font-family="monospace" font-size="20">INSTAGRAM SAFE ZONE (TOP 250PX)</text>

      <rect x="0" y="${height - 250}" width="${width}" height="250" fill="rgba(255, 60, 60, 0.12)" />
      <line x1="0" y1="${height - 250}" x2="${width}" y2="${height - 250}" stroke="rgba(255, 60, 60, 0.4)" stroke-dasharray="8 8" />
      <text x="20" y="${height - 260}" fill="rgba(255, 120, 120, 0.8)" font-family="monospace" font-size="20">INSTAGRAM SAFE ZONE (BOTTOM 250PX)</text>
    `;
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg
  xmlns="http://www.w3.org/2000/svg"
  viewBox="0 0 ${width} ${height}"
  width="${width}"
  height="${height}"
>
  ${defs}
  <!-- Canvas Background -->
  <rect width="${width}" height="${height}" fill="${bgFill}" />

  <!-- Story Elements -->
  ${elementsSvg}

  <!-- Grain Overlay -->
  <rect width="${width}" height="${height}" fill="#FFFFFF" filter="url(#film-grain)" pointer-events="none" />

  ${safeZonesSvg}
</svg>`;
}
