/**
 * MovieCard.jsx — UPGRADED
 * ─────────────────────────────────────────────────────────────────────────────
 * Favorites now use the server-persisted watchlistSlice instead of the local
 * moviesSlice.favorites array.
 *
 * For authenticated users: dispatches addMovieToFavorites / removeMovieFromFavorites
 *   which call the backend and update MongoDB.
 * For guest users: falls back to local toggleFavorite (session-only).
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toggleFavorite, selectIsFavorite } from '../../features/movies/moviesSlice';
import {
  selectIsInFavorites, selectIsFavPending,
  addMovieToFavorites, removeMovieFromFavorites,
} from '../../features/watchlist/watchlistSlice';
import { selectIsAuthenticated } from '../../features/auth/authSlice';
import { getPosterUrl, formatYear, formatRating, getGenreNames } from '../../utils/helpers';

const MovieCard = ({ movie, size = 'md' }) => {
  const dispatch        = useDispatch();
  const isAuthenticated = useSelector(selectIsAuthenticated);

  // Server-persisted check (when logged in)
  const isInServerFav  = useSelector(selectIsInFavorites(movie?.id));
  // Local session check (when guest)
  const isLocalFav     = useSelector(selectIsFavorite(movie?.id));
  // Loading state while add/remove is in-flight
  const isPending      = useSelector(selectIsFavPending(movie?.id));

  const isFavorite = isAuthenticated ? isInServerFav : isLocalFav;

  if (!movie) return null;

  const { id, title, poster_path, release_date, vote_average, genre_ids = [], genres = [] } = movie;
  const genreNames = getGenreNames(genre_ids, genres);
  const year       = formatYear(release_date);
  const rating     = formatRating(vote_average);
  // const posterUrl  = getPosterUrl(poster_path, size === 'lg' ? 'large' : 'medium');
     const posterUrl = (path, size = 'medium') => {
  if (!path) return ''; // fallback handled in <img onError>
  const base = 'https://image.tmdb.org/t/p/'; // TMDB base
  const sizeMap = {
    small: 'w200',
    medium: 'w500',
    large: 'w780',
  };
  return base + (sizeMap[size] || sizeMap.medium) + path;
};




  

  const handleFavorite = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isAuthenticated) {
      // Server-persisted: add or remove from backend + Redux
      if (isInServerFav) {
        dispatch(removeMovieFromFavorites(movie.id));
      } else {
        dispatch(addMovieToFavorites({ movie }));
      }
    } else {
      // Guest: local session only
      dispatch(toggleFavorite(movie));
    }
  };

  return (
    <Link
      to={`/movie/${id}`}
      className={`group flex-none cursor-pointer ${
        size === 'sm' ? 'w-36 md:w-44' :
        size === 'lg' ? 'w-56 md:w-72' :
        'w-44 md:w-56'
      }`}
    >
      <div className="relative aspect-[2/3] rounded-xl overflow-hidden mb-3 shadow-lg transition-transform duration-300 group-hover:scale-[1.03]">
        <img
          src={posterUrl(poster_path)}
          alt={title}
          className="w-full h-full object-cover"
          loading="lazy"
          onError={(e) => { e.target.src = `https://via.placeholder.com/300x450/2a1414/ec1313?text=${encodeURIComponent(title || 'N/A')}`; }}
        />
        {/* Overlay */}
        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <span className="material-symbols-outlined text-white text-5xl">play_circle</span>
        </div>
        {/* Rating Badge */}
        <div className="absolute top-2 left-2 bg-black/70 backdrop-blur-md rounded-lg px-2 py-1 flex items-center gap-1">
          <span className="material-symbols-outlined fill-icon text-yellow-400 text-sm">star</span>
          <span className="text-xs font-bold text-white">{rating}</span>
        </div>
        {/* Favorite Button */}
        <button
          onClick={handleFavorite}
          disabled={isPending}
          className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 backdrop-blur-md hover:bg-primary/80 transition-colors disabled:opacity-60"
          aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          {isPending ? (
            <div className="size-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <span className={`material-symbols-outlined text-sm ${isFavorite ? 'fill-icon text-primary' : 'text-white'}`}>
              favorite
            </span>
          )}
        </button>
      </div>
      <h3 className="font-bold text-sm truncate group-hover:text-primary transition-colors duration-200">
        {title}
      </h3>
      <div className="flex items-center justify-between text-slate-400 text-xs mt-0.5">
        <span>{year} {genreNames[0] ? `• ${genreNames[0]}` : ''}</span>
      </div>
    </Link>
  );
};

export default MovieCard;
