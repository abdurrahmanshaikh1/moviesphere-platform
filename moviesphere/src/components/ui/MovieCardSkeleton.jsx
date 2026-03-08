import React from 'react';

const MovieCardSkeleton = ({ count = 5 }) => (
  <>
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="flex-none w-44 md:w-56 animate-pulse">
        <div className="aspect-[2/3] rounded-xl bg-card-dark mb-3" />
        <div className="h-4 bg-card-dark rounded w-3/4 mb-2" />
        <div className="h-3 bg-card-dark rounded w-1/2" />
      </div>
    ))}
  </>
);

export const MovieGridSkeleton = ({ count = 8 }) => (
  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="animate-pulse">
        <div className="aspect-[2/3] rounded-xl bg-card-dark mb-3" />
        <div className="h-4 bg-card-dark rounded w-3/4 mb-2" />
        <div className="h-3 bg-card-dark rounded w-1/2" />
      </div>
    ))}
  </div>
);

export default MovieCardSkeleton;
