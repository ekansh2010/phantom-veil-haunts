import bcrypt from "bcryptjs";
import { afterEach, describe, expect, it } from "vitest";
import { env } from "../../src/config/env";
import { DEMO_PASSWORD, SEED_MOVIES } from "../../src/data/catalog";
import { seedDatabase } from "../../src/database/seed";
import { Movie, SyncState, User, WatchlistEntry } from "../../src/models";
import { api } from "../helpers";

const original = { SEED_DEMO_DATA: env.SEED_DEMO_DATA, ADMIN_EMAIL: env.ADMIN_EMAIL, ADMIN_PASSWORD: env.ADMIN_PASSWORD };

afterEach(() => {
  Object.assign(env, original);
});

describe("seedDatabase", () => {
  it("always seeds the public-domain library, but no users without demo data or admin config", async () => {
    await seedDatabase();
    expect(await Movie.countDocuments({ source: "archive" })).toBe(SEED_MOVIES.length);
    expect(await User.countDocuments()).toBe(0);
  });

  it("retires the made-up titles and TVmaze shows earlier versions stored, with their watchlist entries", async () => {
    await Movie.create([
      { id: "3", title: "The Whisper", year: 2025, source: "seed" },
      { id: "tv-30", title: "Some Show", year: 2011, source: "tvmaze", mediaType: "tv" },
      { id: "pv_custom", title: "Admin pick", year: 1999, source: "admin" },
    ]);
    await WatchlistEntry.create([
      { userId: "u1", movieId: "3" },
      { userId: "u1", movieId: "tv-30" },
      { userId: "u1", movieId: "pv_custom" },
    ]);
    await seedDatabase();
    expect(await Movie.exists({ id: "3" })).toBeNull();
    expect(await Movie.exists({ id: "tv-30" })).toBeNull();
    expect(await Movie.exists({ id: "pv_custom" })).not.toBeNull();
    expect((await WatchlistEntry.find().lean()).map((w) => w.movieId)).toEqual(["pv_custom"]);
  });

  it("creates the admin from ADMIN_EMAIL/ADMIN_PASSWORD (hashed) who can log in", async () => {
    Object.assign(env, { ADMIN_EMAIL: "admin@phantomveil.test", ADMIN_PASSWORD: "VeryStrong123" });
    await seedDatabase();
    const admin = await User.findOne({ email: "admin@phantomveil.test" }).lean();
    expect(admin?.role).toBe("admin");
    expect(await bcrypt.compare("VeryStrong123", admin!.passwordHash)).toBe(true);
    const login = await api().post("/api/auth/login").send({ email: "admin@phantomveil.test", password: "VeryStrong123" });
    expect(login.status).toBe(200);
    expect(login.body.user.role).toBe("admin");
  });

  it("never promotes an existing account that registered with the admin email", async () => {
    await api().post("/api/auth/register").send({ email: "admin@phantomveil.test", password: "Squatter123" });
    Object.assign(env, { ADMIN_EMAIL: "admin@phantomveil.test", ADMIN_PASSWORD: "VeryStrong123" });
    await seedDatabase();
    expect((await User.findOne({ email: "admin@phantomveil.test" }).lean())?.role).toBe("user");
  });

  it("seeds the catalog, demo users and watchlists when SEED_DEMO_DATA is on", async () => {
    env.SEED_DEMO_DATA = true;
    await seedDatabase();
    expect(await Movie.countDocuments()).toBe(SEED_MOVIES.length);
    const demo = await User.findOne({ username: "NightWatcher" }).lean();
    expect(demo).not.toBeNull();
    expect(await bcrypt.compare(DEMO_PASSWORD, demo!.passwordHash)).toBe(true);
    expect(await WatchlistEntry.countDocuments({ userId: demo!.id })).toBe(3);
    // Non-production fallback admin
    expect(await User.countDocuments({ role: "admin" })).toBe(1);
  });

  it("is idempotent: the library is rewritten only when its bundled data changes", async () => {
    env.SEED_DEMO_DATA = true;
    await seedDatabase();
    await Movie.updateOne({ id: "pd-nosferatu" }, { title: "Edited by admin" });
    await Movie.deleteOne({ id: "pd-the-bat" });
    await seedDatabase();
    await seedDatabase();
    expect(await Movie.countDocuments()).toBe(SEED_MOVIES.length - 1);
    expect((await Movie.findOne({ id: "pd-nosferatu" }).lean())?.title).toBe("Edited by admin");
    // A new catalog version (e.g. a deploy that fixes a film) restores the curated data.
    await SyncState.updateOne({ key: "archive-catalog" }, { $set: { version: "old" } });
    await seedDatabase();
    expect(await Movie.countDocuments()).toBe(SEED_MOVIES.length);
    expect((await Movie.findOne({ id: "pd-nosferatu" }).lean())?.title).toBe("Nosferatu");
    expect(await User.countDocuments({ username: "NightWatcher" })).toBe(1);
    expect(await User.countDocuments({ role: "admin" })).toBe(1);
  });
});
