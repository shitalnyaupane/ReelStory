import { afterEach, beforeEach, describe, expect, it, mock } from "bun:test";
import {
  moviePosterUrl,
  TmdbClient,
  tmdbBackdropImageUrl,
  tmdbPosterImageUrl,
} from "../src";

mock.module("server-only", () => ({}));

const { GET: searchGet } =
  await import("../../../apps/web/src/app/api/tmdb/search/route");
const { GET: detailsGet } =
  await import("../../../apps/web/src/app/api/tmdb/movies/[tmdbId]/route");

const tokenSentinel = "test-token-never-return-this";
const originalToken = process.env.TMDB_ACCESS_TOKEN;
const originalFetch = globalThis.fetch;
let fetchMock: ReturnType<typeof mock>;

function request(url: string) {
  return {
    nextUrl: new URL(url),
  } as unknown as import("next/server").NextRequest;
}

function jsonResponse(body: unknown, status = 200, headers?: HeadersInit) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      ...Object.fromEntries(new Headers(headers)),
    },
  });
}

function searchPayload() {
  return {
    page: 2,
    total_pages: 4,
    total_results: 71,
    results: [
      {
        id: 501,
        title: "The Example",
        original_title: "L'exemple",
        release_date: "2022-05-12",
        overview: "A film summary.",
        poster_path: "/poster.jpg",
        backdrop_path: "/backdrop.jpg",
        adult: false,
        vote_average: 8,
      },
    ],
  };
}

beforeEach(() => {
  process.env.TMDB_ACCESS_TOKEN = tokenSentinel;
  fetchMock = mock(async () => jsonResponse(searchPayload()));
  globalThis.fetch = fetchMock as unknown as typeof fetch;
});

afterEach(() => {
  globalThis.fetch = originalFetch;
  if (originalToken === undefined) delete process.env.TMDB_ACCESS_TOKEN;
  else process.env.TMDB_ACCESS_TOKEN = originalToken;
  mock.restore();
});

describe("TMDB image URLs", () => {
  it("uses the prescribed poster and backdrop sizes", () => {
    expect(tmdbPosterImageUrl("/poster.jpg", "thumbnail")).toBe(
      "https://image.tmdb.org/t/p/w342/poster.jpg",
    );
    expect(tmdbPosterImageUrl("/poster.jpg", "preview")).toBe(
      "https://image.tmdb.org/t/p/w780/poster.jpg",
    );
    expect(tmdbPosterImageUrl("/poster.jpg", "export")).toBe(
      "https://image.tmdb.org/t/p/original/poster.jpg",
    );
    expect(tmdbBackdropImageUrl("/backdrop.jpg", "thumbnail")).toBe(
      "https://image.tmdb.org/t/p/w780/backdrop.jpg",
    );
    expect(tmdbBackdropImageUrl("/backdrop.jpg", "preview")).toBe(
      "https://image.tmdb.org/t/p/w1280/backdrop.jpg",
    );
    expect(tmdbBackdropImageUrl("/backdrop.jpg", "export")).toBe(
      "https://image.tmdb.org/t/p/original/backdrop.jpg",
    );
  });

  it("rejects paths that could escape the TMDB image path", () => {
    expect(
      tmdbPosterImageUrl("//example.com/poster.jpg", "thumbnail"),
    ).toBeUndefined();
    expect(tmdbPosterImageUrl("/../poster.jpg", "thumbnail")).toBeUndefined();
    expect(
      tmdbPosterImageUrl("/poster.jpg?size=original", "thumbnail"),
    ).toBeUndefined();
  });

  it("falls back to existing non-TMDB poster URLs", () => {
    expect(
      moviePosterUrl(
        { posterPath: null, posterUrl: "https://a.ltrbxd.com/poster.jpg" },
        "thumbnail",
      ),
    ).toBe("https://a.ltrbxd.com/poster.jpg");
  });
});

describe("TMDB gateway search route", () => {
  it("normalizes search results and forwards query, page, and year", async () => {
    const response = await searchGet(
      request(
        "http://localhost/api/tmdb/search?query=The%20Example&page=2&year=2022",
      ),
    );
    const body = await response.json();
    const [input, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit & { next?: { revalidate?: number } },
    ];
    const upstreamUrl = new URL(input);

    expect(response.status).toBe(200);
    expect(upstreamUrl.pathname).toBe("/3/search/movie");
    expect(upstreamUrl.searchParams.get("query")).toBe("The Example");
    expect(upstreamUrl.searchParams.get("page")).toBe("2");
    expect(upstreamUrl.searchParams.get("year")).toBe("2022");
    expect(upstreamUrl.searchParams.has("api_key")).toBe(false);
    expect(new Headers(init.headers).get("authorization")).toBe(
      `Bearer ${tokenSentinel}`,
    );
    expect(init.next?.revalidate).toBe(300);
    expect(body).toMatchObject({
      page: 2,
      totalPages: 4,
      totalResults: 71,
      results: [
        {
          tmdbId: 501,
          title: "The Example",
          originalTitle: "L'exemple",
          releaseDate: "2022-05-12",
          releaseYear: 2022,
          posterPath: "/poster.jpg",
          backdropPath: "/backdrop.jpg",
        },
      ],
    });
    expect(JSON.stringify(body)).not.toContain(tokenSentinel);
    expect(JSON.stringify(body)).not.toContain("credits");
  });

  it("rejects invalid query and pagination without calling TMDB", async () => {
    const emptyQuery = await searchGet(
      request("http://localhost/api/tmdb/search?query="),
    );
    const invalidPage = await searchGet(
      request("http://localhost/api/tmdb/search?query=film&page=101"),
    );
    const longQuery = await searchGet(
      request(`http://localhost/api/tmdb/search?query=${"a".repeat(101)}`),
    );

    expect(emptyQuery.status).toBe(400);
    expect(invalidPage.status).toBe(400);
    expect(longQuery.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns a clear configuration error when the central token is missing", async () => {
    delete process.env.TMDB_ACCESS_TOKEN;

    const response = await searchGet(
      request("http://localhost/api/tmdb/search?query=film"),
    );
    const body = await response.text();

    expect(response.status).toBe(503);
    expect(body).toContain("not configured");
    expect(body).not.toContain(tokenSentinel);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("maps TMDB rate limits and forwards Retry-After", async () => {
    globalThis.fetch = mock(async () =>
      jsonResponse({ status_message: "private upstream detail" }, 429, {
        "Retry-After": "9",
      }),
    ) as unknown as typeof fetch;

    const response = await searchGet(
      request("http://localhost/api/tmdb/search?query=film"),
    );
    const body = await response.text();

    expect(response.status).toBe(429);
    expect(response.headers.get("retry-after")).toBe("9");
    expect(body).toContain("Try again shortly.");
    expect(body).not.toContain("private upstream detail");
    expect(body).not.toContain(tokenSentinel);
  });

  it("maps upstream failures without returning their body", async () => {
    globalThis.fetch = mock(async () =>
      jsonResponse({ status_message: "upstream internal details" }, 503),
    ) as unknown as typeof fetch;

    const response = await searchGet(
      request("http://localhost/api/tmdb/search?query=film"),
    );
    const body = await response.text();

    expect(response.status).toBe(502);
    expect(body).toContain("returned an error");
    expect(body).not.toContain("upstream internal details");
    expect(body).not.toContain(tokenSentinel);
  });

  it("maps upstream timeouts to 504", async () => {
    globalThis.fetch = mock(async () => {
      throw new DOMException("timeout", "TimeoutError");
    }) as unknown as typeof fetch;

    const response = await searchGet(
      request("http://localhost/api/tmdb/search?query=film"),
    );

    expect(response.status).toBe(504);
    expect((await response.text()).toLowerCase()).toContain("too long");
  });
});

describe("TMDB movie details route", () => {
  it("extracts directors and excludes cast and full crew", async () => {
    globalThis.fetch = mock(async () =>
      jsonResponse({
        id: 501,
        title: "The Example",
        original_title: "L'exemple",
        release_date: "2022-05-12",
        overview: "A film summary.",
        poster_path: "/poster.jpg",
        backdrop_path: "/backdrop.jpg",
        runtime: 102,
        genres: [{ id: 18, name: "Drama" }],
        credits: {
          cast: [{ name: "Private Cast Name" }],
          crew: [
            { job: "Director", name: "A. Director" },
            { job: "Director", name: "B. Director" },
            { job: "Writer", name: "C. Writer" },
          ],
        },
      }),
    ) as unknown as typeof fetch;

    const response = await detailsGet(
      new Request("http://localhost/api/tmdb/movies/501"),
      { params: Promise.resolve({ tmdbId: "501" }) },
    );
    const body = await response.json();
    const [input, init] = globalThis.fetch.mock.calls[0] as unknown as [
      string,
      RequestInit & { next?: { revalidate?: number } },
    ];
    const upstreamUrl = new URL(input);

    expect(response.status).toBe(200);
    expect(upstreamUrl.pathname).toBe("/3/movie/501");
    expect(upstreamUrl.searchParams.get("append_to_response")).toBe("credits");
    expect(new Headers(init.headers).get("authorization")).toBe(
      `Bearer ${tokenSentinel}`,
    );
    expect(init.next?.revalidate).toBe(86400);
    expect(body.director).toBe("A. Director, B. Director");
    expect(body.runtimeMinutes).toBe(102);
    expect(body.genres).toEqual(["Drama"]);
    expect(JSON.stringify(body)).not.toContain("Private Cast Name");
    expect(JSON.stringify(body)).not.toContain("C. Writer");
    expect(JSON.stringify(body)).not.toContain("credits");
    expect(JSON.stringify(body)).not.toContain(tokenSentinel);
  });

  it("rejects invalid TMDB IDs", async () => {
    const response = await detailsGet(
      new Request("http://localhost/api/tmdb/movies/abc"),
      { params: Promise.resolve({ tmdbId: "abc" }) },
    );

    expect(response.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("TMDB gateway client", () => {
  it("calls only the ReelStory gateway and forwards the optional year", async () => {
    const clientFetch = mock(async () =>
      jsonResponse({
        page: 1,
        totalPages: 1,
        totalResults: 0,
        results: [],
      }),
    );
    const client = new TmdbClient({
      fetcher: clientFetch as unknown as typeof fetch,
    });

    await client.searchMovies({ query: "film", page: 1, year: 2020 });

    const [input] = clientFetch.mock.calls[0] as unknown as [string];
    expect(input).toStartWith("/api/tmdb/search?");
    expect(
      new URL(input, "https://reelstory.test").searchParams.get("year"),
    ).toBe("2020");
    expect(input).not.toContain(tokenSentinel);
  });

  it("calls the fetcher without binding the client as this", async () => {
    let receivedThis: unknown = "not-called";
    const clientFetch = function (this: unknown) {
      receivedThis = this;
      return Promise.resolve(
        jsonResponse({
          page: 1,
          totalPages: 1,
          totalResults: 0,
          results: [],
        }),
      );
    };
    const client = new TmdbClient({
      fetcher: clientFetch as unknown as typeof fetch,
    });

    await client.searchMovies({ query: "film", page: 1 });

    expect(receivedThis).toBeUndefined();
  });
});
