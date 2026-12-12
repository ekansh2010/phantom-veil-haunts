import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { env } from "../../src/config/env";
import { findPublicDomainFilm, PUBLIC_DOMAIN_FILMS, streamFieldsFor } from "../../src/data/publicDomain";
import { Movie } from "../../src/models";
import { linkPublicDomainFilms } from "../../src/services/tmdb/publicDomain.service";
import { runTmdbSync } from "../../src/services/tmdb/sync.service";
import { api, seedCatalog } from "../helpers";
import { createTmdbFetch, jsonResponse } from "../tmdbMock";

/** TMDB's record for Carnival of Souls (trimmed). */
const carnival = {
  id: 28910,
  imdb_id: "tt0055830",
  title: "Carnival of Souls",
  original_title: "Carnival of Souls",
  original_language: "en",
  overview: "After a traumatic accident, a woman becomes drawn to a mysterious abandoned carnival.",
  poster_path: "/carnival.jpg",
  backdrop_path: "/carnival-bd.jpg",
  release_date: "1962-09-26",
  runtime: 78,
  vote_average: 6.9,
  vote_count: 512,
  popularity: 9.1,
  genres: [{ id: 27, name: "Horror" }, { id: 9648, name: "Mystery" }],
  genre_ids: [27, 9648],
  videos: { results: [{ site: "YouTube", key: "carnivalTrailer", type: "Trailer", official: true, iso_639_1: "en" }] },
  credits: { cast: [{ name: "Candace Hilligoss", character: "Mary Henry", order: 0 }], crew: [{ job: "Director", name: "Herk Harvey" }] },
};

describe("public-domain catalog data", () => {
  it("has unique slugs and archive items, and full-length runtimes", () => {
    expect(new Set(PUBLIC_DOMAIN_FILMS.map((f) => f.slug)).size).toBe(PUBLIC_DOMAIN_FILMS.length);
    expect(new Set(PUBLIC_DOMAIN_FILMS.map((f) => f.archiveId)).size).toBe(PUBLIC_DOMAIN_FILMS.length);
    for (const f of PUBLIC_DOMAIN_FILMS) {
      expect(f.runtime).toBeGreaterThanOrEqual(55);
      expect(f.file).toMatch(/\.mp4$/);
    }
  });

  it("matches titles across sources (articles, accents, punctuation, a year apart)", () => {
    expect(findPublicDomainFilm("Haxan", 1922)?.slug).toBe("haxan");
    expect(findPublicDomainFilm("Häxan", 1923)?.slug).toBe("haxan");
    expect(findPublicDomainFilm("Cabinet of Dr Caligari", 1920)?.slug).toBe("the-cabinet-of-dr-caligari");
    expect(findPublicDomainFilm("Nosferatu", 1922, "Nosferatu, eine Symphonie des Grauens")?.slug).toBe("nosferatu");
    // Same title, different film (the 2024 remake) is not matched.
    expect(findPublicDomainFilm("Nosferatu", 2024)).toBeUndefined();
    expect(findPublicDomainFilm("Night of the Living Dead", 1990)).toBeUndefined();
    expect(streamFieldsFor("The Bat", 1959)).toMatchObject({ archiveId: "The_Bat_Vincent_Price", isHorror: true });
  });
});

describe("linking bundled films to TMDB", () => {
  let fetchMock: ReturnType<typeof createTmdbFetch>;

  beforeEach(async () => {
    env.TMDB_READ_TOKEN = "test-read-token";
    fetchMock = createTmdbFetch({
      "/search/movie": (url: URL) =>
        jsonResponse({ page: 1, results: /carnival/i.test(url.searchParams.get("query") ?? "") ? [{ ...carnival, title: "Carnival of Souls" }] : [] }),
      "/movie/28910": carnival,
    });
    vi.stubGlobal("fetch", fetchMock);
    await seedCatalog();
  });

  afterEach(() => {
    env.TMDB_READ_TOKEN = undefined;
    vi.unstubAllGlobals();
  });

  it("moves the stream onto the TMDB record, which replaces the bundled copy everywhere", async () => {
    const result = await linkPublicDomainFilms();
    expect(result.linked).toBe(1);
    expect(result.checked).toBe(PUBLIC_DOMAIN_FILMS.length);

    const tmdb = await Movie.findOne({ id: "tmdb-28910" }).lean();
    expect(tmdb).toMatchObject({ archiveId: "CarnivalofSouls", archiveFile: "CarnivalOfSouls.mp4", isHorror: true, trailerKey: "carnivalTrailer" });
    expect((await Movie.findOne({ id: "pd-carnival-of-souls" }).lean())?.linkedId).toBe("tmdb-28910");

    // Rows: the TMDB record (real rating) is listed, the bundled copy is not.
    const rows = await api().get("/api/movies");
    const free = rows.body.find((r: { key: string }) => r.key === "free");
    const ids = free.movies.map((m: { id: string }) => m.id);
    expect(ids).toContain("tmdb-28910");
    expect(ids).not.toContain("pd-carnival-of-souls");
    const linked = free.movies.find((m: { id: string }) => m.id === "tmdb-28910");
    expect(linked).toMatchObject({ rating: 6.9, stream: { provider: "Wikimedia Commons", fallback: { url: "https://archive.org/download/CarnivalofSouls/CarnivalOfSouls.mp4" } } });

    // Old links to the bundled id resolve to the TMDB record.
    const detail = await api().get("/api/movies/pd-carnival-of-souls");
    expect(detail.body).toMatchObject({ id: "tmdb-28910", trailerKey: "carnivalTrailer", stream: { provider: "Wikimedia Commons" } });
  });

  it("does not search again for films TMDB didn't match until the recheck window passes", async () => {
    await linkPublicDomainFilms();
    fetchMock.mockClear();
    const again = await linkPublicDomainFilms();
    expect(again.checked).toBe(0);
    expect(fetchMock).not.toHaveBeenCalled();
    const later = await linkPublicDomainFilms({ now: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000) });
    expect(later.checked).toBe(PUBLIC_DOMAIN_FILMS.length - 1);
  });

  it("attaches streams to matching titles that arrive through the regular sync", async () => {
    fetchMock = createTmdbFetch({ "/discover/movie": (url: URL) => jsonResponse(url.searchParams.get("page") === "1" ? { page: 1, results: [carnival] } : { results: [] }) });
    vi.stubGlobal("fetch", fetchMock);
    await runTmdbSync({ mode: "daily" });
    expect(await Movie.findOne({ id: "tmdb-28910" }).lean()).toMatchObject({ archiveFile: "CarnivalOfSouls.mp4" });
  });

  it("is a no-op without TMDB credentials", async () => {
    env.TMDB_READ_TOKEN = undefined;
    expect(await linkPublicDomainFilms()).toEqual({ linked: 0, checked: 0, remaining: 0 });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
