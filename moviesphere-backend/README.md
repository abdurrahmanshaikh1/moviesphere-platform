# 🎬 MovieSphere Backend

Production-grade Node.js/Express REST API — service layer between the MovieSphere React frontend and the TMDB API.

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# → Edit .env with your TMDB API key, MongoDB URI, and JWT secrets

# 3. Start development server
npm run dev

# 4. Check it's running
curl http://localhost:5000/api/health
```

---

## 🏗️ Architecture

```
src/
├── server.js              Entry point — boots DB, starts server, handles crashes
├── app.js                 Express app — middleware, routes, error handlers
│
├── config/
│   ├── db.js              Mongoose connection with reconnect logic
│   └── tmdb.js            Pre-configured Axios instance for TMDB API v3
│
├── routes/
│   ├── index.js           Central route registry (mounts all routers)
│   ├── authRoutes.js      /api/auth/*
│   ├── movieRoutes.js     /api/movies/*
│   ├── tvRoutes.js        /api/tv/*
│   ├── searchRoutes.js    /api/search/*
│   ├── userRoutes.js      /api/user/*  (protected)
│   └── peopleRoutes.js    /api/people/*
│
├── controllers/
│   ├── authController.js    Register, Login, Logout, Refresh, Me
│   ├── movieController.js   Trending, Popular, Details, Trailer, Similar…
│   ├── tvController.js      Popular, Top-rated, Details, Trailer…
│   ├── searchController.js  Multi-search, Movies, TV, People
│   ├── userController.js    Watchlist CRUD, Favorites CRUD, Profile
│   └── peopleController.js  Popular people, Person details
│
├── services/
│   ├── tmdbService.js     All TMDB API calls — the only file that talks to TMDB
│   ├── authService.js     JWT token generation, register/login/refresh/logout
│   └── userService.js     Watchlist & Favorites business logic
│
├── models/
│   ├── User.js            Mongoose schema with bcrypt pre-save hook
│   ├── Watchlist.js       Per-user watchlist (subdocument array)
│   └── Favorite.js        Per-user favorites (subdocument array)
│
├── middleware/
│   ├── auth.js            protect() + restrict() JWT guards
│   ├── errorHandler.js    Global error handler + 404 catcher
│   └── rateLimiter.js     General / Auth / Search limiters
│
└── utils/
    ├── ApiError.js        Custom operational error class
    ├── ApiResponse.js     sendSuccess() + buildPaginationMeta()
    ├── asyncHandler.js    Wraps async handlers — no try/catch in controllers
    ├── validators.js      Joi schemas + validate() middleware factory
    └── logger.js          Winston logger (coloured dev / JSON prod)
```

---

## 🔌 API Reference

### Auth
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | ✗ | Create account |
| POST | `/api/auth/login` | ✗ | Login, get JWT |
| POST | `/api/auth/refresh` | ✗ | Refresh access token |
| POST | `/api/auth/logout` | ✓ | Invalidate refresh token |
| GET | `/api/auth/me` | ✓ | Get current user |

### Movies
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/movies/trending` | `?time_window=week&media_type=movie&page=1` |
| GET | `/api/movies/popular` | `?page=1&region=US` |
| GET | `/api/movies/top-rated` | `?page=1` |
| GET | `/api/movies/now-playing` | `?page=1` |
| GET | `/api/movies/upcoming` | `?page=1` |
| GET | `/api/movies/discover` | `?genre=28&year=2023&sort_by=popularity.desc` |
| GET | `/api/movies/genres` | Genre list |
| GET | `/api/movies/:id` | Full details + videos + credits |
| GET | `/api/movies/:id/trailer` | YouTube trailer URL |
| GET | `/api/movies/:id/similar` | `?page=1` |
| GET | `/api/movies/:id/recommendations` | `?page=1` |
| GET | `/api/movies/:id/credits` | Cast + crew |
| GET | `/api/movies/:id/images` | Backdrops + posters |

### TV Shows
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tv/popular` | |
| GET | `/api/tv/top-rated` | |
| GET | `/api/tv/airing-today` | |
| GET | `/api/tv/on-air` | |
| GET | `/api/tv/genres` | |
| GET | `/api/tv/:id` | Full details |
| GET | `/api/tv/:id/trailer` | YouTube trailer |

### Search
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/search` | `?query=inception&type=multi&page=1` |
| GET | `/api/search/movies` | `?query=…` |
| GET | `/api/search/tv` | `?query=…` |
| GET | `/api/search/people` | `?query=…` |

### User (🔒 JWT required)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/user/profile` | Get profile |
| PATCH | `/api/user/profile` | Update name/avatar |
| GET | `/api/user/watchlist` | Get all watchlist items |
| POST | `/api/user/watchlist` | Add item |
| DELETE | `/api/user/watchlist/:tmdbId` | Remove item |
| GET | `/api/user/watchlist/:tmdbId/check` | Check if in watchlist |
| GET | `/api/user/favorites` | Get all favorites |
| POST | `/api/user/favorites` | Add item |
| DELETE | `/api/user/favorites/:tmdbId` | Remove item |
| GET | `/api/user/favorites/:tmdbId/check` | Check if favorited |

### People
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/people/popular` | Popular people |
| GET | `/api/people/:id` | Person details + credits |

---

## 📦 Response Format

Every endpoint returns a consistent envelope:

```json
{
  "success": true,
  "message": "Popular movies fetched",
  "data": [...],
  "meta": {
    "page": 1,
    "totalPages": 500,
    "totalResults": 10000,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

Error responses:
```json
{
  "success": false,
  "status": "fail",
  "message": "Invalid email or password"
}
```

---

## 🛡️ Security Features

- **Helmet** — HTTP security headers
- **CORS** — Configurable allowed origins
- **Rate Limiting** — Per-IP limits (100/15min general, 10/15min auth, 60/min search)
- **bcryptjs** — Password hashing (12 rounds)
- **JWT** — Access (7d) + Refresh (30d) token pair
- **Joi** — Input validation & sanitisation on all auth + user endpoints
- **`select: false`** — Password and refresh token never returned in queries

---

## 🌍 Environment Variables

| Variable | Required | Description |
|---|---|---|
| `PORT` | No | Server port (default 5000) |
| `NODE_ENV` | No | `development` / `production` |
| `MONGO_URI` | **Yes** | MongoDB connection string |
| `JWT_SECRET` | **Yes** | Access token signing secret |
| `JWT_EXPIRES_IN` | No | Access token TTL (default `7d`) |
| `JWT_REFRESH_SECRET` | **Yes** | Refresh token signing secret |
| `JWT_REFRESH_EXPIRES_IN` | No | Refresh token TTL (default `30d`) |
| `TMDB_API_KEY` | **Yes** | TMDB v3 API key |
| `TMDB_BASE_URL` | No | Default: `https://api.themoviedb.org/3` |
| `CLIENT_URL` | No | Comma-separated allowed CORS origins |
| `RATE_LIMIT_WINDOW_MS` | No | Rate limit window in ms (default 900000) |
| `RATE_LIMIT_MAX` | No | Max requests per window (default 100) |
