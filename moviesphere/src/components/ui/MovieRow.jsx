import React from 'react';
import { Link } from 'react-router-dom';
import MovieCard from './MovieCard';
import MovieCardSkeleton from './MovieCardSkeleton';

const MovieRow = ({ title, icon, movies = [], loading, viewAllLink, cardSize = 'md' }) => (
  <section className="space-y-4">
    <div className="px-4 md:px-12 flex items-center justify-between">
      <h2 className="text-xl md:text-2xl font-extrabold flex items-center gap-2">
        {icon && <span className="material-symbols-outlined text-primary">{icon}</span>}
        {title}
      </h2>
      {viewAllLink && (
        <Link to={viewAllLink} className="text-primary font-bold text-sm hover:underline">
          View All
        </Link>
      )}
    </div>
    <div className="flex overflow-x-auto hide-scrollbar gap-4 md:gap-6 px-4 md:px-12 pb-4">
      {loading ? (
        <MovieCardSkeleton count={6} />
      ) : (
        movies.map((movie) => (
          <MovieCard key={movie.id} movie={movie} size={cardSize} />
        ))
      )}
    </div>
  </section>
);

export default MovieRow;
