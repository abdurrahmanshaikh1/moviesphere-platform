# 🎬 MovieSphere — React + Redux Toolkit + TMDB

A production-grade movie discovery app built with React, Redux Toolkit, React Router, and the TMDB API. Converted from Stitch UI with a clean 4-layer architecture.

---

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Up TMDB API Key
1. Create a free account at [themoviedb.org](https://www.themoviedb.org)
2. Go to **Settings → API** and copy your API key (v3)
3. Create a `.env` file in the project root:

```env
REACT_APP_TMDB_API_KEY=your_api_key_here
```

### 3. Run the App
```bash
npm start
```

---

## 🏗️ Architecture — 4-Layer Design

```
src/
├── app/                        # 🏪 STATE LAYER
│   └── store.js                   Redux store configuration
│
├── features/                   # 🏪 STATE LAYER (slices)
│   ├── movies/
│   │   └── moviesSlice.js         Trending, Popular, Top Rated, Detail + Favorites
│   └── search/
│       └── searchSlice.js         Search query, results, pagination
│
├── services/                   # 🔌 SERVICE LAYER
│   └── tmdbService.js             All TMDB API calls (fetch wrapper)
│
├── hooks/                      # 🪝 UTILITY LAYER (custom hooks)
│   ├── useDebounce.js             Debounce hook (400ms default)
│   └── useInfiniteScroll.js       IntersectionObserver-based infinite scroll
│
├── utils/                      # 🛠️ UTILITY LAYER
│   ├── constants.js               API config, routes, genre map
│   ├── helpers.js                 Format helpers (date, rating, images)
│   └── debounce.js                Standalone debounce function
│
├── components/                 # 🎨 PRESENTATION LAYER (UI)
│   ├── layout/
│   │   ├── Navbar.jsx             Sticky top navigation with scroll detection
│   │   ├── BottomNav.jsx          Mobile bottom navigation bar
│   │   └── PageLayout.jsx         Page wrapper
│   └── ui/
│       ├── MovieCard.jsx          Reusable movie card with hover effects
│       ├── MovieCardSkeleton.jsx  Loading skeletons
│       ├── MovieRow.jsx           Horizontal scrollable movie row
│       ├── SearchResultItem.jsx   Vertical search result item
│       ├── HeroSection.jsx        Full-bleed hero with movie info
│       ├── CastCard.jsx           Cast member card
│       ├── TrailerModal.jsx       YouTube trailer modal overlay
│       └── RatingBadge.jsx        Color-coded rating badge
│
└── pages/                      # 🎨 PRESENTATION LAYER (pages)
    ├── HomePage.jsx               Discovery page with tabs + infinite scroll
    ├── SearchPage.jsx             Debounced search + infinite scroll
    ├── MovieDetailPage.jsx        Full movie details + trailer + cast
    └── NotFoundPage.jsx           404 page
```

---

## ✨ Features

| Feature | Implementation |
|---|---|
| **Movie Discovery** | Trending, Popular, Top Rated, Now Playing tabs |
| **Infinite Scroll** | `IntersectionObserver` via `useInfiniteScroll` hook |
| **Search w/ Debounce** | 400ms debounce via `useDebounce` hook |
| **Movie Details** | Full details: cast, synopsis, budget, trailer |
| **Trailer Playback** | YouTube embed via TMDB video data |
| **Favorites** | Redux-persisted in-session favorites |
| **Responsive UI** | Mobile-first with Tailwind CSS |
| **Code Splitting** | Lazy-loaded pages via `React.lazy` |

---

## 🎨 UI Design

- **Dark cinematic theme** with `#ec1313` red accent
- **Glassmorphism** navbar and search bar
- **Smooth animations**: fade-in, slide-up on mount
- **Skeleton loaders** for every async state
- **Material Symbols** icons
- **Spline Sans** typography

---

## 🔑 TMDB API Endpoints Used

- `GET /trending/movie/week` — Trending movies
- `GET /movie/popular` — Popular movies
- `GET /movie/top_rated` — Top rated
- `GET /movie/now_playing` — Now playing
- `GET /movie/{id}?append_to_response=videos,credits,similar,recommendations` — Full details
- `GET /search/movie` — Search

---

## 🛠️ Tech Stack

- **React 18** — Functional components + hooks
- **Redux Toolkit** — `createSlice`, `createAsyncThunk`
- **React Router v6** — `BrowserRouter`, lazy routes
- **Tailwind CSS** — Utility-first styling
- **TMDB API** — Movie data and images

---

## 📁 Adding a New Feature

1. **Service**: Add API call to `src/services/tmdbService.js`
2. **State**: Create or update slice in `src/features/`
3. **Hook** (if needed): Add to `src/hooks/`
4. **Component**: Build in `src/components/ui/`
5. **Page**: Compose in `src/pages/`
