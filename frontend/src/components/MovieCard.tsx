import { Link } from "react-router-dom";
import { Play, Star } from "lucide-react";
import type { Movie } from "@/data/movies";

export const NO_POSTER = "/posters/no-poster.svg";

const MovieCard = ({ movie, progress }: { movie: Movie; progress?: number }) => {
  const playable = Boolean(movie.stream);
  return (
    <Link
      to={`/movie/${movie.id}`}
      className="group relative block flex-shrink-0 w-[150px] sm:w-[170px] md:w-[190px] focus-visible:outline-none"
      aria-label={`${movie.title} (${movie.year})${playable ? `, full movie available${movie.stream?.quality ? ` in ${movie.stream.quality}` : ""}` : ""}`}
    >
      <div className="relative aspect-[2/3] overflow-hidden rounded-lg bg-muted/40 ring-1 ring-white/5 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.9)] transition duration-300 group-hover:-translate-y-1 group-hover:ring-primary/60 group-hover:shadow-[0_18px_40px_-12px_rgba(220,38,38,0.35)] group-focus-visible:ring-2 group-focus-visible:ring-primary">
        <img
          src={movie.poster || NO_POSTER}
          alt=""
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          loading="lazy"
          decoding="async"
          onError={(e) => {
            const img = e.currentTarget;
            if (!img.src.endsWith(NO_POSTER)) img.src = NO_POSTER;
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent opacity-70 group-hover:opacity-100 transition-opacity" />

        {playable && (
          <span className="absolute top-2 left-2 flex items-center gap-1">
            <span className="rounded bg-primary/90 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-primary-foreground shadow">Full movie</span>
            {movie.stream?.quality && (
              <span
                className={`rounded px-1.5 py-0.5 text-[9px] font-bold tracking-wider shadow ${movie.stream.hd ? "bg-white text-black" : "bg-black/70 text-white/80"}`}
                title={movie.stream.quality}
              >
                {movie.stream.hd ? "HD" : "SD"}
              </span>
            )}
          </span>
        )}
        {movie.rating > 0 && (
          <span className="absolute top-2 right-2 inline-flex items-center gap-0.5 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300 backdrop-blur-sm">
            <Star size={10} fill="currentColor" /> {movie.rating.toFixed(1)}
          </span>
        )}

        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <span className="w-12 h-12 rounded-full bg-primary/95 flex items-center justify-center shadow-[0_0_24px_rgba(220,38,38,0.7)] scale-90 group-hover:scale-100 transition-transform">
            <Play size={20} className="text-primary-foreground fill-current ml-0.5" />
          </span>
        </div>

        {progress !== undefined && (
          <div className="absolute bottom-0 inset-x-0 h-1 bg-white/15" aria-hidden>
            <div className="h-full bg-primary" style={{ width: `${Math.min(100, Math.max(2, progress * 100))}%` }} />
          </div>
        )}
      </div>
      <div className="pt-2.5 px-0.5">
        <h3 className="text-[13px] font-medium leading-snug text-foreground line-clamp-2 group-hover:text-primary transition-colors">{movie.title}</h3>
        <p className="mt-0.5 text-[11px] text-muted-foreground">
          {movie.year}
          {movie.duration ? ` · ${movie.duration}` : ""}
        </p>
      </div>
    </Link>
  );
};

export default MovieCard;
