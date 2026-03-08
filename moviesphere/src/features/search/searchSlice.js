/**
 * searchSlice.js — UPGRADED
 * ─────────────────────────────────────────────────────────────────────────────
 * Now supports three media types via activeTab: 'movies' | 'tv' | 'people'
 * Each tab has its own results/status/page so switching tabs doesn't lose data.
 * Debouncing is still handled by useSearch hook → components pass in input value only.
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  searchMoviesFromBackend,
  searchTVFromBackend,
  searchPeopleFromBackend,
  searchMultiFromBackend,
} from '../../services/searchService';

// Per-tab state shape
const tabState = () => ({
  results:      [],
  page:         1,
  totalPages:   1,
  totalResults: 0,
  hasNextPage:  false,
  status:       'idle',
  error:        null,
});

// ─── Thunks ───────────────────────────────────────────────────────────────────

export const performSearch = createAsyncThunk(
  'search/perform',
  async ({ query, page = 1, type = 'movie' }, { rejectWithValue }) => {
    try {
      let result;
      switch (type) {
        case 'tv':     result = await searchTVFromBackend(query, page);     break;
        case 'person': result = await searchPeopleFromBackend(query, page); break;
        case 'multi':  result = await searchMultiFromBackend(query, page, 'multi'); break;
        default:       result = await searchMoviesFromBackend(query, page); break;
      }
      return { ...result, _query: query, _page: page, _type: type };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// ─── Slice ─────────────────────────────────────────────────────────────────────

const searchSlice = createSlice({
  name: 'search',
  initialState: {
    query:     '',
    activeTab: 'movies', // 'movies' | 'tv' | 'people'
    tabs: {
      movies:  tabState(),
      tv:      tabState(),
      people:  tabState(),
    },
  },
  reducers: {
    setQuery(state, { payload }) {
      state.query = payload;
      // Clear all tabs on query clear
      if (!payload) {
        state.tabs.movies  = tabState();
        state.tabs.tv      = tabState();
        state.tabs.people  = tabState();
      }
    },
    setActiveTab(state, { payload }) {
      state.activeTab = payload;
    },
    clearSearch(state) {
      state.query     = '';
      state.tabs.movies  = tabState();
      state.tabs.tv      = tabState();
      state.tabs.people  = tabState();
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(performSearch.pending, (state, { meta }) => {
        const tabKey = meta.arg.type === 'tv' ? 'tv' : meta.arg.type === 'person' ? 'people' : 'movies';
        state.tabs[tabKey].status = 'loading';
        state.tabs[tabKey].error  = null;
        if (meta.arg.page === 1) state.tabs[tabKey].results = [];
      })
      .addCase(performSearch.fulfilled, (state, { payload }) => {
        const tabKey = payload._type === 'tv' ? 'tv' : payload._type === 'person' ? 'people' : 'movies';
        const tab    = state.tabs[tabKey];
        tab.status       = 'succeeded';
        tab.page         = payload.meta?.page         ?? payload._page;
        tab.totalPages   = payload.meta?.totalPages   ?? 1;
        tab.totalResults = payload.meta?.totalResults ?? 0;
        tab.hasNextPage  = payload.meta?.hasNextPage  ?? false;
        if (payload._page > 1) {
          tab.results = [...tab.results, ...(payload.data ?? [])];
        } else {
          tab.results = payload.data ?? [];
        }
      })
      .addCase(performSearch.rejected, (state, { payload, meta }) => {
        const tabKey = meta.arg.type === 'tv' ? 'tv' : meta.arg.type === 'person' ? 'people' : 'movies';
        state.tabs[tabKey].status = 'failed';
        state.tabs[tabKey].error  = payload;
      });
  },
});

export const { setQuery, setActiveTab, clearSearch } = searchSlice.actions;

// ─── Selectors ────────────────────────────────────────────────────────────────
export const selectSearch        = (s) => s.search;
export const selectSearchQuery   = (s) => s.search.query;
export const selectSearchActiveTab = (s) => s.search.activeTab;
export const selectSearchTab     = (tabKey) => (s) => s.search.tabs[tabKey] ?? tabState();

// Legacy selectors (keep for backward compat)
export const selectSearchResults = (s) => s.search.tabs[s.search.activeTab]?.results ?? [];
export const selectSearchStatus  = (s) => s.search.tabs[s.search.activeTab]?.status ?? 'idle';
export const selectSearchMeta    = (s) => {
  const tab = s.search.tabs[s.search.activeTab] ?? tabState();
  return { page: tab.page, totalPages: tab.totalPages, totalResults: tab.totalResults, hasNextPage: tab.hasNextPage };
};

export default searchSlice.reducer;
