import { describe, expect, it } from "bun:test";
import sharp from "sharp";
import { buildSingleFilmDocument } from "../../templates/src";
import { cinematicLayoutIds } from "@reelstory/ui-tokens";
import type { StoryDocument } from "@reelstory/validation";
import { renderStoryDocumentToSvg } from "../src";
import { buildFontFaceCss } from "../src/fonts";
import { legacyFixtures, posterDataUri } from "./fixtures/legacy-fixtures";

function fixtureDocument(): StoryDocument {
  const fixture = legacyFixtures[0]!;
  return buildSingleFilmDocument(fixture.movie, fixture.activity, {
    layout: "spotlight",
    templateId: "noir",
  });
}

function withBackdrop(document: StoryDocument): StoryDocument {
  return {
    ...document,
    elements: [
      {
        id: "el-backdrop",
        type: "backdrop",
        rect: { x: 0, y: 0, width: 1080, height: 1920, rotation: 0, zIndex: 0 },
        style: { fill: "#111820" },
        content: posterDataUri("past-lives.jpg"),
        metadata: { scrim: "bottom" },
      },
      ...document.elements,
    ],
  };
}

async function rgba(svg: string, width: number, height: number) {
  const png = await sharp(Buffer.from(svg)).png().toBuffer();
  const { data, info } = await sharp(png)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  expect(info.width).toBe(width);
  expect(info.height).toBe(height);
  return { data, info, png };
}

function alphaAt(
  data: Buffer,
  info: { width: number; channels: number },
  x: number,
  y: number,
): number {
  return data[(y * info.width + x) * info.channels + 3] ?? 0;
}

describe("story render modes", () => {
  it("renders complete, background-only, and poster-only modes from one document", () => {
    const doc = fixtureDocument();
    const complete = renderStoryDocumentToSvg(doc);
    const background = renderStoryDocumentToSvg(doc, {
      renderMode: "background",
    });
    const posterOnly = renderStoryDocumentToSvg(doc, {
      renderMode: "poster-only",
    });

    expect(complete).toContain('id="el-poster"');
    expect(background).not.toContain('id="el-poster"');
    expect(posterOnly).toContain('id="el-poster"');
    expect(posterOnly).not.toContain('id="el-title"');
    expect(posterOnly).not.toContain('filter="url(#film-grain)"');
    expect(posterOnly).not.toContain('filter="url(#story-shadow)"');
    expect(complete).toContain('filter="url(#story-shadow)"');
  });

  it("renders a backdrop with cover cropping and a scrim", () => {
    const doc = withBackdrop(fixtureDocument());
    const svg = renderStoryDocumentToSvg(doc);
    expect(svg).toContain('id="el-backdrop"');
    expect(svg).toContain('preserveAspectRatio="xMidYMid slice"');
    expect(svg).toContain("backdrop-scrim-el-backdrop");
  });

  it("uses contain for new poster elements and keeps legacy slice", () => {
    const doc = fixtureDocument();
    const containDoc: StoryDocument = {
      ...doc,
      elements: doc.elements.map((element) =>
        element.type === "poster"
          ? { ...element, style: { ...element.style, fit: "contain" } }
          : element,
      ),
    };

    expect(renderStoryDocumentToSvg(doc)).toContain(
      'preserveAspectRatio="xMidYMid slice"',
    );
    expect(renderStoryDocumentToSvg(containDoc)).toContain(
      'preserveAspectRatio="xMidYMid meet"',
    );
  });

  it("supports explicit crop dimensions", () => {
    const svg = renderStoryDocumentToSvg(fixtureDocument(), {
      renderMode: "poster-only",
      crop: { x: 100, y: 200, width: 500, height: 700 },
    });

    expect(svg).toContain('viewBox="100 200 500 700"');
    expect(svg).toContain('width="500"');
    expect(svg).toContain('height="700"');
  });

  it("embeds Latin font data only when requested", () => {
    const doc = fixtureDocument();
    const preview = renderStoryDocumentToSvg(doc);
    const exported = renderStoryDocumentToSvg(doc, {
      fontFaceCss: buildFontFaceCss(),
    });

    expect(preview).not.toContain("@font-face");
    expect(exported).toContain("@font-face");
    expect(exported).toContain("data:font/woff2;base64,");
    expect(exported).toContain("Cormorant Garamond");
    expect(exported).toContain("JetBrains Mono");
  });

  it("reads safe zone values from the document", () => {
    const doc = fixtureDocument();
    const custom: StoryDocument = {
      ...doc,
      canvas: {
        ...doc.canvas,
        safeZones: { top: 269, bottom: 340, left: 65, right: 65 },
      },
    };
    const svg = renderStoryDocumentToSvg(custom, { showSafeZones: true });
    expect(svg).toContain("TOP 269PX");
    expect(svg).toContain("BOTTOM 340PX");
  });

  it("produces real transparency and alpha for poster-only output", async () => {
    const doc = fixtureDocument();
    const poster = doc.elements.find((element) => element.type === "poster")!;
    const svg = renderStoryDocumentToSvg(doc, { renderMode: "poster-only" });
    const { data, info } = await rgba(svg, 1080, 1920);

    expect(alphaAt(data, info, 0, 0)).toBe(0);
    expect(alphaAt(data, info, 1079, 1919)).toBe(0);
    expect(
      alphaAt(
        data,
        info,
        Math.round(poster.rect.x + poster.rect.width / 2),
        Math.round(poster.rect.y + poster.rect.height / 2),
      ),
    ).toBe(255);
  });

  for (const layout of cinematicLayoutIds) {
    it(`renders ${layout} in all modes with clean poster transparency`, async () => {
      const fixture = legacyFixtures[0]!;
      const doc = buildSingleFilmDocument(fixture.movie, fixture.activity, {
        layout,
        templateId: "noir",
      });
      const poster = doc.elements.find((element) => element.type === "poster")!;
      const complete = renderStoryDocumentToSvg(doc);
      const background = renderStoryDocumentToSvg(doc, {
        renderMode: "background",
      });
      const posterOnly = renderStoryDocumentToSvg(doc, {
        renderMode: "poster-only",
        transparentBackground: true,
      });

      expect(complete).toContain('id="el-backdrop"');
      expect(complete).toContain('id="el-poster"');
      expect(background).toContain('id="el-backdrop"');
      expect(background).not.toContain('id="el-poster"');
      expect(posterOnly).not.toContain('id="el-backdrop"');
      expect(posterOnly).not.toContain('id="el-title"');
      expect(posterOnly).not.toContain('filter="url(#story-shadow)"');
      expect(posterOnly).not.toContain('filter="url(#film-grain)"');

      const { data, info } = await rgba(posterOnly, 1080, 1920);
      expect(alphaAt(data, info, 0, 0)).toBe(0);
      expect(
        alphaAt(
          data,
          info,
          Math.round(poster.rect.x + poster.rect.width / 2),
          Math.round(poster.rect.y + poster.rect.height / 2),
        ),
      ).toBe(255);
    });
  }
});
