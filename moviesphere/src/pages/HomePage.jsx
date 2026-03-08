/**
 * HomePage.jsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Uses useMovies() to pull data from the BACKEND via Redux.
 * Supports tab switching (popular / top-rated / now-playing) + infinite scroll.
 */

import React from 'react';
import { useSearchParams } from 'react-router-dom';
import PageLayout from '../components/layout/PageLayout';
import HeroSection from '../components/ui/HeroSection';
import MovieRow from '../components/ui/MovieRow';
import MovieCard from '../components/ui/MovieCard';
import { MovieGridSkeleton } from '../components/ui/MovieCardSkeleton';
import ErrorState from '../components/ui/ErrorState';
import { useInfiniteScroll } from '../hooks/useInfiniteScroll';
import useMovies from '../hooks/useMovies';

const TABS = [
  { id: 'popular',    label: 'Popular',     icon: 'local_fire_department', category: 'popular' },
  { id: 'toprated',   label: 'Top Rated',   icon: 'auto_awesome',          category: 'topRated' },
  { id: 'nowplaying', label: 'Now Playing', icon: 'theaters',              category: 'nowPlaying' },
];

const HomePage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'popular';
  const activeCategory = TABS.find((t) => t.id === activeTab)?.category || 'popular';

  // Trending is always loaded for the hero + row
  const trending = useMovies('trending');

  // The active tab's data is loaded dynamically based on URL param
  const tabMovies = useMovies(activeCategory);

  // Infinite scroll sentinel for the tab grid
  const sentinelRef = useInfiniteScroll(
    tabMovies.loadMore,
    tabMovies.hasNextPage,
    tabMovies.isLoadingMore
  );

  const heroMovie   = trending.movies[0] || null;
  const trendingRow = trending.movies.slice(1, 11);

  return (
    <PageLayout>
      {/* Hero — first trending movie */}
      <HeroSection movie={heroMovie} />

      {/* Trending Row */}
      <section className="mt-10 space-y-8">
        <MovieRow
          title="Trending This Week"
          icon="local_fire_department"
          movies={trendingRow}
          loading={trending.isLoading && trendingRow.length === 0}
          error={trending.error}
          onRetry={trending.retry}
        />
      </section>

      {/* Tab Grid */}
      <section className="mt-14 px-4 md:px-12">
        {/* Tab bar */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex gap-1 bg-surface-dark rounded-xl p-1 border border-border-dark">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSearchParams({ tab: tab.id })}
                className={`flex items-center gap-1.5 px-3 md:px-4 py-2 rounded-lg text-xs md:text-sm font-bold transition-all ${
                  activeTab === tab.id
                    ? 'bg-primary text-white shadow-lg'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className="material-symbols-outlined text-sm hidden sm:block">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>
          {tabMovies.totalResults > 0 && (
            <span className="text-slate-500 text-sm hidden md:block">
              {tabMovies.totalResults.toLocaleString()} movies
            </span>
          )}
        </div>

        {/* Error state */}
        {tabMovies.error && !tabMovies.isLoading && (
          <ErrorState message={tabMovies.error} onRetry={tabMovies.retry} />
        )}

        {/* Initial skeleton */}
        {tabMovies.isLoading && tabMovies.movies.length === 0 && (
          <MovieGridSkeleton count={10} />
        )}

        {/* Grid */}
        {tabMovies.movies.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
            {tabMovies.movies.map((movie) => (
              <div key={movie.id} className="animate-fade-in">
                <MovieCard movie={movie} />
              </div>
            ))}
          </div>
        )}

        {/* Infinite scroll sentinel + status */}
        <div ref={sentinelRef} className="h-10 mt-6 flex items-center justify-center">
          {tabMovies.isLoadingMore && (
            <div className="flex items-center gap-2 text-slate-400 text-sm">
              <div className="size-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              Loading more…
            </div>
          )}
          {!tabMovies.hasNextPage && tabMovies.movies.length > 0 && (
            <p className="text-slate-500 text-sm">You've reached the end</p>
          )}
        </div>
      </section>
    </PageLayout>
  );
};

export default HomePage;
