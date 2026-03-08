/**
 * SearchPage.jsx — Fixed tabs + search history + Framer Motion
 * Tabs work because useSearch now reads per-tab state from searchSlice correctly.
 */
import React, { useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useInfiniteScroll } from '../hooks/useInfiniteScroll';
import useSearch, { getSearchHistory, removeFromHistory, clearSearchHistory } from '../hooks/useSearch';
import { IMAGE_SIZES } from '../utils/constants';

const fade = {
  hidden:  { opacity: 0, y: 14 },
  visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.045, duration: 0.28 } }),
};

// Skeletons
const SkRow = () => (
  <div className="flex gap-4 p-3 rounded-xl bg-primary/5 border border-primary/10 animate-pulse">
    <div className="w-20 h-28 rounded-lg bg-white/8 shrink-0" />
    <div className="flex flex-col justify-center gap-2.5 flex-1">
      <div className="h-4 bg-white/8 rounded w-3/4" />
      <div className="h-3 bg-white/5 rounded w-1/2" />
      <div className="h-3 bg-white/5 rounded w-1/3" />
    </div>
  </div>
);
const SkCard = () => (
  <div className="animate-pulse">
    <div className="aspect-[2/3] bg-white/8 rounded-xl mb-2" />
    <div className="h-3 bg-white/8 rounded w-3/4 mb-1" />
    <div className="h-2.5 bg-white/5 rounded w-1/2" />
  </div>
);
const SkCircle = () => (
  <div className="flex flex-col items-center w-24 animate-pulse shrink-0">
    <div className="size-20 rounded-full bg-white/8 mb-2" />
    <div className="h-2.5 bg-white/5 rounded w-14" />
  </div>
);

// Movie row item
const MovieItem = ({ item, index }) => {
  const navigate = useNavigate();
  const year = (item.release_date||item.first_air_date) ? new Date(item.release_date||item.first_air_date).getFullYear() : null;
  return (
    <motion.div custom={index} variants={fade} initial="hidden" animate="visible"
      onClick={() => navigate(`/movie/${item.id}`)}
      className="flex gap-4 p-3 rounded-xl bg-white/3 border border-white/6 hover:bg-primary/8 hover:border-primary/20 transition-all cursor-pointer group"
    >
      <div className="w-20 h-28 rounded-lg overflow-hidden shrink-0 shadow-md">
        <img
          src={item.poster_path ? `${IMAGE_SIZES.poster.medium}${item.poster_path}` : `https://via.placeholder.com/185x278/2a1414/ec1313?text=${encodeURIComponent((item.title||item.name||'?')[0])}`}
          alt={item.title||item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" loading="lazy"
        />
      </div>
      <div className="flex flex-col justify-center gap-1 min-w-0">
        <h4 className="font-bold text-slate-100 group-hover:text-primary transition-colors truncate">{item.title||item.name}</h4>
        <p className="text-xs text-slate-500">{[year, item.original_language?.toUpperCase()].filter(Boolean).join(' · ')}</p>
        {item.vote_average > 0 && (
          <div className="flex items-center gap-1 text-primary mt-0.5">
            <span className="material-symbols-outlined fill-icon text-sm leading-none">star</span>
            <span className="text-xs font-bold">{item.vote_average.toFixed(1)}</span>
          </div>
        )}
        {item.overview && <p className="text-xs text-slate-600 mt-1 line-clamp-2 hidden sm:block">{item.overview}</p>}
      </div>
    </motion.div>
  );
};

// TV grid card
const TVCard = ({ item, index }) => {
  const navigate = useNavigate();
  return (
    <motion.div custom={index} variants={fade} initial="hidden" animate="visible"
      onClick={() => navigate(`/movie/${item.id}`)} className="group cursor-pointer">
      <div className="aspect-[2/3] rounded-xl overflow-hidden mb-2 relative shadow-lg">
        <img src={item.poster_path ? `${IMAGE_SIZES.poster.medium}${item.poster_path}` : 'https://via.placeholder.com/300x450/2a1414/ec1313?text=TV'}
          alt={item.name||item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <span className="material-symbols-outlined text-white text-4xl">play_circle</span>
        </div>
        {item.vote_average > 0 && (
          <div className="absolute top-2 left-2 bg-black/70 backdrop-blur rounded-lg px-2 py-1 flex items-center gap-1">
            <span className="material-symbols-outlined fill-icon text-yellow-400 text-xs leading-none">star</span>
            <span className="text-xs font-bold text-white">{item.vote_average.toFixed(1)}</span>
          </div>
        )}
      </div>
      <h4 className="font-bold text-xs text-slate-200 truncate group-hover:text-primary transition-colors">{item.name||item.title}</h4>
      <p className="text-[10px] text-slate-600">{item.first_air_date ? new Date(item.first_air_date).getFullYear() : ''}</p>
    </motion.div>
  );
};

// Actor circle
const ActorCard = ({ person, index }) => (
  <motion.div custom={index} variants={fade} initial="hidden" animate="visible"
    className="flex flex-col items-center shrink-0 w-24 cursor-pointer group">
    <div className="size-20 rounded-full border-2 border-transparent group-hover:border-primary/50 p-0.5 mb-2 transition-colors">
      <img
        src={person.profile_path ? `${IMAGE_SIZES.profile.medium}${person.profile_path}` : 'https://via.placeholder.com/185x185/2a1414/ec1313?text=?'}
        alt={person.name} className="w-full h-full rounded-full object-cover" loading="lazy" />
    </div>
    <p className="text-xs font-bold text-center truncate w-full text-slate-300 group-hover:text-primary transition-colors px-1">{person.name}</p>
    <p className="text-[10px] text-slate-600 text-center">{person.known_for_department}</p>
  </motion.div>
);

// History panel (shown when no query)
const HistoryPanel = ({ onSelect }) => {
  const [hist, setHist] = React.useState(getSearchHistory());
  const remove = (q) => { removeFromHistory(q); setHist(getSearchHistory()); };
  const clear  = ()  => { clearSearchHistory(); setHist([]); };

  if (!hist.length) return (
    <div className="flex flex-col items-center py-24 text-center">
      <span className="material-symbols-outlined text-slate-800 text-6xl mb-4">search</span>
      <h3 className="text-lg font-bold text-slate-500 mb-1">Search MovieSphere</h3>
      <p className="text-slate-700 text-sm max-w-xs">Find movies, TV shows, and actors. Results appear as you type.</p>
    </div>
  );

  return (
    <div className="pt-6">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-bold text-slate-400 flex items-center gap-2">
          <span className="material-symbols-outlined text-slate-600 text-base">history</span>Recent Searches
        </h3>
        <button onClick={clear} className="text-xs text-slate-600 hover:text-red-400 font-semibold transition-colors">Clear all</button>
      </div>
      <div className="space-y-0.5">
        {hist.map((q, i) => (
          <motion.div key={q} custom={i} variants={fade} initial="hidden" animate="visible"
            className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-white/5 group transition-colors">
            <span className="material-symbols-outlined text-slate-700 text-base">history</span>
            <button onClick={() => onSelect(q)} className="flex-1 text-left text-sm text-slate-400 group-hover:text-white">{q}</button>
            <button onClick={() => remove(q)} className="opacity-0 group-hover:opacity-100 text-slate-700 hover:text-red-400 transition-all">
              <span className="material-symbols-outlined text-sm leading-none">close</span>
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

const TABS = [
  { id: 'movies', label: 'Movies',   icon: 'movie'  },
  { id: 'tv',     label: 'TV Shows', icon: 'tv'     },
  { id: 'people', label: 'Actors',   icon: 'person' },
];

const SearchPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const inputRef = useRef(null);

  const {
    inputValue, setInputValue, clear,
    query, activeTab, switchTab,
    moviesTab, tvTab, peopleTab,
    isIdle, loadMore,
  } = useSearch();

  // Pre-fill from URL
  useEffect(() => {
    const urlQ = new URLSearchParams(location.search).get('q');
    if (urlQ && urlQ !== inputValue) setInputValue(urlQ);
    setTimeout(() => inputRef.current?.focus(), 80);
  }, []); // eslint-disable-line

  const activeTabState = activeTab === 'movies' ? moviesTab : activeTab === 'tv' ? tvTab : peopleTab;
  const sentinelRef = useInfiniteScroll(loadMore, activeTabState.hasNextPage, activeTabState.status === 'loading');

  const historySelect = (q) => { setInputValue(q); navigate(`/search?q=${encodeURIComponent(q)}`); };

  const Empty = ({ icon, msg }) => (
    <div className="flex flex-col items-center py-20 text-center">
      <span className="material-symbols-outlined text-slate-800 text-6xl mb-4">{icon}</span>
      <p className="font-bold text-slate-500">{msg}</p>
    </div>
  );

  return (
    <div className="relative flex min-h-screen flex-col bg-[#120808]">

      {/* Header */}
      <div className="sticky top-0 z-40 bg-[#120808]/96 backdrop-blur-xl border-b border-white/5">
        <div className="flex items-center gap-3 p-4">
          <motion.button whileTap={{ scale: 0.88 }} onClick={() => navigate(-1)}
            className="size-10 flex items-center justify-center rounded-full hover:bg-white/8 transition-colors shrink-0">
            <span className="material-symbols-outlined text-slate-400">arrow_back</span>
          </motion.button>
          <div className="flex-1 flex items-center gap-3 h-12 px-4 rounded-xl border border-primary/20 bg-white/4 shadow-inner">
            <span className="material-symbols-outlined text-primary text-[18px] shrink-0">search</span>
            <input ref={inputRef} value={inputValue} onChange={e => setInputValue(e.target.value)}
              placeholder="Search movies, shows, actors…"
              className="flex-1 bg-transparent text-slate-100 placeholder-slate-600 text-sm outline-none font-medium" />
            {inputValue && (
              <button onClick={clear} className="text-slate-500 hover:text-slate-300">
                <span className="material-symbols-outlined text-[18px] leading-none">cancel</span>
              </button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <AnimatePresence>
          {!isIdle && (
            <motion.div initial={{opacity:0,height:0}} animate={{opacity:1,height:'auto'}} exit={{opacity:0,height:0}}
              className="overflow-hidden border-b border-white/5">
              <div className="flex px-4">
                {TABS.map(({ id, label }) => {
                  const count = id==='movies' ? moviesTab.totalResults : id==='tv' ? tvTab.totalResults : peopleTab.totalResults;
                  const isActive = activeTab === id;
                  return (
                    <button key={id} onClick={() => switchTab(id)}
                      className={`relative flex items-center gap-1.5 px-4 py-3 text-sm font-bold transition-colors ${isActive ? 'text-primary' : 'text-slate-600 hover:text-slate-400'}`}>
                      {label}
                      {count > 0 && (
                        <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-full ${isActive ? 'bg-primary/20 text-primary' : 'bg-white/5 text-slate-600'}`}>
                          {count > 999 ? `${(count/1000).toFixed(1)}k` : count}
                        </span>
                      )}
                      {isActive && <motion.div layoutId="tab-line" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Content */}
      <div className="flex-1 px-4 pb-28">
        {isIdle && <HistoryPanel onSelect={historySelect} />}

        <AnimatePresence mode="wait">
          {/* Movies */}
          {!isIdle && activeTab === 'movies' && (
            <motion.div key="movies" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="pt-5 space-y-3">
              {moviesTab.totalResults > 0 && (
                <p className="text-xs text-slate-600 pb-1">
                  <span className="text-primary font-bold">{moviesTab.totalResults.toLocaleString()}</span> movies for "{query}"
                </p>
              )}
              {moviesTab.status==='loading' && moviesTab.results.length===0
                ? Array.from({length:5}).map((_,i)=><SkRow key={i}/>)
                : moviesTab.results.map((item,i)=><MovieItem key={`${item.id}-${i}`} item={item} index={i}/>)
              }
              {moviesTab.status==='succeeded' && moviesTab.results.length===0 && <Empty icon="movie_off" msg={`No movies found for "${query}"`} />}
              {moviesTab.status==='failed' && <Empty icon="error" msg={moviesTab.error || 'Search failed'} />}
            </motion.div>
          )}

          {/* TV */}
          {!isIdle && activeTab === 'tv' && (
            <motion.div key="tv" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="pt-5">
              {tvTab.totalResults > 0 && (
                <p className="text-xs text-slate-600 pb-4">
                  <span className="text-primary font-bold">{tvTab.totalResults.toLocaleString()}</span> TV shows for "{query}"
                </p>
              )}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {tvTab.status==='loading' && tvTab.results.length===0
                  ? Array.from({length:6}).map((_,i)=><SkCard key={i}/>)
                  : tvTab.results.map((item,i)=><TVCard key={`${item.id}-${i}`} item={item} index={i}/>)
                }
              </div>
              {tvTab.status==='succeeded' && tvTab.results.length===0 && <Empty icon="tv_off" msg={`No TV shows found for "${query}"`} />}
            </motion.div>
          )}

          {/* People */}
          {!isIdle && activeTab === 'people' && (
            <motion.div key="people" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="pt-5">
              {peopleTab.totalResults > 0 && (
                <p className="text-xs text-slate-600 pb-4">
                  <span className="text-primary font-bold">{peopleTab.totalResults.toLocaleString()}</span> actors for "{query}"
                </p>
              )}
              <div className="flex flex-wrap gap-5">
                {peopleTab.status==='loading' && peopleTab.results.length===0
                  ? Array.from({length:8}).map((_,i)=><SkCircle key={i}/>)
                  : peopleTab.results.map((p,i)=><ActorCard key={`${p.id}-${i}`} person={p} index={i}/>)
                }
              </div>
              {peopleTab.status==='succeeded' && peopleTab.results.length===0 && <Empty icon="person_off" msg={`No actors found for "${query}"`} />}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Sentinel */}
        {!isIdle && (
          <div ref={sentinelRef} className="h-12 mt-4 flex items-center justify-center">
            {activeTabState.status==='loading' && activeTabState.results.length>0 && (
              <div className="flex items-center gap-2 text-slate-600 text-sm">
                <div className="size-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                Loading more…
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
export default SearchPage;
