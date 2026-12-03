export function TmdbAttribution() {
  return (
    <footer
      aria-labelledby="tmdb-credits-heading"
      className="mx-auto w-full max-w-[1180px] border-t border-line px-5 py-5 sm:px-8 md:px-10"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h2 id="tmdb-credits-heading" className="text-xs font-medium text-muted">
          About &amp; Credits
        </h2>
        <a
          href="https://www.themoviedb.org"
          className="w-fit rounded-sm focus-visible:outline-2 focus-visible:outline-accent"
          aria-label="The Movie Database (TMDB)"
        >
          <img
            src="/tmdb-logo.svg"
            alt="TMDB"
            width={100}
            height={13}
          />
        </a>
      </div>
      <p className="mt-2 text-xs text-muted">
        This product uses the TMDB API but is not endorsed or certified by TMDB.
      </p>
    </footer>
  );
}
