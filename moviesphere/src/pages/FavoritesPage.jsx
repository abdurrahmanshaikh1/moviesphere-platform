/**
 * FavoritesPage.jsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Protected page — shows the user's favorite movies, fully connected to Redux.
 * Favorites are stored in MongoDB via the backend and loaded in App.js on login.
 * Uses watchlistSlice selectors + removeMovieFromFavorites thunk.
 */

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import PageLayout from '../components/layout/PageLayout';
import { MovieGridSkeleton } from '../components/ui/MovieCardSkeleton';
import {
  selectFavItems, selectFavStatus,
  removeMovieFromFavorites,
} from '../features/watchlist/watchlistSlice';
import { getPosterUrl, formatYear, formatRating, getGenreNames } from '../utils/helpers';

// ── Movie Card with remove ────────────────────────────────────────────────────
const FavCard = ({ item, onRemove, pending }) => {
  const navigate = useNavigate();

  return (
    <div className="group relative animate-fade-in">
      <div
        className="relative aspect-[2/3] rounded-xl overflow-hidden shadow-lg cursor-pointer transition-all duration-300 group-hover:scale-[1.03] group-hover:shadow-primary/20 group-hover:shadow-xl"
        onClick={() => navigate(`/movie/${item.tmdbId}`)}
      >
        <img
          src={getPosterUrl(item.posterPath, 'medium')}
          alt={item.title}
          className="w-full h-full object-cover"
          loading="lazy"
          onError={(e) => { e.target.src = `https://via.placeholder.com/300x450/2a1414/ec1313?text=${encodeURIComponent(item.title?.[0] || '?')}`; }}
        />
        {/* Hover overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3">
          <p className="text-xs text-slate-300 line-clamp-2">{item.overview}</p>
        </div>
        {/* Rating badge */}
        <div className="absolute top-2 left-2 bg-black/70 backdrop-blur-md rounded-lg px-2 py-1 flex items-center gap-1">
          <span className="material-symbols-outlined fill-icon text-yellow-400 text-xs">star</span>
          <span className="text-xs font-bold text-white">{formatRating(item.voteAverage)}</span>
        </div>
        {/* Remove from favorites */}
        <button
          onClick={(e) => { e.stopPropagation(); onRemove(item.tmdbId); }}
          disabled={pending}
          className="absolute top-2 right-2 p-1.5 rounded-full bg-primary/80 hover:bg-red-700 transition-colors disabled:opacity-60 shadow"
          aria-label="Remove from favorites"
        >
          {pending
            ? <div className="size-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            : <span className="material-symbols-outlined fill-icon text-white text-sm">favorite</span>
          }
        </button>
        {/* Media type badge */}
        {item.mediaType === 'tv' && (
          <span className="absolute bottom-2 left-2 px-2 py-0.5 bg-blue-500/80 text-white text-[10px] font-bold rounded-full">TV</span>
        )}
      </div>

      <h4 className="mt-2 text-xs font-bold text-slate-200 truncate group-hover:text-primary transition-colors">{item.title}</h4>
      <p className="text-[10px] text-slate-500 mt-0.5">
        {formatYear(item.releaseDate)}
        {item.genreIds?.[0] && ` • ${getGenreNames(item.genreIds)[0] || ''}`}
      </p>
    </div>
  );
};

// ── Sort options ──────────────────────────────────────────────────────────────
const sortFn = {
  'newest':  (a, b) => new Date(b.addedAt) - new Date(a.addedAt),
  'oldest':  (a, b) => new Date(a.addedAt) - new Date(b.addedAt),
  'rating':  (a, b) => (b.voteAverage || 0) - (a.voteAverage || 0),
  'az':      (a, b) => a.title.localeCompare(b.title),
};

const FavoritesPage = () => {
  const dispatch = useDispatch();
  const favItems = useSelector(selectFavItems);
  const status   = useSelector(selectFavStatus);
  const error    = useSelector((s) => s.watchlist.favError);

  const [pending, setPending] = useState(new Set());
  const [sort,    setSort]    = useState('newest');
  const [filter,  setFilter]  = useState('all'); // 'all' | 'movie' | 'tv'

  const handleRemove = async (tmdbId) => {
    setPending(s => new Set(s).add(tmdbId));
    await dispatch(removeMovieFromFavorites(tmdbId));
    setPending(s => { const n = new Set(s); n.delete(tmdbId); return n; });
  };

  const displayed = [...favItems]
    .filter(i => filter === 'all' || i.mediaType === filter)
    .sort(sortFn[sort]);

  const isLoading = status === 'loading';

  return (
    <PageLayout>
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">

        {/* ── Header ────────────────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-black text-white flex items-center gap-3">
              <span className="material-symbols-outlined fill-icon text-primary text-3xl">favorite</span>
              My Favorites
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              {favItems.length} {favItems.length === 1 ? 'title' : 'titles'} saved
            </p>
          </div>

          {/* Controls */}
          {favItems.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {/* Filter */}
              <div className="flex gap-1 bg-surface-dark rounded-xl p-1 border border-border-dark">
                {['all','movie','tv'].map(f => (
                  <button key={f} onClick={() => setFilter(f)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all capitalize ${filter === f ? 'bg-primary text-white' : 'text-slate-400 hover:text-slate-200'}`}
                  >{f === 'all' ? 'All' : f === 'movie' ? 'Movies' : 'TV'}</button>
                ))}
              </div>

              {/* Sort */}
              <select
                value={sort}
                onChange={e => setSort(e.target.value)}
                className="bg-surface-dark border border-border-dark rounded-xl px-3 py-2 text-sm text-slate-300 outline-none focus:border-primary/50 transition-colors"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="rating">Highest rated</option>
                <option value="az">A → Z</option>
              </select>
            </div>
          )}
        </div>

        {/* ── Error ────────────────────────────────────────────────────── */}
        {error && (
          <div className="mb-6 flex items-center gap-3 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-sm">
            <span className="material-symbols-outlined shrink-0">error</span>
            {error}
          </div>
        )}

        {/* ── Loading ───────────────────────────────────────────────────── */}
        {isLoading && <MovieGridSkeleton count={8} />}

        {/* ── Empty ─────────────────────────────────────────────────────── */}
        {!isLoading && favItems.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="size-20 rounded-2xl bg-surface-dark border border-border-dark flex items-center justify-center mb-6">
              <span className="material-symbols-outlined text-slate-500 text-4xl">favorite_border</span>
            </div>
            <h2 className="text-xl font-bold text-slate-300 mb-2">No favorites yet</h2>
            <p className="text-slate-500 text-sm max-w-xs mb-6">
              Browse movies and click the heart icon to add them to your favorites.
            </p>
            <Link to="/" className="flex items-center gap-2 px-6 py-3 bg-primary hover:bg-red-700 text-white font-bold rounded-xl transition-all">
              <span className="material-symbols-outlined">explore</span>
              Discover Movies
            </Link>
          </div>
        )}

        {/* ── Filter empty ───────────────────────────────────────────────── */}
        {!isLoading && favItems.length > 0 && displayed.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <span className="material-symbols-outlined text-slate-600 text-5xl mb-3">filter_list_off</span>
            <p className="font-bold text-slate-300">No {filter === 'movie' ? 'movies' : 'TV shows'} in favorites</p>
            <button onClick={() => setFilter('all')} className="mt-3 text-primary text-sm font-semibold hover:underline">Show all</button>
          </div>
        )}

        {/* ── Grid ─────────────────────────────────────────────────────── */}
        {!isLoading && displayed.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-5">
            {displayed.map(item => (
              <FavCard
                key={item.tmdbId}
                item={item}
                onRemove={handleRemove}
                pending={pending.has(item.tmdbId)}
              />
            ))}
          </div>
        )}
      </div>
    </PageLayout>
  );
};

export default FavoritesPage;
