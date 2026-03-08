import React from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toggleFavorite, selectIsFavorite } from '../../features/movies/moviesSlice';
import { getBackdropUrl, getPosterUrl, formatRating, getGenreNames, clampText } from '../../utils/helpers';

const HeroSection = ({ movie }) => {
  const dispatch = useDispatch();
  const isFav = useSelector(selectIsFavorite(movie?.id));

  if (!movie) return (
    <div className="relative w-full min-h-[70vh] flex items-end px-4 md:px-12 pb-16 pt-24 overflow-hidden animate-pulse">
      <div className="absolute inset-0 bg-card-dark" />
      <div className="relative z-20 space-y-4 max-w-3xl">
        <div className="h-6 w-32 bg-border-dark rounded-full" />
        <div className="h-16 w-80 bg-border-dark rounded-xl" />
        <div className="h-4 w-96 bg-border-dark rounded" />
        <div className="h-4 w-72 bg-border-dark rounded" />
      </div>
    </div>
  );

  const { id, title, backdrop_path, vote_average, genre_ids = [], overview } = movie;
  const backdropUrl = getBackdropUrl(backdrop_path, 'original');
  const rating = formatRating(vote_average);
  const genres = getGenreNames(genre_ids);

  return (
    <section className="relative w-full min-h-[72vh] flex items-end px-4 md:px-12 pb-16 pt-24 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-t from-background-dark via-background-dark/60 to-transparent z-10" />
        <div className="absolute inset-0 bg-gradient-to-r from-background-dark via-background-dark/30 to-transparent z-10" />
        <img
          src={backdropUrl}
          alt={title}
          className="w-full h-full object-cover scale-105"
          loading="eager"
          onError={(e) => { e.target.style.display = 'none'; }}
        />
      </div>

      {/* Content */}
      <div className="relative z-20 max-w-3xl space-y-5 animate-slide-up">
        {/* Badges */}
        <div className="flex items-center gap-3 flex-wrap">
          <span className="px-3 py-1 bg-primary text-white text-xs font-bold rounded-full uppercase tracking-wider">
            Trending #1
          </span>
          <div className="flex items-center gap-1 text-yellow-400">
            <span className="material-symbols-outlined fill-icon text-sm">star</span>
            <span className="text-sm font-bold text-slate-100">{rating} / 10</span>
          </div>
          {genres.slice(0, 2).map((g) => (
            <span key={g} className="px-2 py-0.5 bg-white/10 backdrop-blur-sm text-white text-xs font-medium rounded-full">
              {g}
            </span>
          ))}
        </div>

        {/* Title */}
        <h1 className="text-4xl sm:text-5xl md:text-7xl font-black text-white leading-tight tracking-tighter">
          {title?.split(':')[0]}
          {title?.includes(':') && (
            <>:<br /><span className="text-primary">{title.split(':')[1]}</span></>
          )}
        </h1>

        {/* Description */}
        <p className="text-base md:text-lg text-slate-300 max-w-xl leading-relaxed">
          {clampText(overview, 200)}
        </p>

        {/* Actions */}
        <div className="flex flex-wrap gap-3">
          <Link
            to={`/movie/${id}`}
            className="flex items-center gap-2 px-6 md:px-8 py-3 md:py-4 bg-primary hover:bg-red-700 text-white font-bold rounded-xl transition-all transform hover:scale-105 shadow-lg shadow-primary/30"
          >
            <span className="material-symbols-outlined">play_circle</span>
            Watch Trailer
          </Link>
          <button
            onClick={() => dispatch(toggleFavorite(movie))}
            className={`flex items-center gap-2 px-6 md:px-8 py-3 md:py-4 font-bold rounded-xl backdrop-blur-md transition-all border ${
              isFav
                ? 'bg-primary/20 border-primary/50 text-primary'
                : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
            }`}
          >
            <span className={`material-symbols-outlined ${isFav ? 'fill-icon' : ''}`}>favorite</span>
            {isFav ? 'Favorited' : 'Add to Favorites'}
          </button>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
