import { useEffect, useCallback, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  loadTrendingMovies,
  loadPopularMovies,
  loadTopRatedMovies,
  loadNowPlayingMovies,
  selectTrending,
  selectPopular,
  selectTopRated,
  selectNowPlaying,
  resetList,
} from '../features/movies/moviesSlice';

const CATEGORY_MAP = {
  trending:   { selector: selectTrending,   thunk: loadTrendingMovies },
  popular:    { selector: selectPopular,    thunk: loadPopularMovies },
  topRated:   { selector: selectTopRated,   thunk: loadTopRatedMovies },
  nowPlaying: { selector: selectNowPlaying, thunk: loadNowPlayingMovies },
};

const useMovies = (category = 'popular', fetchArgs = {}) => {
  const dispatch = useDispatch();
  const { selector, thunk } = CATEGORY_MAP[category] || CATEGORY_MAP.popular;
  const state = useSelector(selector);
  const { items, page, totalPages, hasNextPage, status, error } = state;

  // Stable ref for fetchArgs so it doesn't cause infinite re-renders
  const fetchArgsRef = useRef(fetchArgs);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(thunk({ page: 1, ...fetchArgsRef.current }));
    }
  }, [dispatch, status, thunk]);

  const loadMore = useCallback(() => {
    if (hasNextPage && status !== 'loading') {
      dispatch(thunk({ page: page + 1, ...fetchArgsRef.current }));
    }
  }, [dispatch, thunk, hasNextPage, status, page]);

  const retry = useCallback(() => {
    dispatch(resetList(category));
    dispatch(thunk({ page: 1, ...fetchArgsRef.current }));
  }, [dispatch, thunk, category]);

  return {
    movies:        items,
    status,
    error,
    page,
    totalPages,
    hasNextPage,
    isLoading:     status === 'loading',
    isLoadingMore: status === 'loading' && items.length > 0,
    isEmpty:       status === 'succeeded' && items.length === 0,
    loadMore,
    retry,
  };
};

export default useMovies;
