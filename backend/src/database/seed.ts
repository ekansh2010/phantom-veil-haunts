import { createHash } from "node:crypto";
import bcrypt from "bcryptjs";
import { env } from "../config/env.js";
import { DEMO_PASSWORD, DEMO_USERS, LEGACY_SEED_IDS, SEED_MOVIES } from "../data/catalog.js";
import { Movie, SyncState, User, WatchlistEntry } from "../models/index.js";
import { BCRYPT_ROUNDS, CASE_INSENSITIVE, generateId } from "../utils/helpers.js";
import { logger } from "../utils/logger.js";

const DEV_ADMIN_EMAIL = "admin@phantomveil.local";
const CATALOG_KEY = "archive-catalog";
/** Changes whenever the bundled film list changes, so a deploy refreshes it once. */
export const CATALOG_VERSION = createHash("sha1").update(JSON.stringify(SEED_MOVIES)).digest("hex").slice(0, 12);

/**
 * Idempotent seeding, run once per process after connecting.
 *
 * - Catalog: upserts the bundled public-domain films whenever their data changes, and
 *   removes the made-up titles and TVmaze shows earlier versions stored (none could be played).
 * - Admin: created from ADMIN_EMAIL/ADMIN_PASSWORD when no admin exists. With demo
 *   seeding on (non-production default) a local demo admin is used as a fallback.
 * - Demo users and their watchlists: only when SEED_DEMO_DATA is on.
 */
export const seedDatabase = async (): Promise<void> => {
  try {
    await seedAdmin();
    await syncBundledCatalog();
    if (env.SEED_DEMO_DATA) await seedDemoUsers();
  } catch (error) {
    // Seeding must never take the API down.
    logger.error("Database seeding failed", error);
  }
};

export const syncBundledCatalog = async (): Promise<void> => {
  const state = await SyncState.findOne({ key: CATALOG_KEY }).lean();
  if (state?.version === CATALOG_VERSION && (await Movie.exists({ source: "archive" }))) return;

  // Retire the placeholder catalog: the 8 invented titles and cached TVmaze shows.
  const retired = await Movie.find({ $or: [{ source: "seed", id: { $in: LEGACY_SEED_IDS } }, { source: "tvmaze" }] }, { id: 1 }).lean();
  if (retired.length) {
    const ids = retired.map((m) => m.id);
    await Movie.deleteMany({ id: { $in: ids } });
    await WatchlistEntry.deleteMany({ movieId: { $in: ids } });
    logger.info(`Removed ${ids.length} placeholder title(s)`);
  }

  // Curated fields only; TMDB links (linkedId, linkCheckedAt) are left alone.
  await Movie.bulkWrite(
    SEED_MOVIES.map((m) => ({ updateOne: { filter: { id: m.id }, update: { $set: m }, upsert: true } })),
    { ordered: false },
  );
  await SyncState.updateOne({ key: CATALOG_KEY }, { $set: { lastSuccessAt: new Date(), itemCount: SEED_MOVIES.length, version: CATALOG_VERSION } }, { upsert: true });
  logger.info(`Bundled catalog synced (${SEED_MOVIES.length} full-length films)`);
};

const seedDemoUsers = async () => {
  let demoHash: string | null = null;
  for (const demo of DEMO_USERS) {
    const exists = await User.exists({ $or: [{ id: demo.id }, { email: demo.email }, { username: demo.username }] }).collation(CASE_INSENSITIVE);
    if (exists) continue;
    demoHash ??= await bcrypt.hash(DEMO_PASSWORD, BCRYPT_ROUNDS);
    await User.create({ id: demo.id, email: demo.email, username: demo.username, favoriteGenre: demo.favoriteGenre, passwordHash: demoHash, role: "user" });
    await WatchlistEntry.insertMany(
      demo.watchlist.map((movieId) => ({ userId: demo.id, movieId })),
      { ordered: false },
    ).catch(() => undefined);
  }
};

const seedAdmin = async () => {
  if (await User.exists({ role: "admin" })) return;

  const email = env.ADMIN_EMAIL ?? (env.SEED_DEMO_DATA && env.NODE_ENV !== "production" ? DEV_ADMIN_EMAIL : undefined);
  const password = env.ADMIN_PASSWORD ?? (env.SEED_DEMO_DATA && env.NODE_ENV !== "production" ? DEMO_PASSWORD : undefined);
  if (!email || !password) {
    logger.warn("No admin account exists. Set ADMIN_EMAIL and ADMIN_PASSWORD to create one.");
    return;
  }

  // Never auto-promote an existing account: whoever registered that email first
  // would silently become admin.
  if (await User.exists({ email }).collation(CASE_INSENSITIVE)) {
    logger.warn("ADMIN_EMAIL already belongs to a non-admin account; admin was not seeded.");
    return;
  }

  const usernameTaken = await User.exists({ username: env.ADMIN_USERNAME }).collation(CASE_INSENSITIVE);
  await User.create({
    id: generateId("u"),
    email,
    username: usernameTaken ? `${env.ADMIN_USERNAME}_${Date.now().toString(36)}`.slice(0, 30) : env.ADMIN_USERNAME,
    passwordHash: await bcrypt.hash(password, BCRYPT_ROUNDS),
    role: "admin",
  });
  logger.info("Seeded admin account");
};
