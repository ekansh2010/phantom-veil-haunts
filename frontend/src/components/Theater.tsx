import { useCallback, useEffect, useRef, useState } from "react";
import { RotateCcw, X } from "lucide-react";
import type { Movie } from "@/data/movies";
import { youtubeEmbedUrl } from "@/lib/movies";
import { clearProgress, formatClock, getProgress, isFinished, saveProgress } from "@/lib/watchProgress";

export type TheaterMode = "film" | "trailer";

const SAVE_EVERY_MS = 5_000;

/**
 * Full-screen player. "film" streams the full movie on the page (public-domain copies from
 * Wikimedia Commons or the Internet Archive), falls back to a second copy if the first
 * won't load, and remembers where you stopped; "trailer" plays the official YouTube trailer.
 */
const Theater = ({ movie, mode, onClose }: { movie: Movie; mode: TheaterMode; onClose: () => void }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastSave = useRef(0);
  const [resumedAt, setResumedAt] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const [buffering, setBuffering] = useState(true);
  // If the main copy can't load (host busy, codec unsupported), switch to the backup copy.
  const [onFallback, setOnFallback] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const stream = movie.stream;
  const source = stream && (onFallback && stream.fallback ? { url: stream.fallback.url, provider: stream.fallback.provider, quality: stream.fallback.quality } : stream);

  const onVideoError = () => {
    if (stream?.fallback && !onFallback) {
      setOnFallback(true);
      setBuffering(true);
    } else setFailed(true);
  };

  const persist = useCallback(() => {
    const v = videoRef.current;
    if (mode !== "film" || !v || !Number.isFinite(v.duration) || v.currentTime < 5) return;
    if (isFinished({ time: v.currentTime, duration: v.duration })) clearProgress(movie.id);
    else saveProgress({ id: movie.id, title: movie.title, poster: movie.poster, time: v.currentTime, duration: v.duration });
  }, [mode, movie.id, movie.title, movie.poster]);

  const close = useCallback(() => {
    persist();
    onClose();
  }, [persist, onClose]);

  // Esc closes, the page behind doesn't scroll, focus starts on the close button.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [close]);

  // Save on tab close / navigation away.
  useEffect(() => {
    window.addEventListener("pagehide", persist);
    return () => {
      window.removeEventListener("pagehide", persist);
      persist();
    };
  }, [persist]);

  const onLoadedMetadata = () => {
    const v = videoRef.current;
    const saved = getProgress(movie.id);
    if (v && saved && saved.time > 30 && !isFinished(saved)) {
      v.currentTime = saved.time;
      setResumedAt(saved.time);
    }
  };

  const onTimeUpdate = () => {
    if (Date.now() - lastSave.current < SAVE_EVERY_MS) return;
    lastSave.current = Date.now();
    persist();
  };

  const startOver = () => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = 0;
    clearProgress(movie.id);
    setResumedAt(null);
    void v.play().catch(() => undefined);
  };

  const label = mode === "film" ? movie.title : `${movie.title}: trailer`;

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col" role="dialog" aria-modal="true" aria-label={label}>
      <div className="flex items-center gap-4 px-4 md:px-8 py-3 bg-gradient-to-b from-black to-black/0">
        <div className="min-w-0 flex-1">
          <p className="text-[10px] uppercase tracking-[0.3em] text-primary">{mode === "film" ? "Now playing · full movie" : "Official trailer"}</p>
          <h2 className="text-base md:text-lg font-semibold text-foreground truncate">{movie.title}</h2>
        </div>
        {mode === "film" && source && (
          <p className="hidden sm:flex items-center gap-2 text-xs text-muted-foreground">
            {source.quality && (
              <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold tracking-wider ${source.quality && parseInt(source.quality) >= 700 ? "bg-white text-black" : "bg-white/10 text-white/80"}`}>
                {source.quality}
              </span>
            )}
            Public domain · {source.provider}
          </p>
        )}
        <button
          ref={closeRef}
          onClick={close}
          aria-label="Close player"
          className="p-2 rounded-full bg-white/5 hover:bg-primary text-foreground transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
        >
          <X size={22} />
        </button>
      </div>

      <div className="relative flex-1 min-h-0 flex items-center justify-center px-0 md:px-8 pb-4 md:pb-8">
        {mode === "film" && source ? (
          failed ? (
            <div className="max-w-md text-center px-6">
              <p className="text-foreground font-medium">The stream didn't load.</p>
              <p className="text-sm text-muted-foreground mt-2">The film's host may be busy for a moment. Your place is saved, so try again in a few seconds.</p>
              <div className="flex flex-wrap justify-center gap-3 mt-5">
                <button
                  onClick={() => {
                    setFailed(false);
                    setOnFallback(false);
                    setAttempt((n) => n + 1);
                    setBuffering(true);
                  }}
                  className="btn-horror px-5 py-2.5 rounded-lg text-sm font-medium text-primary-foreground"
                >
                  Try again
                </button>
              </div>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                key={`${source.url}#${attempt}`}
                src={source.url}
                poster={movie.backdrop || undefined}
                className="w-full h-full max-h-full bg-black object-contain"
                controls
                autoPlay
                playsInline
                preload="metadata"
                onLoadedMetadata={onLoadedMetadata}
                onTimeUpdate={onTimeUpdate}
                onPause={persist}
                onWaiting={() => setBuffering(true)}
                onPlaying={() => setBuffering(false)}
                onCanPlay={() => setBuffering(false)}
                onError={onVideoError}
              />
              {buffering && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden>
                  <div className="w-12 h-12 border-4 border-primary/80 border-t-transparent rounded-full animate-spin" />
                </div>
              )}
              {resumedAt !== null && (
                <div className="absolute top-3 left-1/2 -translate-x-1/2 flex items-center gap-3 rounded-full bg-black/80 border border-white/10 pl-4 pr-1.5 py-1.5 text-xs text-foreground shadow-lg">
                  Resumed at {formatClock(resumedAt)}
                  <button onClick={startOver} className="inline-flex items-center gap-1 rounded-full bg-white/10 hover:bg-white/20 px-3 py-1 transition-colors">
                    <RotateCcw size={12} /> Start over
                  </button>
                </div>
              )}
            </>
          )
        ) : movie.trailerKey ? (
          <div className="w-full max-w-6xl aspect-video">
            <iframe
              src={youtubeEmbedUrl(movie.trailerKey)}
              title={label}
              className="w-full h-full border-0 rounded-lg"
              allowFullScreen
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            />
          </div>
        ) : movie.trailer ? (
          <video src={movie.trailer} className="w-full h-full object-contain" controls autoPlay playsInline />
        ) : null}
      </div>
    </div>
  );
};

export default Theater;
