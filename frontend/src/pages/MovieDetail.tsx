import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Check, Clock, ExternalLink, Film, Play, Plus, Star, Tv } from "lucide-react";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import MovieRow from "@/components/MovieRow";
import SiteFooter from "@/components/SiteFooter";
import WhereToWatch from "@/components/WhereToWatch";
import Theater, { type TheaterMode } from "@/components/Theater";
import { NO_POSTER } from "@/components/MovieCard";
import { useWatchlist } from "@/hooks/useWatchlist";
import { formatVotes, playOptions } from "@/lib/movies";
import { formatClock, getProgress, isFinished } from "@/lib/watchProgress";
import type { Movie } from "@/data/movies";

const usePageTitle = (title?: string) => {
  useEffect(() => {
    if (!title) return;
    const prev = document.title;
    document.title = `${title} · Phantom Veil`;
    return () => {
      document.title = prev;
    };
  }, [title]);
};

const MovieDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [search, setSearch] = useSearchParams();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [similar, setSimilar] = useState<Movie[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "missing" | "error">("loading");
  const [player, setPlayer] = useState<TheaterMode | null>(null);
  const [progressTick, setProgressTick] = useState(0);
  const watchlist = useWatchlist(movie?.id);
  usePageTitle(movie?.title);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setStatus("loading");
    setPlayer(null);
    setSimilar([]);
    fetch(`/api/movies/${encodeURIComponent(id)}`)
      .then(async (res) => {
        if (res.status === 404) return null;
        if (!res.ok) throw new Error(String(res.status));
        return (await res.json()) as Movie;
      })
      .then((data) => {
        if (cancelled) return;
        if (!data) return setStatus("missing");
        // Bundled films linked to TMDB are served under their TMDB id: keep one canonical URL.
        if (data.id !== id) {
          navigate(`/movie/${data.id}${window.location.search}`, { replace: true });
          return;
        }
        setMovie(data);
        setStatus("ready");
      })
      .catch(() => !cancelled && setStatus("error"));

    fetch(`/api/movies/${encodeURIComponent(id)}/similar`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => !cancelled && Array.isArray(data) && setSimilar(data))
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [id, navigate]);

  // /movie/:id?play=1 opens the player straight away (used by "Play" buttons elsewhere).
  useEffect(() => {
    if (!movie || !search.get("play")) return;
    const opts = playOptions(movie);
    if (opts.film) setPlayer("film");
    else if (opts.trailer) setPlayer("trailer");
    const next = new URLSearchParams(search);
    next.delete("play");
    setSearch(next, { replace: true });
  }, [movie, search, setSearch]);

  useEffect(() => {
    const onProgress = () => setProgressTick((t) => t + 1);
    window.addEventListener("pv:progress", onProgress);
    return () => window.removeEventListener("pv:progress", onProgress);
  }, []);

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="relative min-h-[78vh] flex items-end px-4 md:px-16 pb-12 pt-28">
          <div className="flex gap-10 items-end w-full animate-pulse">
            <div className="hidden md:block w-60 aspect-[2/3] rounded-xl bg-muted/60" />
            <div className="flex-1 max-w-2xl space-y-4">
              <div className="h-4 w-40 rounded bg-muted/60" />
              <div className="h-12 w-3/4 rounded bg-muted/60" />
              <div className="h-4 w-1/2 rounded bg-muted/60" />
              <div className="h-20 w-full rounded bg-muted/40" />
              <div className="h-12 w-72 rounded bg-muted/60" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (status !== "ready" || !movie) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="min-h-[80vh] flex flex-col items-center justify-center gap-4 px-6 text-center">
          <p className="font-horror text-4xl text-primary text-glow-red">{status === "missing" ? "Lost in the fog" : "The veil is thick tonight"}</p>
          <p className="text-muted-foreground max-w-md">
            {status === "missing" ? "We couldn't find that film. It may have been removed from the library." : "We couldn't load this film. Check your connection and try again."}
          </p>
          <div className="flex gap-3 mt-2">
            {status === "error" && (
              <button onClick={() => window.location.reload()} className="btn-horror px-5 py-2.5 rounded-lg text-sm font-medium text-primary-foreground">
                Try again
              </button>
            )}
            <Link to="/browse" className="px-5 py-2.5 rounded-lg border border-border text-sm hover:bg-muted transition-colors">
              Browse the library
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const opts = playOptions(movie);
  void progressTick; // re-read progress when the player saves it
  const saved = opts.film ? getProgress(movie.id) : null;
  const resume = saved && saved.time > 30 && !isFinished(saved) ? saved : null;
  const heroImage = movie.backdrop || movie.poster || NO_POSTER;
  const genreChips = movie.genres?.length ? movie.genres : movie.genre.split(",").map((g) => g.trim()).filter(Boolean);
  const runtime = movie.runtime ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m` : movie.duration;
  const providers = movie.providers;
  const hasProviders = Boolean(providers && (["flatrate", "free", "ads", "rent", "buy"] as const).some((k) => providers[k]?.length));
  const trailerSearch = `https://www.youtube.com/results?search_query=${encodeURIComponent(`${movie.title} ${movie.year} official trailer`)}`;

  const primary = opts.film ? (
    <button
      onClick={() => setPlayer("film")}
      className="btn-horror px-7 py-3.5 rounded-lg inline-flex items-center gap-2.5 font-semibold text-primary-foreground"
    >
      <Play size={18} className="fill-current" />
      {resume ? `Resume · ${formatClock(resume.duration - resume.time)} left` : "Watch full movie"}
    </button>
  ) : opts.trailer ? (
    <button onClick={() => setPlayer("trailer")} className="btn-horror px-7 py-3.5 rounded-lg inline-flex items-center gap-2.5 font-semibold text-primary-foreground">
      <Play size={18} className="fill-current" /> Play trailer
    </button>
  ) : hasProviders ? (
    <a href="#where-to-watch" className="btn-horror px-7 py-3.5 rounded-lg inline-flex items-center gap-2.5 font-semibold text-primary-foreground">
      <Tv size={18} /> Where to watch
    </a>
  ) : (
    <a href={trailerSearch} target="_blank" rel="noopener noreferrer" className="btn-horror px-7 py-3.5 rounded-lg inline-flex items-center gap-2.5 font-semibold text-primary-foreground">
      <Play size={18} className="fill-current" /> Find the trailer <ExternalLink size={14} />
    </a>
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <header className="relative min-h-[82vh] flex items-end overflow-hidden">
        <img
          src={heroImage}
          alt=""
          aria-hidden
          className={`absolute inset-0 w-full h-full object-cover ${movie.backdrop ? "opacity-70" : "opacity-40 blur-2xl scale-110"}`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/75 to-background/20" />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/60 to-transparent" />

        <div className="relative z-10 w-full px-4 md:px-16 pt-28 pb-12 flex flex-col md:flex-row gap-8 md:gap-12 md:items-end">
          <motion.img
            src={movie.poster || NO_POSTER}
            alt={`${movie.title} poster`}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-40 md:w-60 lg:w-64 aspect-[2/3] object-cover rounded-xl ring-1 ring-white/10 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.95)]"
            onError={(e) => {
              if (!e.currentTarget.src.endsWith(NO_POSTER)) e.currentTarget.src = NO_POSTER;
            }}
          />
          <div className="max-w-3xl">
            <button onClick={() => (window.history.length > 1 ? navigate(-1) : navigate("/"))} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-5 transition-colors">
              <ArrowLeft size={16} /> Back
            </button>

            <div className="flex flex-wrap items-center gap-2 mb-3">
              {opts.film && (
                <span className="rounded bg-primary px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary-foreground">Full movie · Free</span>
              )}
              {movie.certification && <span className="rounded border border-foreground/40 px-1.5 py-0.5 text-[10px] font-semibold text-foreground/80">{movie.certification}</span>}
            </div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="text-4xl md:text-6xl font-bold tracking-tight text-foreground leading-[1.05]"
            >
              {movie.title}
            </motion.h1>
            {movie.originalTitle && movie.originalTitle !== movie.title && <p className="text-sm text-muted-foreground mt-2 italic">{movie.originalTitle}</p>}
            {movie.tagline && <p className="mt-3 text-primary/90 italic">&ldquo;{movie.tagline}&rdquo;</p>}

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-4 text-sm text-foreground/75">
              {movie.rating > 0 && (
                <span className="inline-flex items-center gap-1.5 text-amber-300 font-semibold">
                  <Star size={15} fill="currentColor" /> {movie.rating.toFixed(1)}
                  {movie.voteCount ? <span className="text-xs text-muted-foreground font-normal">({formatVotes(movie.voteCount)} votes on TMDB)</span> : null}
                </span>
              )}
              <span>{movie.year}</span>
              {runtime && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock size={14} /> {runtime}
                </span>
              )}
              {movie.directors?.length ? <span>Directed by <span className="text-foreground">{movie.directors.join(", ")}</span></span> : null}
            </div>

            <div className="flex flex-wrap gap-2 mt-4">
              {genreChips.map((g) => (
                <span key={g} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-foreground/80">
                  {g}
                </span>
              ))}
            </div>

            <p className="mt-5 text-foreground/85 max-w-2xl leading-relaxed">{movie.description}</p>

            <div className="flex flex-wrap gap-3 mt-7">
              {primary}
              {opts.film && opts.trailer && movie.trailerKey && (
                <button
                  onClick={() => setPlayer("trailer")}
                  className="px-6 py-3.5 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 text-foreground inline-flex items-center gap-2 transition-colors"
                >
                  <Film size={18} /> Trailer
                </button>
              )}
              <button
                onClick={watchlist.toggle}
                disabled={watchlist.disabled}
                aria-pressed={watchlist.inList}
                className="px-6 py-3.5 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 text-foreground inline-flex items-center gap-2 transition-colors disabled:opacity-60"
              >
                {watchlist.inList ? <Check size={18} className="text-primary" /> : <Plus size={18} />}
                {watchlist.inList ? "In My List" : "My List"}
              </button>
            </div>

            {!movie.castDetails?.length && movie.cast.length > 0 && (
              <p className="mt-6 text-sm text-muted-foreground">
                Starring <span className="text-foreground/85">{movie.cast.join(", ")}</span>
              </p>
            )}
          </div>
        </div>
      </header>

      <main className="px-4 md:px-16 space-y-14 py-10">
        {movie.stream && (
          <section aria-labelledby="stream-heading" className="rounded-xl border border-white/10 bg-gradient-to-br from-red-950/30 to-transparent p-5 md:p-6 flex flex-col md:flex-row md:items-center gap-4 md:gap-8">
            <div className="flex-1">
              <h2 id="stream-heading" className="text-lg font-semibold text-foreground">
                Free to watch, legally
              </h2>
              <p className="text-sm text-muted-foreground mt-1 max-w-2xl">
                {movie.title} is in the public domain. The full film plays right here{movie.stream.quality ? ` in ${movie.stream.quality}` : ""}, streamed from{" "}
                {movie.stream.provider === "Internet Archive" ? "the Internet Archive" : movie.stream.provider}, with no sign-up and no ads. Your place is saved on this
                device so you can pick up where you left off.
              </p>
            </div>
            <div className="flex items-center gap-3">
              {movie.stream.quality && (
                <span
                  className={`rounded px-2 py-1 text-xs font-bold tracking-wider ${movie.stream.hd ? "bg-white text-black" : "bg-white/10 text-white/80"}`}
                  aria-label={`Quality ${movie.stream.quality}`}
                >
                  {movie.stream.hd ? `HD · ${movie.stream.quality}` : `SD · ${movie.stream.quality}`}
                </span>
              )}
              <button onClick={() => setPlayer("film")} className="btn-horror px-5 py-2.5 rounded-lg text-sm font-semibold text-primary-foreground inline-flex items-center gap-2">
                <Play size={15} className="fill-current" /> {resume ? "Resume" : "Play"}
              </button>
            </div>
          </section>
        )}

        {movie.castDetails && movie.castDetails.length > 0 && (
          <section aria-labelledby="cast-heading">
            <h2 id="cast-heading" className="text-xl md:text-2xl font-semibold text-foreground mb-5">
              Cast
            </h2>
            <ul className="flex gap-4 overflow-x-auto pb-2" style={{ scrollbarWidth: "thin" }}>
              {movie.castDetails.map((c) => (
                <li key={`${c.name}-${c.character}`} className="flex-shrink-0 w-28 text-center">
                  <div className="w-28 h-36 rounded-lg overflow-hidden bg-muted/40 ring-1 ring-white/5 flex items-center justify-center">
                    {c.profile ? (
                      <img src={c.profile} alt={c.name} loading="lazy" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-3xl font-semibold text-muted-foreground">{c.name.charAt(0)}</span>
                    )}
                  </div>
                  <p className="text-xs text-foreground mt-2 font-medium leading-tight">{c.name}</p>
                  {c.character && <p className="text-[11px] text-muted-foreground leading-tight">{c.character}</p>}
                </li>
              ))}
            </ul>
          </section>
        )}

        {movie.tmdbId !== undefined && (
          <div id="where-to-watch" className="scroll-mt-24">
            <WhereToWatch providers={providers ?? null} />
          </div>
        )}
      </main>

      {similar.length > 0 && (
        <div className="pb-12">
          <MovieRow title="More like this" movies={similar} />
        </div>
      )}

      <SiteFooter />

      {player && <Theater movie={movie} mode={player} onClose={() => setPlayer(null)} />}
    </div>
  );
};

export default MovieDetail;
