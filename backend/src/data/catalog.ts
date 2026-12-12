import type { IMovie } from "../models/index.js";
import { posterFor, PUBLIC_DOMAIN_FILMS, publicDomainId } from "./publicDomain.js";

type SeedMovie = Omit<IMovie, "createdAt" | "updatedAt">;

/**
 * Mixkit retired its old `/videos/preview/mixkit-<slug>-<id>-large.mp4` URLs (they now answer 403).
 * Admin rows created before the move may still store them, so rewrite to the current URL on the way out.
 */
const LEGACY_MIXKIT = /^https:\/\/assets\.mixkit\.co\/videos\/preview\/mixkit-[a-z0-9-]*?-(\d+)-large\.mp4$/i;
export const normalizeTrailerUrl = (url: string): string => {
  const m = LEGACY_MIXKIT.exec(url);
  return m ? `https://assets.mixkit.co/videos/${m[1]}/${m[1]}-720.mp4` : url;
};

/** Ids of the made-up titles the first version shipped with; removed on boot. */
export const LEGACY_SEED_IDS = ["1", "2", "3", "4", "5", "6", "7", "8"];

const formatRuntime = (minutes: number) => `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, "0")}m`;

/**
 * The always-available catalog: real public-domain films that stream in full.
 * Popularity follows the curated order (best known first).
 */
export const SEED_MOVIES: SeedMovie[] = PUBLIC_DOMAIN_FILMS.map((f, i) => ({
  id: publicDomainId(f),
  title: f.title,
  poster: posterFor(f.slug),
  rating: 0,
  duration: formatRuntime(f.runtime),
  runtime: f.runtime,
  year: f.year,
  description: f.description,
  genre: f.genre,
  genres: f.genre.split(",").map((g) => g.trim()),
  subgenres: f.subgenres,
  cast: f.cast,
  directors: f.directors,
  mediaType: "movie",
  source: "archive",
  popularity: Math.max(1, 100 - i * 2),
  isHorror: true,
  archiveId: f.archiveId,
  archiveFile: f.file,
}));

/** Demo community members (non-production by default; see SEED_DEMO_DATA). */
export const DEMO_USERS = [
  {
    id: "u_demo_nightwatcher",
    username: "NightWatcher",
    email: "nightwatcher@phantomveil.app",
    favoriteGenre: "Supernatural Horror",
    watchlist: ["pd-nosferatu", "pd-carnival-of-souls", "pd-house-on-haunted-hill"],
  },
  {
    id: "u_demo_graveyardshift",
    username: "GraveyardShift",
    email: "graveyardshift@phantomveil.app",
    favoriteGenre: "Zombie Apocalypse",
    watchlist: ["pd-night-of-the-living-dead", "pd-white-zombie"],
  },
];

export const DEMO_PASSWORD = "Phantom123";
