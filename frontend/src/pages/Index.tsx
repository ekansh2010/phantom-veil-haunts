import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Check, Clock, Info, Play, Plus, Star } from "lucide-react";
import IntroScreen from "@/components/IntroScreen";
import Navbar from "@/components/Navbar";
import HeroGraveyard from "@/components/HeroGraveyard";
import MovieRow from "@/components/MovieRow";
import FogEffect from "@/components/FogEffect";
import SiteFooter from "@/components/SiteFooter";
import Theater, { type TheaterMode } from "@/components/Theater";
import { NO_POSTER } from "@/components/MovieCard";
import { useWatchlist } from "@/hooks/useWatchlist";
import type { Movie } from "@/data/movies";
import { browseHrefForRow, playOptions, type Category } from "@/lib/movies";
import { continueWatching, type WatchProgress } from "@/lib/watchProgress";

const ROW_SUBTITLES: Record<string, string> = {
  free: "Complete public-domain films. Press play, no sign-up.",
  silent: "Expressionist shadows from the 1920s.",
  "drive-in": "Atomic monsters and mad scientists from the 1950s and '60s.",
};

/** Big billboard for one film, with Play wired straight to the player. */
const Spotlight = ({ movie, onPlay }: { movie: Movie; onPlay: (mode: TheaterMode) => void }) => {
  const watchlist = useWatchlist(movie.id);
  const opts = playOptions(movie);
  const runtime = movie.runtime ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m` : movie.duration;

  return (
    <section aria-label="Featured film" className="relative mx-4 md:mx-12 mb-6 overflow-hidden rounded-2xl ring-1 ring-white/10 bg-deep-black shadow-[0_30px_80px_-30px_rgba(0,0,0,0.95)]">
      <img
        src={movie.backdrop || movie.poster || NO_POSTER}
        alt=""
        aria-hidden
        className={`absolute inset-0 w-full h-full object-cover ${movie.backdrop ? "opacity-60" : "opacity-35 blur-xl scale-110"}`}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-deep-black via-deep-black/85 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-deep-black via-transparent to-transparent" />

      <div className="relative grid md:grid-cols-[1fr_auto] gap-8 items-center p-6 md:p-12 min-h-[420px]">
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-primary">{opts.film ? "Tonight's free feature" : "Featured"}</p>
          <h2 className="mt-3 text-3xl md:text-5xl font-bold tracking-tight text-foreground leading-tight">{movie.title}</h2>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-foreground/70">
            {movie.rating > 0 && (
              <span className="inline-flex items-center gap-1 text-amber-300 font-semibold">
                <Star size={14} fill="currentColor" /> {movie.rating.toFixed(1)}
              </span>
            )}
            <span>{movie.year}</span>
            {runtime && (
              <span className="inline-flex items-center gap-1">
                <Clock size={13} /> {runtime}
              </span>
            )}
            {movie.directors?.[0] && <span>Dir. {movie.directors[0]}</span>}
          </div>
          <p className="mt-4 text-foreground/80 leading-relaxed line-clamp-3">{movie.description}</p>
          {movie.cast.length > 0 && <p className="mt-3 text-sm text-muted-foreground">Starring {movie.cast.slice(0, 3).join(", ")}</p>}

          <div className="mt-6 flex flex-wrap gap-3">
            {opts.film || opts.trailer ? (
              <button
                onClick={() => onPlay(opts.film ? "film" : "trailer")}
                className="btn-horror px-7 py-3 rounded-lg inline-flex items-center gap-2 font-semibold text-primary-foreground"
              >
                <Play size={17} className="fill-current" /> {opts.film ? "Watch now" : "Play trailer"}
              </button>
            ) : null}
            <Link
              to={`/movie/${movie.id}`}
              className="px-6 py-3 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 text-foreground inline-flex items-center gap-2 transition-colors"
            >
              <Info size={17} /> Details
            </Link>
            <button
              onClick={watchlist.toggle}
              disabled={watchlist.disabled}
              aria-pressed={watchlist.inList}
              className="px-4 py-3 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 text-foreground inline-flex items-center gap-2 transition-colors disabled:opacity-60"
              aria-label={watchlist.inList ? "Remove from My List" : "Add to My List"}
            >
              {watchlist.inList ? <Check size={17} className="text-primary" /> : <Plus size={17} />}
            </button>
          </div>
        </div>
        <img
          src={movie.poster || NO_POSTER}
          alt={`${movie.title} poster`}
          className="hidden md:block w-56 lg:w-64 aspect-[2/3] object-cover rounded-xl ring-1 ring-white/10 shadow-[0_30px_60px_-20px_rgba(0,0,0,1)] rotate-2"
        />
      </div>
    </section>
  );
};

/** One pick per day from the top of the first row, so the billboard changes but isn't random per visit. */
const pickFeatured = (categories: Category[]): Movie | undefined => {
  const pool = categories[0]?.movies.filter((m) => m.stream).slice(0, 8) ?? [];
  const list = pool.length ? pool : (categories[0]?.movies.slice(0, 8) ?? []);
  if (!list.length) return undefined;
  const day = Math.floor(Date.now() / 86_400_000);
  return list[day % list.length];
};

const Index = () => {
  const [showIntro, setShowIntro] = useState(() => {
    try {
      return !sessionStorage.getItem("pv_intro_shown");
    } catch {
      return false;
    }
  });
  const [categories, setCategories] = useState<Category[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [playing, setPlaying] = useState<{ movie: Movie; mode: TheaterMode } | null>(null);
  const [progress, setProgress] = useState<WatchProgress[]>(() => continueWatching());
  const { hash } = useLocation();

  const handleIntroComplete = useCallback(() => {
    try {
      sessionStorage.setItem("pv_intro_shown", "true");
    } catch {
      /* ignore */
    }
    setShowIntro(false);
  }, []);

  const load = useCallback(() => {
    setStatus("loading");
    fetch("/api/movies")
      .then((res) => {
        if (!res.ok) throw new Error(String(res.status));
        return res.json();
      })
      .then((data) => {
        setCategories(Array.isArray(data) ? data : []);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, []);

  useEffect(load, [load]);

  useEffect(() => {
    const refresh = () => setProgress(continueWatching());
    window.addEventListener("pv:progress", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("pv:progress", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  // Deep links such as /#movies or /#free scroll to that section once rows are in.
  useEffect(() => {
    if (!hash || status !== "ready") return;
    const target = hash.slice(1) === "movies" ? "movies-catalog" : hash.slice(1);
    const t = setTimeout(() => document.getElementById(target)?.scrollIntoView({ behavior: "smooth" }), 150);
    return () => clearTimeout(t);
  }, [hash, status]);

  const featured = useMemo(() => pickFeatured(categories), [categories]);

  // Continue watching: titles in the catalog the viewer has started (summaries come from the rows).
  const byId = useMemo(() => new Map(categories.flatMap((c) => c.movies).map((m) => [m.id, m])), [categories]);
  const continueRow = progress
    .map((p) => byId.get(p.id) ?? ({ id: p.id, title: p.title, poster: p.poster, rating: 0, duration: "", year: 0, description: "", genre: "", cast: [] } as Movie))
    .slice(0, 12);
  const progressMap = Object.fromEntries(progress.map((p) => [p.id, p.time / p.duration]));

  return (
    <>
      {showIntro && <IntroScreen onComplete={handleIntroComplete} />}
      <div className="min-h-screen bg-background">
        <Navbar />
        <HeroGraveyard onEnterHorror={() => document.getElementById("movies-catalog")?.scrollIntoView({ behavior: "smooth" })} />

        <div id="movies-catalog" className="relative z-10 overflow-x-clip -mt-20 pt-10 pb-8 bg-gradient-to-b from-transparent via-deep-black/70 to-background">
          <div className="pointer-events-none absolute top-10 left-1/4 w-96 h-96 bg-red-950/15 rounded-full blur-[100px]" />

          {status === "loading" && (
            <div className="px-4 md:px-12 space-y-10" aria-busy="true" aria-label="Loading films">
              <div className="h-[420px] rounded-2xl bg-muted/30 animate-pulse" />
              {[0, 1].map((r) => (
                <div key={r}>
                  <div className="h-6 w-56 rounded bg-muted/40 mb-4 animate-pulse" />
                  <div className="flex gap-4 overflow-hidden">
                    {Array.from({ length: 7 }, (_, i) => (
                      <div key={i} className="w-[170px] flex-shrink-0 aspect-[2/3] rounded-lg bg-muted/30 animate-pulse" />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {status === "error" && (
            <div className="mx-4 md:mx-12 rounded-xl border border-white/10 bg-muted/20 p-10 text-center">
              <p className="text-foreground font-medium">We couldn't load the library.</p>
              <p className="text-sm text-muted-foreground mt-1">Check your connection and try again.</p>
              <button onClick={load} className="btn-horror mt-5 px-5 py-2.5 rounded-lg text-sm font-semibold text-primary-foreground">
                Try again
              </button>
            </div>
          )}

          {status === "ready" && (
            <>
              {featured && <Spotlight movie={featured} onPlay={(mode) => setPlaying({ movie: featured, mode })} />}

              {continueRow.length > 0 && (
                <MovieRow id="continue" title="Continue watching" subtitle="Saved on this device." movies={continueRow} progress={progressMap} />
              )}

              {categories.map((cat) => (
                <MovieRow
                  key={cat.key ?? cat.title}
                  id={cat.key}
                  title={cat.title}
                  subtitle={cat.key ? ROW_SUBTITLES[cat.key] : undefined}
                  movies={cat.movies}
                  href={browseHrefForRow(cat.key)}
                />
              ))}
            </>
          )}
        </div>

        <SiteFooter />
        <FogEffect />
      </div>
      {playing && <Theater movie={playing.movie} mode={playing.mode} onClose={() => setPlaying(null)} />}
    </>
  );
};

export default Index;
