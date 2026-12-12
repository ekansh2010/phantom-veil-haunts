import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import MovieCard from "./MovieCard";
import type { Movie } from "@/data/movies";

interface MovieRowProps {
  title: string;
  movies: Movie[];
  id?: string;
  href?: string;
  subtitle?: string;
  /** 0..1 watched fraction per movie id. */
  progress?: Record<string, number>;
}

const MovieRow = ({ title, movies, id, href, subtitle, progress }: MovieRowProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const updateEdges = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 });
  }, []);

  useEffect(() => {
    updateEdges();
    window.addEventListener("resize", updateEdges);
    return () => window.removeEventListener("resize", updateEdges);
  }, [updateEdges, movies.length]);

  const scroll = (dir: "left" | "right") => {
    const el = scrollRef.current;
    if (el) el.scrollBy({ left: (dir === "left" ? -1 : 1) * el.clientWidth * 0.85, behavior: "smooth" });
  };

  const arrow = "absolute top-0 bottom-10 z-10 w-12 hidden md:flex items-center justify-center transition-opacity";

  return (
    <section id={id} className="py-5 md:py-7" aria-label={title}>
      <div className="flex items-end justify-between gap-4 mb-3 md:mb-4 px-4 md:px-12">
        <div>
          <h2 className="flex items-center gap-3 text-lg md:text-2xl font-semibold tracking-tight text-foreground">
            <span className="h-5 md:h-6 w-1 rounded-full bg-primary shadow-[0_0_12px_rgba(220,38,38,0.8)]" aria-hidden />
            {title}
          </h2>
          {subtitle && <p className="mt-1 ml-4 text-xs md:text-sm text-muted-foreground">{subtitle}</p>}
        </div>
        {href && (
          <Link to={href} className="text-xs font-medium uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors whitespace-nowrap">
            See all
          </Link>
        )}
      </div>
      <div className="relative group/row">
        <button
          aria-label={`Scroll ${title} left`}
          onClick={() => scroll("left")}
          className={`${arrow} left-0 bg-gradient-to-r from-background to-transparent ${edges.start ? "opacity-0 pointer-events-none" : "opacity-0 group-hover/row:opacity-100"}`}
        >
          <ChevronLeft size={28} className="text-foreground" />
        </button>
        <button
          aria-label={`Scroll ${title} right`}
          onClick={() => scroll("right")}
          className={`${arrow} right-0 bg-gradient-to-l from-background to-transparent ${edges.end ? "opacity-0 pointer-events-none" : "opacity-0 group-hover/row:opacity-100"}`}
        >
          <ChevronRight size={28} className="text-foreground" />
        </button>

        <div
          ref={scrollRef}
          onScroll={updateEdges}
          className="flex gap-3 md:gap-4 overflow-x-auto scroll-smooth snap-x scroll-px-4 md:scroll-px-12 px-4 md:px-12 pb-2 pt-1"
          style={{ scrollbarWidth: "none" }}
        >
          {movies.map((movie) => (
            <div key={movie.id} className="snap-start shrink-0">
              <MovieCard movie={movie} progress={progress?.[movie.id]} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default MovieRow;
