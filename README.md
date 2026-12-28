<div align="center">

<img src="./github%20banner/Banner_Image.png" alt="AniFind — Anime Discovery & Search Banner" width="100%" />

# AniFind

**Discover popular anime, track what's trending from real searches, and browse endlessly without jarring page reloads.**

[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Appwrite](https://img.shields.io/badge/Appwrite-BaaS-FD366E?style=flat-square&logo=appwrite&logoColor=white)](https://appwrite.io/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=flat-square&logo=docker&logoColor=white)](https://www.docker.com/)

</div>

---

## Key Features

- **Debounced Search (700 ms)** — Delays API calls using a `setTimeout` + `useEffect` cleanup cycle until typing pauses, trims whitespace, URL-encodes the query via `encodeURIComponent`, and resets pagination to page 1 to avoid unnecessary requests.
- **Infinite Scroll with Prefetching** — Uses the browser `IntersectionObserver` API with a `300px` `rootMargin` sentinel so the next page begins loading before the user reaches the bottom of the list, gated on `has_next_page` and active loading state.
- **Cross-Page Deduplication** — Merges paginated API results into state through a `Set` keyed on `mal_id`, preventing duplicate entries and React key collisions if page boundaries shift between requests.
- **Netflix-Style Trending Shelf (Appwrite-Backed)** — Logs the top match for each new search query in an Appwrite collection (incrementing `count` for repeat terms, creating a new record otherwise) and surfaces the top 5 most-searched titles in a horizontal scroll strip with oversized stroked rank numerals (`Bebas Neue` + `-webkit-text-stroke`) and hidden scrollbars.
- **Auto-Scroll to Results** — Smoothly scrolls the viewport directly to the results section (`scrollIntoView` with `scroll-mt-8`) whenever a fresh search executes on page 1, bypassing the hero header.
- **Resilient Fallbacks** — Preserves already-loaded results if a subsequent pagination request fails, falls back to local/placeholder artwork when poster URLs are missing, and displays `N/A` for incomplete score, studio, or release year metadata.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite 8 |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`, custom `@theme` & `@utility` rules) |
| Anime Data API | [Tenrai API](https://api.tenrai.org/v1) (`/top/anime?filter=bypopularity`, `/anime?q=...`) |
| Trending Analytics | [Appwrite](https://appwrite.io/) (`appwrite` SDK) |
| Containerization | Docker (multi-stage build), Nginx 1.27 Alpine |

---

## Environment Variables

Create a `.env.local` file (see [`.env.example`](./.env.example)) with your Appwrite configuration:

```env
VITE_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
VITE_APPWRITE_PROJECT_ID=your_project_id
VITE_APPWRITE_DATABASE_ID=your_database_id
VITE_APPWRITE_COLLECTION_ID=your_collection_id
```

### Appwrite Collection Schema

Your Appwrite collection should contain these attributes (with read/create/update permissions configured for your client):

| Attribute | Type | Notes |
| --- | --- | --- |
| `searchTerm` | String | Indexed/queried via `Query.equal('searchTerm', ...)` |
| `count` | Integer | Incremented on repeat searches; sorted descending for trending |
| `movie_id` | Integer | Anime `mal_id` from the Tenrai API |
| `poster_url` | String | Cover image URL |

> [!NOTE]
> Appwrite is **optional**. If any `VITE_APPWRITE_*` variable is missing or empty, the Appwrite client initialization is skipped — the **Trending Animes** shelf won't be displayed, while popular browsing, debounced search, and infinite scroll continue to work normally.

---

## Running Locally

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env.local
# Edit .env.local with your Appwrite credentials

# 3. Start the dev server
npm run dev
```

Other scripts:

```bash
npm run build     # Production build to dist/
npm run preview   # Preview production build locally
npm run lint      # Run ESLint
```

---

## Running with Docker

The image uses a two-stage build: `node:22-alpine` compiles the Vite bundle and `nginx:1.27-alpine` serves the static output with gzip compression, long-term caching for `/assets/`, and SPA fallback routing.

> [!IMPORTANT]
> Vite inlines `VITE_*` variables at **build time**, not container startup. Pass them as `--build-arg` values (or via Docker Compose with `--env-file`).

### Using Docker Compose (Recommended)

```bash
docker compose --env-file .env.local up --build -d
```

Open [http://localhost:8080](http://localhost:8080).

To stop and remove the container:

```bash
docker compose down
```

### Using Docker CLI

```bash
# Build (with Appwrite trending enabled)
docker build \
  --build-arg VITE_APPWRITE_ENDPOINT="https://cloud.appwrite.io/v1" \
  --build-arg VITE_APPWRITE_PROJECT_ID="your_project_id" \
  --build-arg VITE_APPWRITE_DATABASE_ID="your_database_id" \
  --build-arg VITE_APPWRITE_COLLECTION_ID="your_collection_id" \
  -t anifind .

# Run
docker run -d -p 8080:80 --name anifind anifind
```

*(You can omit `--env-file .env.local` in Docker Compose or the `--build-arg` flags above to run without the Appwrite-backed trending shelf.)*

---

## Project Structure

```text
├── github banner/
│   └── Banner_Image.png     # Repository README banner
├── public/                  # Static icons, hero imagery, and fallback poster
├── src/
│   ├── components/
│   │   ├── MovieCard.jsx    # Anime card with score, studio, year, and image fallback
│   │   ├── search.jsx       # Controlled search input
│   │   └── spinner.jsx      # Loading indicator for pagination requests
│   ├── App.jsx              # Debounced search, IntersectionObserver pagination, deduplication
│   ├── appwrite.js          # Appwrite client, search count tracking, trending query
│   ├── index.css            # Tailwind v4 theme tokens and custom utilities
│   └── main.jsx             # React entry point
├── .dockerignore
├── .env.example
├── docker-compose.yml
├── Dockerfile               # Multi-stage Node -> Nginx build
├── nginx.conf               # SPA routing, gzip, and asset caching
├── index.html
├── package.json
└── vite.config.js
```
