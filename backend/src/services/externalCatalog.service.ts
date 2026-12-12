import { env, isTmdbConfigured } from "../config/env.js";
import { IMovie, SyncState } from "../models/index.js";
import { logger } from "../utils/logger.js";
import { linkPublicDomainFilms } from "./tmdb/publicDomain.service.js";
import { fetchAndStoreTmdbDetails, runTmdbSync } from "./tmdb/sync.service.js";

/** Time a page request may spend refreshing TMDB rows when the daily cron hasn't run. */
const ON_REQUEST_TMDB_BUDGET_MS = 4_000;
/** Time a page request may spend linking public-domain films to TMDB. */
const ON_REQUEST_LINK_BUDGET_MS = 2_000;
const RETRY_BACKOFF_MS = 10 * 60 * 1000;
const SYNC_KEY = "external-catalog";

/**
 * Refreshes the TMDB library at most once per EXTERNAL_SYNC_TTL_HOURS (tracked in
 * MongoDB so every serverless instance shares it). Without a TMDB credential the
 * bundled public-domain catalog is the whole library and this is a no-op. Never throws.
 */
export const syncExternalCatalog = async (now: Date = new Date()): Promise<void> => {
  if (!env.EXTERNAL_CATALOG_ENABLED || !isTmdbConfigured()) return;
  try {
    const state = await SyncState.findOne({ key: SYNC_KEY }).lean();
    const ttlMs = env.EXTERNAL_SYNC_TTL_HOURS * 60 * 60 * 1000;
    if (state?.lastSuccessAt && now.getTime() - new Date(state.lastSuccessAt).getTime() < ttlMs) return;
    if (state?.lastAttemptAt && now.getTime() - new Date(state.lastAttemptAt).getTime() < RETRY_BACKOFF_MS) return;

    await SyncState.updateOne({ key: SYNC_KEY }, { $set: { lastAttemptAt: now } }, { upsert: true });
    // A completed pass marks this key as fresh; otherwise the next attempt after the back-off resumes it.
    const result = await runTmdbSync({ mode: "daily", budgetMs: ON_REQUEST_TMDB_BUDGET_MS, now: () => now });
    logger.info(result.message);
    const linked = await linkPublicDomainFilms({ budgetMs: ON_REQUEST_LINK_BUDGET_MS, now });
    if (linked.linked) logger.info(`Linked ${linked.linked} public-domain film(s) to TMDB`);
  } catch (err) {
    logger.error("External catalog sync failed", err);
  }
};

/** Fetches a single TMDB title on demand (e.g. a deep link to /movie/tmdb-123). */
export const fetchExternalMovie = async (id: string): Promise<IMovie | null> => {
  if (!env.EXTERNAL_CATALOG_ENABLED || !isTmdbConfigured()) return null;
  const tmdb = /^tmdb-(\d{1,9})$/.exec(id);
  if (!tmdb) return null;
  try {
    return await fetchAndStoreTmdbDetails(Number(tmdb[1]));
  } catch (err) {
    logger.warn(`TMDB lookup for ${id} failed`, err);
    return null;
  }
};
