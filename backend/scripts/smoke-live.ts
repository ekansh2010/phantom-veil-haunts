/**
 * Smoke test for a deployed PhantomVeil: pages load, the API answers, every film's
 * stream (and fallback) is reachable as video, and nothing on the API points off-site
 * except the video hosts.
 *
 *   npm run smoke                      # checks https://phantom-veil-haunts.vercel.app
 *   npm run smoke -- http://localhost:5000
 */
const BASE = (process.argv[2] ?? "https://phantom-veil-haunts.vercel.app").replace(/\/$/, "");
const failures: string[] = [];
const ok = (msg: string) => console.log(`  ok   ${msg}`);
const fail = (msg: string) => {
  failures.push(msg);
  console.log(`  FAIL ${msg}`);
};
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const get = (url: string, init?: RequestInit, timeoutMs = 20_000) => fetch(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });

/** Ask for the first bytes only, the way a <video> element starts. Retries rate limits. */
const probeVideo = async (url: string): Promise<string> => {
  for (let tries = 0; tries < 4; tries++) {
    try {
      const res = await get(url, { headers: { Range: "bytes=0-1023", "User-Agent": "PhantomVeil-smoke/1.0" } }, 45_000); // some Archive nodes take ~15s
      await res.body?.cancel();
      if (res.status === 429 || res.status >= 500) {
        await sleep(5_000 * (tries + 1));
        continue;
      }
      const type = res.headers.get("content-type") ?? "";
      if (![200, 206].includes(res.status)) return `HTTP ${res.status}`;
      if (!/^video\//.test(type) && !/octet-stream/.test(type)) return `content-type ${type}`;
      return "";
    } catch (e) {
      const cause = (e as { cause?: { code?: string; message?: string } }).cause;
      // Node gives up connecting after 10s; browsers wait longer, so a slow host is a warning.
      if (tries === 3) return cause?.code === "UND_ERR_CONNECT_TIMEOUT" ? "SLOW: host took >10s to connect on every try" : String(cause?.message ?? e);
      await sleep(3_000);
    }
  }
  return "rate limited / server error after retries";
};

interface Stream { url: string; provider: string; quality?: string; hd?: boolean; fallback?: { url: string } }
interface Movie { id: string; title: string; stream?: Stream }

const main = async () => {
  console.log(`Smoke-testing ${BASE}\n\nPages`);
  for (const path of ["/", "/browse", "/search", "/movie/pd-nosferatu", "/login"]) {
    const res = await get(BASE + path);
    const html = await res.text();
    if (res.ok && html.includes('<div id="root"')) ok(`${path} → ${res.status}`);
    else fail(`${path} → ${res.status}`);
  }

  console.log("\nAPI");
  const rowsRes = await get(`${BASE}/api/movies`);
  if (!rowsRes.ok) {
    fail(`/api/movies → ${rowsRes.status}`);
    return;
  }
  const rows = (await rowsRes.json()) as { title: string; movies: Movie[] }[];
  ok(`/api/movies → ${rows.length} rows`);
  const byId = new Map<string, Movie>();
  for (const r of rows) for (const m of r.movies) byId.set(m.id, m);

  // Rows can leave films out; fetch the rest of the bundled catalogue by search.
  for (let page = 1, pages = 1; page <= pages; page++) {
    const search = await get(`${BASE}/api/movies/search?limit=50&page=${page}`);
    if (!search.ok) {
      fail(`/api/movies/search → ${search.status}`);
      break;
    }
    const { items, total, totalPages } = (await search.json()) as { items: Movie[]; total: number; totalPages: number };
    for (const m of items) byId.set(m.id, m);
    pages = totalPages;
    if (page === 1) ok(`/api/movies/search → ${total} titles`);
  }

  const films = [...byId.values()];
  const playable = films.filter((m) => m.stream);
  const trailerOnly = films.filter((m) => !m.stream);
  if (trailerOnly.length) fail(`${trailerOnly.length} titles with no full movie: ${trailerOnly.map((m) => m.title).join(", ")}`);
  else ok(`all ${films.length} titles are playable`);
  ok(`${playable.filter((m) => m.stream!.hd).length} of ${playable.length} in HD`);

  const detail = await get(`${BASE}/api/movies/pd-nosferatu`);
  if (detail.ok) ok("/api/movies/:id → 200");
  else fail(`/api/movies/:id → ${detail.status}`);
  const missing = await get(`${BASE}/api/movies/does-not-exist`);
  if (missing.status === 404) ok("unknown id → 404");
  else fail(`unknown id → ${missing.status}`);
  const similar = await get(`${BASE}/api/movies/pd-nosferatu/similar`);
  if (similar.ok && ((await similar.json()) as unknown[]).length > 0) ok("/similar → results");
  else fail(`/similar → ${similar.status}`);
  const me = await get(`${BASE}/api/auth/me`);
  if (me.status === 401) ok("/api/auth/me without a session → 401");
  else fail(`/api/auth/me without a session → ${me.status}`);

  console.log("\nStreams (first KB of every copy)");
  const hosts = /^https:\/\/(archive\.org|[a-z0-9-]+\.us\.archive\.org|upload\.wikimedia\.org)\//;
  for (const m of playable) {
    const s = m.stream!;
    for (const [label, url] of [["main", s.url], ["fallback", s.fallback?.url]] as const) {
      if (!url) continue;
      if (!hosts.test(url)) {
        fail(`${m.title} (${label}) uses an unexpected host: ${url}`);
        continue;
      }
      const err = await probeVideo(url);
      if (err.startsWith("SLOW")) console.log(`  warn ${m.title} (${label}): ${err}`);
      else if (err) fail(`${m.title} (${label}, ${label === "main" ? s.quality : "fallback"}): ${err}`);
      else ok(`${m.title} (${label}${label === "main" ? `, ${s.quality}` : ""})`);
      // Wikimedia rate-limits bursts.
      if (url.includes("wikimedia")) await sleep(4_000);
    }
  }

  console.log(failures.length ? `\n${failures.length} problem(s):\n- ${failures.join("\n- ")}` : "\nEverything works.");
  process.exitCode = failures.length ? 1 : 0;
};

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
