import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { authHeaders, readError } from "@/lib/api";

/** "My List" state and toggle for one title. */
export const useWatchlist = (movieId: string | undefined) => {
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [inList, setInList] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setInList(false);
    if (!user || !movieId) return;
    let cancelled = false;
    fetch("/api/watchlist", { headers: authHeaders() })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (!cancelled && Array.isArray(data)) setInList(data.some((w: { movie_id: string }) => w.movie_id === movieId));
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [user, movieId]);

  const toggle = useCallback(async () => {
    if (!movieId || authLoading || busy) return;
    if (!user) {
      toast({ title: "Sign in to save films", description: "Create a free account to keep a watchlist." });
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/watchlist", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({ movie_id: movieId }),
      });
      if (!res.ok) throw new Error(await readError(res, "Couldn't update your list"));
      const data = await res.json();
      setInList(Boolean(data.inWatchlist));
      toast({ title: data.inWatchlist ? "Added to My List" : "Removed from My List" });
    } catch (err) {
      toast({ title: "Something went wrong", description: err instanceof Error ? err.message : undefined, variant: "destructive" });
    } finally {
      setBusy(false);
    }
  }, [movieId, authLoading, busy, user, toast]);

  return { inList, toggle, disabled: authLoading || busy, signedIn: Boolean(user) };
};
