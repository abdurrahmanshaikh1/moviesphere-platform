/**
 * useMovieDetail.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Fetches full movie details AND its trailer in parallel.
 * Clears stale detail state on movieId change.
 *
 * Usage:
 *   const { movie, trailer, status, error, trailerStatus } = useMovieDetail(id);
 */

import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  loadMovieDetails,
  loadMovieTrailer,
  clearDetail,
  selectMovieDetail,
  selectMovieTrailer,
  selectTrailerStatus,
} from '../features/movies/moviesSlice';

const useMovieDetail = (movieId) => {
  const dispatch = useDispatch();
  const detail        = useSelector(selectMovieDetail);
  const trailer       = useSelector(selectMovieTrailer);
  const trailerStatus = useSelector(selectTrailerStatus);

  useEffect(() => {
    if (!movieId) return;

    // Clear stale data from previous navigation
    dispatch(clearDetail());

    // Fetch details and trailer in parallel
    dispatch(loadMovieDetails(movieId));
    dispatch(loadMovieTrailer(movieId));

    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [movieId, dispatch]);

  return {
    movie:         detail.data,
    status:        detail.status,
    error:         detail.error,
    trailer,
    trailerStatus,
    trailerError:  detail.trailerError,
    isLoading:     detail.status === 'loading',
    isReady:       detail.status === 'succeeded' && detail.data !== null,
    hasTrailer:    trailer !== null,
    trailerUnavailable:
      trailerStatus === 'succeeded' && trailer === null,
  };
};

export default useMovieDetail;
