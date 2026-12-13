<div align="center">

# 🎭 Phantom Veil

### Your gateway to the world of horror movies

*Discover, explore and save the scariest films ever made, wrapped in a spooky, cinematic experience.*

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)
![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-black?logo=vercel)

### 🔗 [**Visit the live site →**](https://phantom-veil-haunts.vercel.app)

</div>

---

## 👻 What is Phantom Veil?

Phantom Veil is a **horror movie hub**. It streams **36 classic horror films in full**, free and legally, in one beautifully haunted place.

The moment you arrive, you're pulled into a stormy graveyard: rain falls, lightning flashes, bats fly past, fog rolls across the ground and eerie music plays. Your mouse cursor even works like a flashlight in the dark. 🔦

Behind the atmosphere is a full movie platform: browse, search, **watch complete films for free** and keep your own watchlist.

### 🎬 Real films you can actually watch

36 horror classics that are in the **public domain** play in full, right on the site: *Night of the Living Dead*, *Nosferatu*, *The Cabinet of Dr. Caligari*, *Carnival of Souls*, *House on Haunted Hill*, *White Zombie* and more. They play in Phantom Veil's own player, with no redirects, and stream legally from [Wikimedia Commons](https://commons.wikimedia.org/) and the [Internet Archive](https://archive.org/details/feature_films). Your place in each film is saved so you can pick up where you left off.

**27 of the 36 play in HD (720p to 1080p).** Each film uses the sharpest public-domain copy available, every card shows an HD or SD badge, and if a copy won't load the player quietly switches to a backup copy. The other 9 only exist in SD so far.

Newer films are copyrighted, so they are left out by default. Connect TMDB with `TMDB_PLAYABLE_ONLY=false` (see below) to add ~1,000 newer titles that offer the official trailer and where-to-watch instead of the film.

## 🎬 Features

| | Feature | What it means for you |
|---|---|---|
| 🎞️ | **Horror library** | 36 full-length public-domain classics; optionally ~1,000 more titles from TMDB, refreshed daily |
| 🗂️ | **Smart rows** | Watch Free Tonight, Supernatural, Silent Nightmares, Haunted House and more |
| 🧟 | **Sub-genres** | Supernatural, Psychological, Slasher, Zombie, Haunted House |
| 🔍 | **Search and browse** | Find films by title, actor, director, decade or rating |
| ▶️ | **Full movies, free** | 36 public-domain classics stream in full on the site (27 in HD), with resume and "Continue watching" |
| 🎥 | **Movie pages** | Director, cast, runtime and similar films (ratings, cast photos and trailers with TMDB) |
| 📺 | **Where to watch** | For TMDB titles, which streaming services have the film |
| ⭐ | **Watchlist** | Save films to watch later |
| 👤 | **Accounts and profile** | Sign up, log in, reset password, pick a favourite genre |
| 🛡️ | **Admin tools** | Manage movies and users |

## 🧩 How it works

```mermaid
flowchart LR
    A[🧑 Visitor] --> B[🎨 React website]
    B -- requests --> C[⚙️ Express server]
    C <--> D[(🍃 MongoDB database)]
    E[🎬 TMDB movie data] -- daily update --> C
```

1. The **website** (React) shows the spooky pages and movie rows.
2. It asks the **server** (Express) for data such as movies, search results or your watchlist.
3. The server reads and saves everything in a **MongoDB** database.
4. If a TMDB key is set, the server pulls fresh movie details from **TMDB**, a large public film database, every night.

## 🛠️ Built with

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Framer Motion, shadcn/ui
- **Backend:** Node.js, Express, MongoDB with Mongoose
- **Security:** Secure passwords (bcrypt), login tokens (JWT), input checks (Zod), rate limiting
- **Quality:** 186 automated tests with Vitest
- **Hosting:** Vercel, with a daily scheduled sync

## 🚀 Run it yourself

```bash
npm install
cp .env.example .env     # add your MongoDB connection string
npm run dev              # website on :8080, server on :5000
```

Open **http://localhost:8080**. Demo login: `nightwatcher@phantomveil.app` / `Phantom123`

### Add TMDB data (optional)

Without a key the site shows the 36 free full-length films with bundled details. With a TMDB key they also get real ratings, backdrops, cast photos and trailers:

1. Create a free account at [themoviedb.org](https://www.themoviedb.org/) → Settings → API, and copy the **API Read Access Token**.
2. Add it to `.env` as `TMDB_READ_TOKEN=...` (and to your Vercel project's environment variables for the live site).
3. Run `npm run import:tmdb` once to import the library. A daily cron keeps it fresh.

By default only films that play in full are kept (`TMDB_PLAYABLE_ONLY=true`). Set `TMDB_PLAYABLE_ONLY=false` to also import ~1,000 newer horror titles; those are copyrighted, so they offer a trailer and where-to-watch instead of the film.

## 📚 More details

For the full API reference, security checklist, environment variables and deployment steps, see [`docs/TECHNICAL.md`](docs/TECHNICAL.md).

---

<div align="center">

*This product uses the TMDB API but is not endorsed or certified by TMDB.*

Made with 🩸 by **Ekansh Singh** · [GitHub](https://github.com/ekansh2010) · [LinkedIn](https://www.linkedin.com/in/ekansh-singh-005887289/)

</div>
