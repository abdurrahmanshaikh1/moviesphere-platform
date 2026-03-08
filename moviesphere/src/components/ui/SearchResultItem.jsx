import React from 'react';
import { Link } from 'react-router-dom';
import { getPosterUrl, formatYear, formatRating, getGenreNames } from '../../utils/helpers';

const SearchResultItem = ({ movie, featured = false }) => {
  const { id, title, poster_path, release_date, vote_average, genre_ids = [], overview } = movie;
  const year = formatYear(release_date);
  const rating = formatRating(vote_average);
  const genreNames = getGenreNames(genre_ids);

  return (
    <Link
      to={`/movie/${id}`}
      className={`flex gap-4 p-3 rounded-xl border transition-colors cursor-pointer group animate-fade-in ${
        featured
          ? 'bg-primary/5 border-primary/20 hover:bg-primary/10'
          : 'bg-transparent border-transparent hover:bg-surface-dark'
      }`}
    >
      <div className="w-16 md:w-20 shrink-0 rounded-lg overflow-hidden shadow-md aspect-[2/3]">
        <img
          src={getPosterUrl(poster_path, 'small')}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
          onError={(e) => { e.target.src = `https://via.placeholder.com/185x278/2a1414/ec1313?text=${encodeURIComponent(title?.charAt(0) || '?')}`; }}
        />
      </div>
      <div className="flex flex-col justify-center min-w-0">
        <h4 className="font-bold text-slate-100 text-sm md:text-base truncate group-hover:text-primary transition-colors">
          {title}
        </h4>
        <p className="text-xs text-slate-400 mt-0.5">
          {year}{genreNames[0] ? ` • ${genreNames[0]}` : ''}
          {genreNames[1] ? `/${genreNames[1]}` : ''}
        </p>
        {overview && (
          <p className="text-xs text-slate-500 mt-1 line-clamp-2 hidden md:block">{overview}</p>
        )}
        <div className="flex items-center mt-1.5 gap-1 text-primary">
          <span className="material-symbols-outlined fill-icon text-sm">star</span>
          <span className="text-xs font-bold">{rating}</span>
        </div>
      </div>
    </Link>
  );
};

export default SearchResultItem;
