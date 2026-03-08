/**
 * useSearch.js — FIXED
 * Compatible with the tab-based searchSlice (tabs.movies / tabs.tv / tabs.people).
 * Old hook tried to destructure flat {results, page, status} from slice root — that broke.
 * Now reads per-tab state and dispatches per-tab thunks.
 * Adds: search history (localStorage), multi-tab parallel fetch.
 */

import { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  performSearch,
  setQuery,
  clearSearch,
  setActiveTab,
  selectSearchQuery,
  selectSearchActiveTab,
  selectSearchTab,
} from '../features/search/searchSlice';
import { useDebounce } from './useDebounce';
import { DEBOUNCE_DELAY } from '../utils/constants';

// ── Search History (localStorage) ────────────────────────────────────────────
const HISTORY_KEY = 'ms_search_history';
const MAX_HISTORY = 8;

export const getSearchHistory = () => {
  try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]'); }
  catch { return []; }
};

export const addToSearchHistory = (query) => {
  if (!query?.trim() || query.trim().length < 2) return;
  const q = query.trim();
  const prev = getSearchHistory().filter(h => h.toLowerCase() !== q.toLowerCase());
  const next = [q, ...prev].slice(0, MAX_HISTORY);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
};

export const removeFromHistory = (query) => {
  const next = getSearchHistory().filter(h => h.toLowerCase() !== query.toLowerCase());
  localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
};

export const clearSearchHistory = () => localStorage.removeItem(HISTORY_KEY);

// ── Type map ─────────────────────────────────────────────────────────────────
const TYPE_MAP = { movies: 'movie', tv: 'tv', people: 'person' };

// ── Hook ─────────────────────────────────────────────────────────────────────
const useSearch = (debounceDelay = DEBOUNCE_DELAY) => {
  const dispatch    = useDispatch();
  const query       = useSelector(selectSearchQuery);
  const activeTab   = useSelector(selectSearchActiveTab);

  const moviesTab  = useSelector(selectSearchTab('movies'));
  const tvTab      = useSelector(selectSearchTab('tv'));
  const peopleTab  = useSelector(selectSearchTab('people'));

  const [inputValue, setInputValue] = useState(query);
  const debouncedValue = useDebounce(inputValue, debounceDelay);

  useEffect(() => {
    dispatch(setQuery(debouncedValue));
    if (debouncedValue.trim().length >= 2) {
      const q = debouncedValue.trim();
      dispatch(performSearch({ query: q, page: 1, type: 'movie'  }));
      dispatch(performSearch({ query: q, page: 1, type: 'tv'     }));
      dispatch(performSearch({ query: q, page: 1, type: 'person' }));
      addToSearchHistory(q);
    }
  }, [debouncedValue, dispatch]);

  const loadMore = useCallback(() => {
    const tab  = activeTab === 'movies' ? moviesTab : activeTab === 'tv' ? tvTab : peopleTab;
    const type = TYPE_MAP[activeTab] || 'movie';
    if (tab.hasNextPage && tab.status !== 'loading' && query) {
      dispatch(performSearch({ query, page: tab.page + 1, type }));
    }
  }, [dispatch, query, activeTab, moviesTab, tvTab, peopleTab]);

  const clear = useCallback(() => {
    setInputValue('');
    dispatch(clearSearch());
  }, [dispatch]);

  const switchTab = useCallback((tab) => {
    dispatch(setActiveTab(tab));
    const tabState = tab === 'movies' ? moviesTab : tab === 'tv' ? tvTab : peopleTab;
    if (tabState.status === 'idle' && query?.trim().length >= 2) {
      dispatch(performSearch({ query: query.trim(), page: 1, type: TYPE_MAP[tab] }));
    }
  }, [dispatch, query, moviesTab, tvTab, peopleTab]);

  const activeTabState = activeTab === 'movies' ? moviesTab : activeTab === 'tv' ? tvTab : peopleTab;
  const isIdle = !debouncedValue || debouncedValue.trim().length < 2;

  return {
    inputValue, setInputValue, clear,
    query, activeTab, switchTab,
    moviesTab, tvTab, peopleTab,
    results:      activeTabState.results,
    status:       activeTabState.status,
    error:        activeTabState.error,
    totalResults: activeTabState.totalResults,
    page:         activeTabState.page,
    hasNextPage:  activeTabState.hasNextPage,
    isIdle,
    isLoading:        activeTabState.status === 'loading',
    isInitialLoading: activeTabState.status === 'loading' && activeTabState.results.length === 0,
    isLoadingMore:    activeTabState.status === 'loading' && activeTabState.results.length > 0,
    hasResults:       activeTabState.results.length > 0,
    isEmpty:          activeTabState.status === 'succeeded' && activeTabState.results.length === 0 && !isIdle,
    isFailed:         activeTabState.status === 'failed',
    loadMore,
  };
};

export default useSearch;
