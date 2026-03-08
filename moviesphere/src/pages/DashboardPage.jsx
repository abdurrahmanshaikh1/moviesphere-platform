/**
 * DashboardPage.jsx — UPGRADED
 * Protected page — ProtectedRoute guards this route.
 * Shows user profile, stats, and tabbed grid of favorites + watchlist.
 * All data from Redux: authSlice (user) + watchlistSlice (items).
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import PageLayout from '../components/layout/PageLayout';
import { MovieGridSkeleton } from '../components/ui/MovieCardSkeleton';
import { selectUser, logout } from '../features/auth/authSlice';
import {
  selectWatchlist, selectWatchlistStatus,
  selectFavItems, selectFavStatus,
  removeMovieFromWatchlist, removeMovieFromFavorites,
} from '../features/watchlist/watchlistSlice';
import { getPosterUrl, formatYear, formatRating } from '../utils/helpers';

const getInitials = (name) =>
  name?.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase() || '??';

// ── Stat Card ─────────────────────────────────────────────────────────────────
const StatCard = ({ icon, label, value, color, bg, delay=0 }) => (
  <motion.div className={`${bg} border border-border-dark rounded-2xl p-5 flex items-center gap-4`}>
    <div className={`size-12 rounded-xl bg-white/5 flex items-center justify-center shrink-0 ${color}`}>
      <span className="material-symbols-outlined text-2xl">{icon}</span>
    </div>
    <div>
      <p className="text-2xl font-black text-white">{value}</p>
      <p className="text-xs text-slate-400 font-medium mt-0.5">{label}</p>
    </div>
  </motion.div>
);

// ── Media Tile (with remove button) ──────────────────────────────────────────
const MediaTile = ({ item, onRemove, isPending }) => {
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
          onError={(e) => {
            e.target.src = `https://via.placeholder.com/300x450/2a1414/ec1313?text=${encodeURIComponent(item.title?.[0] || '?')}`;
          }}
        />
        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <span className="material-symbols-outlined text-white text-4xl">play_circle</span>
        </div>
        <div className="absolute top-2 left-2 bg-black/70 backdrop-blur-md rounded-lg px-2 py-1 flex items-center gap-1">
          <span className="material-symbols-outlined fill-icon text-yellow-400 text-xs">star</span>
          <span className="text-xs font-bold text-white">{formatRating(item.voteAverage)}</span>
        </div>
        <button
          onClick={(e) => { e.stopPropagation(); onRemove(item.tmdbId); }}
          disabled={isPending}
          className="absolute top-2 right-2 p-1.5 rounded-full bg-black/70 hover:bg-red-600 transition-colors disabled:opacity-50"
          aria-label="Remove"
        >
          {isPending
            ? <div className="size-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            : <span className="material-symbols-outlined text-white text-sm">close</span>
          }
        </button>
        {item.mediaType === 'tv' && (
          <span className="absolute bottom-2 left-2 px-2 py-0.5 bg-blue-500/80 text-white text-[10px] font-bold rounded-full">TV</span>
        )}
      </div>
      <h4 className="mt-2 text-xs font-bold text-slate-200 truncate group-hover:text-primary transition-colors">{item.title}</h4>
      <p className="text-[10px] text-slate-500">{formatYear(item.releaseDate)}</p>
    </div>
  );
};

// ── Empty state ───────────────────────────────────────────────────────────────
const EmptyGrid = ({ icon, title, subtitle, to, actionLabel }) => (
  <div className="flex flex-col items-center justify-center py-16 text-center col-span-full">
    <div className="size-16 rounded-2xl bg-surface-dark border border-border-dark flex items-center justify-center mb-4">
      <span className="material-symbols-outlined text-slate-500 text-3xl">{icon}</span>
    </div>
    <p className="font-bold text-slate-300 mb-1">{title}</p>
    <p className="text-sm text-slate-500 mb-5 max-w-xs">{subtitle}</p>
    <Link to={to}
      className="px-5 py-2.5 bg-primary/10 border border-primary/30 rounded-xl text-primary text-sm font-semibold hover:bg-primary/20 transition-colors">
      {actionLabel}
    </Link>
  </div>
);

// ── Page ──────────────────────────────────────────────────────────────────────
const DashboardPage = () => {
  const dispatch        = useDispatch();
  const user            = useSelector(selectUser);
  const watchlist       = useSelector(selectWatchlist);
  const watchlistStatus = useSelector(selectWatchlistStatus);
  const favItems        = useSelector(selectFavItems);
  const favStatus       = useSelector(selectFavStatus);

  const [activeTab,    setActiveTab]    = useState('favorites');
  const [pendingItems, setPendingItems] = useState(new Set());

  const isLoading = watchlistStatus === 'loading' || favStatus === 'loading';

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : 'Recently joined';

  const handleRemoveWatchlist = async (tmdbId) => {
    setPendingItems(s => new Set(s).add(tmdbId));
    await dispatch(removeMovieFromWatchlist(tmdbId));
    setPendingItems(s => { const n = new Set(s); n.delete(tmdbId); return n; });
  };

  const handleRemoveFavorite = async (tmdbId) => {
    setPendingItems(s => new Set(s).add(tmdbId));
    await dispatch(removeMovieFromFavorites(tmdbId));
    setPendingItems(s => { const n = new Set(s); n.delete(tmdbId); return n; });
  };

  const activeItems  = activeTab === 'favorites' ? favItems : watchlist;
  const activeRemove = activeTab === 'favorites' ? handleRemoveFavorite : handleRemoveWatchlist;

  return (
    <PageLayout>
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 space-y-8">

        {/* ── Profile header ──────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 pb-8 border-b border-border-dark">
          <div className="flex items-center gap-5">
            <div className="size-16 md:size-20 rounded-2xl bg-gradient-to-br from-primary/30 to-primary/10 border-2 border-primary/30 flex items-center justify-center text-xl md:text-2xl font-black text-primary shrink-0">
              {getInitials(user?.name)}
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-black text-white">{user?.name || 'Movie Fan'}</h1>
              <p className="text-slate-400 text-sm mt-0.5">{user?.email}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-green-500/10 border border-green-500/20 rounded-full text-green-400 text-xs font-semibold">
                  <span className="size-1.5 bg-green-400 rounded-full" />
                  Active
                </span>
                <span className="text-slate-500 text-xs flex items-center gap-1">
                  <span className="material-symbols-outlined text-xs">calendar_today</span>
                  Member since {memberSince}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link to="/favorites"
              className="hidden sm:flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary/10 border border-primary/20 text-primary text-sm font-semibold hover:bg-primary/20 transition-all">
              <span className="material-symbols-outlined fill-icon text-lg">favorite</span>
              Favorites
            </Link>
            <button
              onClick={() => dispatch(logout())}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border-dark hover:border-red-500/30 text-slate-400 hover:text-red-400 text-sm font-semibold transition-all"
            >
              <span className="material-symbols-outlined text-lg">logout</span>
              Sign out
            </button>
          </div>
        </div>

        {/* ── Stats ────────────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          <StatCard icon="favorite"  label="Favorites" delay={0}       value={favItems.length}                    color="text-red-400"    bg="bg-card-dark" />
          <StatCard icon="bookmark"  label="Watchlist" delay={0.1}       value={watchlist.length}                   color="text-blue-400"   bg="bg-card-dark" />
          <StatCard icon="movie"     label="Movies Explored" delay={0.2} value={favItems.length + watchlist.length} color="text-yellow-400" bg="bg-card-dark" />
          <StatCard icon="person"    label="Account" delay={0.3}         value="Active"                             color="text-green-400"  bg="bg-card-dark" />
        </div>

        {/* ── Tabs + Grid ──────────────────────────────────────────────── */}
        <div>
          <div className="flex gap-1 bg-surface-dark rounded-xl p-1 border border-border-dark w-fit mb-6">
            {[
              { id: 'favorites', label: 'Favorites', icon: 'favorite', count: favItems.length },
              { id: 'watchlist', label: 'Watchlist', icon: 'bookmark', count: watchlist.length },
            ].map(({ id, label, icon, count }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                  activeTab === id ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className={`material-symbols-outlined text-sm ${activeTab === id ? 'fill-icon' : ''}`}>{icon}</span>
                {label}
                {count > 0 && (
                  <span className={`text-xs px-1.5 py-0.5 rounded-full font-black ${
                    activeTab === id ? 'bg-white/20' : 'bg-surface-dark border border-border-dark text-slate-300'
                  }`}>{count}</span>
                )}
              </button>
            ))}
          </div>

          {isLoading ? (
            <MovieGridSkeleton count={8} />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {activeItems.length === 0 ? (
                <EmptyGrid
                  icon={activeTab === 'favorites' ? 'favorite' : 'bookmark'}
                  title={`No ${activeTab === 'favorites' ? 'favorites' : 'watchlist items'} yet`}
                  subtitle={`Add movies you ${activeTab === 'favorites' ? 'love' : 'want to watch'} and they'll appear here`}
                  to="/"
                  actionLabel="Discover Movies"
                />
              ) : (
                activeItems.map((item) => (
                  <MediaTile
                    key={item.tmdbId}
                    item={item}
                    onRemove={activeRemove}
                    isPending={pendingItems.has(item.tmdbId)}
                  />
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </PageLayout>
  );
};

export default DashboardPage;
