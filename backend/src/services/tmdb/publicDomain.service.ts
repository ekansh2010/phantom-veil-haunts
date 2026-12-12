import { isTmdbConfigured } from "../../config/env.js";
import { findPublicDomainFilm } from "../../data/publicDomain.js";
import { IMovie, Movie } from "../../models/index.js";
import { logger } from "../../utils/logger.js";
import { createTmdbClient, TmdbClient } from "./client.js";
import { fetchAndStoreTmdbDetails } from "./sync.service.js";

/* eslint-disable @typescript-eslint/no-explicit-any -- TMDB payloads are untyped JSON */

/** An unmatched film is looked up again after this long. */
const RECHECK_MS = 7 * 24 * 60 * 60 * 1000;

const yearOf = (date?: string) => (date && /^\d{4}/.test(date) ? Number(date.slice(0, 4)) : undefined);

/** Finds the TMDB id of a public-domain film by title and year (with and without the year filter). */
export const findTmdbIdFor = async (client: TmdbClient, movie: Pick<IMovie, "title" | "year">): Promise<number | null> => {
  const film = findPublicDomainFilm(movie.title, movie.year);
  if (!film) return null;
  const names = [film.title, ...(film.aka ?? [])];
  for (const query of names) {
    for (const params of [{ year: film.year }, {}]) {
      const data = await client.get<any>("/search/movie", { query, include_adult: "false", language: "en-US", page: 1, ...params });
      const results: any[] = Array.isArray(data?.results) ? data.results : [];
      const hit = results.find((r) => findPublicDomainFilm(String(r?.title ?? ""), yearOf(r?.release_date), String(r?.original_title ?? "")) === film);
      if (hit && Number.isInteger(hit.id)) return hit.id;
    }
  }
  return null;
};

export interface LinkResult {
  linked: number;
  checked: number;
  remaining: number;
}

/**
 * Links bundled public-domain films to their TMDB records: the TMDB record gets the
 * stream and replaces the bundled copy in every listing (real rating, backdrop, cast,
 * trailer, where-to-watch). Bounded by a time budget; unmatched films are retried weekly.
 */
export const linkPublicDomainFilms = async (
  options: { budgetMs?: number; now?: Date; client?: TmdbClient | null } = {},
): Promise<LinkResult> => {
  const client = options.client === undefined ? createTmdbClient() : options.client;
  if (!client || !isTmdbConfigured()) return { linked: 0, checked: 0, remaining: 0 };
  const now = options.now ?? new Date();
  const started = Date.now();
  const budgetMs = options.budgetMs ?? Infinity;

  const pending = await Movie.find({
    source: "archive",
    linkedId: { $exists: false },
    $or: [{ linkCheckedAt: { $exists: false } }, { linkCheckedAt: { $lt: new Date(now.getTime() - RECHECK_MS) } }],
  })
    .sort({ popularity: -1, id: 1 })
    .lean<IMovie[]>();

  let linked = 0;
  let checked = 0;
  for (const movie of pending) {
    if (Date.now() - started >= budgetMs) break;
    checked += 1;
    try {
      // A daily/discover sync may already have stored (and matched) the TMDB record.
      let target = await Movie.findOne({ source: "tmdb", archiveId: movie.archiveId }).lean<IMovie>();
      if (!target) {
        const tmdbId = await findTmdbIdFor(client, movie);
        target = tmdbId ? await fetchAndStoreTmdbDetails(tmdbId, client) : null;
      }
      if (target && target.source === "tmdb") {
        await Movie.updateOne(
          { id: target.id },
          { $set: { archiveId: movie.archiveId, archiveFile: movie.archiveFile, isHorror: true }, $addToSet: { subgenres: { $each: movie.subgenres ?? [] } } },
        );
        await Movie.updateOne({ id: movie.id }, { $set: { linkedId: target.id, linkCheckedAt: now } });
        linked += 1;
      } else {
        await Movie.updateOne({ id: movie.id }, { $set: { linkCheckedAt: now } });
      }
    } catch (err) {
      logger.warn(`Could not link ${movie.id} to TMDB`, err);
      break; // likely rate-limited or offline; try again next run
    }
  }
  return { linked, checked, remaining: pending.length - checked };
};
