/**
 * Where the viewer stopped in each full-length film, kept in this browser only.
 * Powers "Continue watching" and resuming playback.
 */
export interface WatchProgress {
  id: string;
  title: string;
  poster: string;
  /** Seconds watched. */
  time: number;
  /** Seconds in the film. */
  duration: number;
  updatedAt: number;
}

const KEY = "pv_watch_progress";
const MAX_ENTRIES = 30;
/** Within this many seconds of the end the film counts as finished. */
const FINISHED_MARGIN = 90;

const readAll = (): Record<string, WatchProgress> => {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
};

const writeAll = (all: Record<string, WatchProgress>) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
    window.dispatchEvent(new Event("pv:progress"));
  } catch {
    /* storage unavailable: progress just isn't remembered */
  }
};

export const isFinished = (p: Pick<WatchProgress, "time" | "duration">) => p.duration > 0 && p.time >= p.duration - FINISHED_MARGIN;

export const getProgress = (id: string): WatchProgress | null => readAll()[id] ?? null;

export const saveProgress = (entry: Omit<WatchProgress, "updatedAt">) => {
  if (!Number.isFinite(entry.time) || !Number.isFinite(entry.duration) || entry.duration <= 0) return;
  const all = readAll();
  all[entry.id] = { ...entry, updatedAt: Date.now() };
  // Keep the most recent entries only.
  const kept = Object.values(all)
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, MAX_ENTRIES);
  writeAll(Object.fromEntries(kept.map((p) => [p.id, p])));
};

export const clearProgress = (id: string) => {
  const all = readAll();
  delete all[id];
  writeAll(all);
};

/** Films started but not finished, most recent first. */
export const continueWatching = (): WatchProgress[] =>
  Object.values(readAll())
    .filter((p) => p.time > 30 && !isFinished(p))
    .sort((a, b) => b.updatedAt - a.updatedAt);

export const formatClock = (seconds: number) => {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
};
