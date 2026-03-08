/**
 * MovieDetailPage.jsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Uses useMovieDetail() which fetches both details + trailer from the backend.
 * Trailer is fetched via GET /api/movies/:id/trailer — backend returns
 *   { key, name, url, embedUrl, thumbnailUrl } or null.
 * If null, a "Trailer unavailable" message is shown instead of the modal.
 */

import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import PageLayout from '../components/layout/PageLayout';
import CastCard from '../components/ui/CastCard';
import MovieCard from '../components/ui/MovieCard';
import TrailerModal from '../components/ui/TrailerModal';
import useMovieDetail from '../hooks/useMovieDetail';
import { toggleFavorite, selectIsFavorite } from '../features/movies/moviesSlice';
import {
  getBackdropUrl, getPosterUrl, formatRuntime, formatDate,
  formatYear, getGenreNames, formatCurrency, formatVoteCount,
} from '../utils/helpers';

// ── Skeleton ──────────────────────────────────────────────────────────────────
const DetailSkeleton = () => (
  <div className="animate-pulse">
    <div className="w-full h-[50vh] bg-card-dark" />
    <div className="px-4 md:px-12 -mt-16 relative z-20">
      <div className="flex gap-6">
        <div className="w-36 md:w-44 aspect-[2/3] bg-card-dark rounded-xl shrink-0" />
        <div className="flex flex-col gap-3 flex-1 pt-16 md:pt-0">
          <div className="h-8 bg-card-dark rounded w-2/3" />
          <div className="h-4 bg-card-dark rounded w-1/3" />
          <div className="h-12 bg-card-dark rounded w-full mt-2" />
          <div className="flex gap-3 mt-2">
            <div className="h-12 bg-card-dark rounded-xl w-40" />
            <div className="h-12 bg-card-dark rounded-xl w-36" />
          </div>
        </div>
      </div>
    </div>
  </div>
);

// ── Page ──────────────────────────────────────────────────────────────────────
const MovieDetailPage = () => {
  const { id }     = useParams();
  const dispatch   = useDispatch();
  const navigate   = useNavigate();
  const isFav      = useSelector(selectIsFavorite(Number(id)));
  const [showTrailer, setShowTrailer] = useState(false);

  const {
    movie, status, error,
    trailer, trailerStatus, trailerUnavailable,
    isLoading, isReady,
  } = useMovieDetail(id);

  // ── Loading ────────────────────────────────────────────────────────────────
  if (isLoading) return <PageLayout><DetailSkeleton /></PageLayout>;

  // ── Error ──────────────────────────────────────────────────────────────────
  if (status === 'failed') return (
    <PageLayout>
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <span className="material-symbols-outlined text-primary text-6xl mb-4">error</span>
        <h2 className="text-2xl font-bold mb-2">Failed to load movie</h2>
        <p className="text-slate-400 mb-6 max-w-sm">{error || 'Something went wrong.'}</p>
        <button
          onClick={() => navigate(-1)}
          className="px-6 py-3 bg-primary rounded-xl font-bold text-white hover:bg-red-700 transition-colors"
        >
          Go Back
        </button>
      </div>
    </PageLayout>
  );

  if (!isReady || !movie) return null;

  const {
    title, backdrop_path, poster_path, release_date, vote_average, vote_count,
    runtime, genres = [], overview, credits, similar, recommendations,
    budget, revenue, tagline, status: movieStatus, original_language,
  } = movie;

  const cast          = credits?.cast?.slice(0, 12) || [];
  const relatedMovies = (recommendations?.results?.length
    ? recommendations.results
    : similar?.results || []).slice(0, 8);
  const genreNames = getGenreNames([], genres);
  const director   = credits?.crew?.find((c) => c.job === 'Director');

  return (
    <PageLayout>
      {/* ── Backdrop ─────────────────────────────────────────────────────── */}
      <div className="relative w-full aspect-[16/9] md:aspect-[21/9] overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-background-dark via-background-dark/40 to-transparent z-10" />
        <img
          src={getBackdropUrl(backdrop_path, 'original')}
          alt={title}
          className="w-full h-full object-cover"
          loading="eager"
        />
        <button
          onClick={() => navigate(-1)}
          className="absolute top-4 left-4 z-20 flex items-center gap-2 px-3 py-2 rounded-full glass border border-white/10 text-white text-sm font-medium hover:bg-white/20 transition-colors"
        >
          <span className="material-symbols-outlined text-sm">arrow_back</span>
          Back
        </button>
      </div>

      {/* ── Info section ──────────────────────────────────────────────────── */}
      <section className="px-4 md:px-12 -mt-20 md:-mt-32 relative z-20">
        <div className="flex flex-col md:flex-row gap-6 items-end md:items-start">
          {/* Poster */}
          <div className="shrink-0 w-32 md:w-48 lg:w-56">
            <img
              src={getPosterUrl(poster_path, 'large')}
              alt={title}
              className="w-full rounded-xl shadow-2xl border-2 border-primary/20"
              loading="lazy"
            />
          </div>

          {/* Meta */}
          <div className="flex-1 flex flex-col gap-3 pb-2">
            {tagline && <p className="text-primary text-sm font-medium italic">"{tagline}"</p>}
            <h1 className="text-3xl md:text-5xl font-black text-white leading-tight tracking-tight">
              {title}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-sm text-slate-300">
              <span>{formatYear(release_date)}</span>
              {genreNames.length > 0 && <><span className="text-slate-600">•</span><span>{genreNames.join(', ')}</span></>}
              {runtime > 0 && <><span className="text-slate-600">•</span><span>{formatRuntime(runtime)}</span></>}
              {movieStatus && (
                <span className="px-2 py-0.5 bg-primary/10 text-primary text-xs font-semibold rounded-full">
                  {movieStatus}
                </span>
              )}
            </div>

            {/* Rating */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5 bg-yellow-500/10 border border-yellow-500/20 px-3 py-1.5 rounded-xl">
                <span className="material-symbols-outlined fill-icon text-yellow-400">star</span>
                <span className="text-yellow-400 font-bold text-lg">{vote_average?.toFixed(1)}</span>
                <span className="text-slate-400 text-xs">/ 10</span>
              </div>
              <span className="text-slate-400 text-sm">{formatVoteCount(vote_count)} votes</span>
              {director && (
                <span className="text-slate-400 text-sm hidden md:block">
                  Dir: <span className="text-slate-200 font-medium">{director.name}</span>
                </span>
              )}
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-3 mt-2">
              {/* Trailer button — uses data from backend */}
              {trailerUnavailable ? (
                <div className="flex items-center gap-2 px-6 py-3 bg-slate-800/60 border border-slate-700 rounded-xl text-slate-400 text-sm font-medium cursor-not-allowed select-none">
                  <span className="material-symbols-outlined text-lg">videocam_off</span>
                  Trailer unavailable
                </div>
              ) : trailerStatus === 'loading' ? (
                <div className="flex items-center gap-2 px-6 py-3 bg-primary/10 rounded-xl">
                  <div className="size-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  <span className="text-slate-400 text-sm">Loading trailer…</span>
                </div>
              ) : trailer ? (
                <button
                  onClick={() => setShowTrailer(true)}
                  className="flex items-center gap-2 px-6 py-3 bg-primary hover:bg-red-700 text-white font-bold rounded-xl transition-all transform hover:scale-105 shadow-lg shadow-primary/30"
                >
                  <span className="material-symbols-outlined">play_circle</span>
                  Watch Trailer
                </button>
              ) : null}

              <button
                onClick={() => dispatch(toggleFavorite(movie))}
                className={`flex items-center gap-2 px-6 py-3 font-bold rounded-xl border transition-all ${
                  isFav
                    ? 'bg-primary/20 border-primary/40 text-primary'
                    : 'bg-surface-dark border-border-dark text-slate-200 hover:border-primary/30 hover:text-primary'
                }`}
              >
                <span className={`material-symbols-outlined ${isFav ? 'fill-icon' : ''}`}>favorite</span>
                {isFav ? 'Favorited' : 'Favorite'}
              </button>
            </div>
          </div>
        </div>

        {/* Synopsis */}
        <div className="mt-10">
          <h3 className="text-lg font-bold mb-3 flex items-center gap-2">
            <span className="w-1 h-5 bg-primary rounded-full" /> Synopsis
          </h3>
          <p className="text-slate-300 leading-relaxed text-sm md:text-base max-w-4xl">
            {overview || 'No synopsis available.'}
          </p>
        </div>

        {/* Stats */}
        {(budget > 0 || revenue > 0 || release_date || original_language) && (
          <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
            {budget > 0 && (
              <div className="bg-card-dark border border-border-dark rounded-xl p-4">
                <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">Budget</p>
                <p className="font-bold text-sm">{formatCurrency(budget)}</p>
              </div>
            )}
            {revenue > 0 && (
              <div className="bg-card-dark border border-border-dark rounded-xl p-4">
                <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">Revenue</p>
                <p className="font-bold text-sm text-green-400">{formatCurrency(revenue)}</p>
              </div>
            )}
            {release_date && (
              <div className="bg-card-dark border border-border-dark rounded-xl p-4">
                <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">Release</p>
                <p className="font-bold text-sm">{formatDate(release_date)}</p>
              </div>
            )}
            {original_language && (
              <div className="bg-card-dark border border-border-dark rounded-xl p-4">
                <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">Language</p>
                <p className="font-bold text-sm uppercase">{original_language}</p>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Cast */}
      {cast.length > 0 && (
        <section className="mt-12 px-4 md:px-12">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <span className="w-1 h-5 bg-primary rounded-full" /> Top Cast
          </h3>
          <div className="flex gap-5 overflow-x-auto hide-scrollbar pb-4">
            {cast.map((person) => (
              <CastCard key={person.cast_id ?? person.id} person={person} />
            ))}
          </div>
        </section>
      )}

      {/* Related */}
      {relatedMovies.length > 0 && (
        <section className="mt-12 px-4 md:px-12 mb-8">
          <h3 className="text-lg font-bold flex items-center gap-2 mb-4">
            <span className="w-1 h-5 bg-primary rounded-full" /> Related Movies
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {relatedMovies.map((m) => <MovieCard key={m.id} movie={m} />)}
          </div>
        </section>
      )}

      {/* Trailer Modal */}
      {showTrailer && trailer?.key && (
        <TrailerModal
          videoKey={trailer.key}
          onClose={() => setShowTrailer(false)}
        />
      )}
    </PageLayout>
  );
};

export default MovieDetailPage;
