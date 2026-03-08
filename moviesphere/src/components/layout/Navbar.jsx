/**
 * Navbar.jsx — Premium cinematic navbar with Framer Motion
 * Desktop: sticky glass bar, animated underlines, expanding search, user dropdown
 * Mobile:  always-visible "MovieSphere" brand + hamburger → slide-in drawer
 * Search:  inline history dropdown before typing, debounced → /search?q=
 */
import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { selectIsAuthenticated, selectUser, logout } from '../../features/auth/authSlice';
import { selectFavItems } from '../../features/watchlist/watchlistSlice';
import { useDebounce } from '../../hooks/useDebounce';
import { getSearchHistory, removeFromHistory, clearSearchHistory } from '../../hooks/useSearch';

const getInitials = (n) => n?.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase() || '??';

// ── variants ──────────────────────────────────────────────────────────────────
const drawer = {
  hidden:  { x: '100%' },
  visible: { x: 0, transition: { type: 'spring', damping: 26, stiffness: 260 } },
  exit:    { x: '100%', transition: { duration: 0.2, ease: 'easeIn' } },
};
const drop = {
  hidden:  { opacity: 0, y: -10, scale: 0.95 },
  visible: { opacity: 1, y: 0,   scale: 1, transition: { duration: 0.16 } },
  exit:    { opacity: 0, y: -8,  scale: 0.95, transition: { duration: 0.12 } },
};
const stagger = { visible: { transition: { staggerChildren: 0.055 } } };
const item    = {
  hidden:  { opacity: 0, x: 22 },
  visible: { opacity: 1, x: 0, transition: { type: 'spring', damping: 18 } },
};

// ── Active link with animated underline ───────────────────────────────────────
const NavLink = ({ to, label, badge, active }) => (
  <Link to={to} className="relative px-1 py-1 group">
    <span className={`text-sm font-semibold tracking-wide transition-colors ${active ? 'text-white' : 'text-slate-400 group-hover:text-slate-100'}`}>
      {label}
    </span>
    <motion.span
      className="absolute -bottom-0.5 left-0 h-0.5 bg-primary rounded-full"
      initial={false}
      animate={{ width: active ? '100%' : '0%' }}
      transition={{ duration: 0.22, ease: 'easeInOut' }}
    />
    {badge > 0 && (
      <motion.span
        initial={{ scale: 0 }} animate={{ scale: 1 }}
        className="absolute -top-2 -right-3 size-4 bg-primary rounded-full text-[9px] font-black text-white flex items-center justify-center shadow-lg shadow-primary/40"
      >
        {badge > 9 ? '9+' : badge}
      </motion.span>
    )}
  </Link>
);

// ── History dropdown ──────────────────────────────────────────────────────────
const HistoryDrop = ({ onSelect, onRemove, onClear }) => {
  const history = getSearchHistory();
  if (!history.length) return null;
  return (
    <motion.div
      variants={drop} initial="hidden" animate="visible" exit="exit"
      className="absolute top-full left-0 right-0 mt-2 bg-[#1a0a0a] border border-[#3d1f1f] rounded-2xl shadow-2xl shadow-black/70 overflow-hidden z-50"
    >
      <div className="flex items-center justify-between px-4 py-2 border-b border-[#3d1f1f]">
        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Recent</span>
        <button onClick={onClear} className="text-[10px] text-slate-600 hover:text-red-400 font-bold transition-colors">Clear all</button>
      </div>
      {history.map(h => (
        <div key={h} className="flex items-center gap-3 px-4 py-2.5 hover:bg-white/5 group transition-colors">
          <span className="material-symbols-outlined text-slate-700 text-sm">history</span>
          <button onClick={() => onSelect(h)} className="flex-1 text-left text-sm text-slate-400 group-hover:text-slate-200 truncate">{h}</button>
          <button onClick={() => onRemove(h)} className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-600 hover:text-red-400">
            <span className="material-symbols-outlined text-sm leading-none">close</span>
          </button>
        </div>
      ))}
    </motion.div>
  );
};

// ── Main ──────────────────────────────────────────────────────────────────────
const Navbar = () => {
  const location        = useLocation();
  const navigate        = useNavigate();
  const dispatch        = useDispatch();
  const isAuth          = useSelector(selectIsAuthenticated);
  const user            = useSelector(selectUser);
  const favItems        = useSelector(selectFavItems);

  const [scrolled,    setScrolled]    = useState(false);
  const [drawer_,     setDrawer]      = useState(false);
  const [searchOpen,  setSearchOpen]  = useState(false);
  const [searchVal,   setSearchVal]   = useState('');
  const [userMenu,    setUserMenu]    = useState(false);
  const [showHist,    setShowHist]    = useState(false);
  const [, refresh]                   = useState(0);

  const searchRef   = useRef(null);
  const userMenuRef = useRef(null);
  const histBoxRef  = useRef(null);

  const debounced = useDebounce(searchVal, 380);

  useEffect(() => {
    if (debounced.trim().length >= 2) navigate(`/search?q=${encodeURIComponent(debounced.trim())}`);
  }, [debounced, navigate]);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);

  useEffect(() => {
    setDrawer(false); setSearchOpen(false); setUserMenu(false); setShowHist(false);
  }, [location.pathname]);

  useEffect(() => {
    if (searchOpen) setTimeout(() => searchRef.current?.focus(), 60);
  }, [searchOpen]);

  useEffect(() => {
    const fn = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setUserMenu(false);
      if (histBoxRef.current  && !histBoxRef.current.contains(e.target))  setShowHist(false);
    };
    document.addEventListener('mousedown', fn);
    return () => document.removeEventListener('mousedown', fn);
  }, []);

  useEffect(() => {
    document.body.style.overflow = drawer_ ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [drawer_]);

  const active = (p) => p === '/' ? location.pathname === '/' : location.pathname.startsWith(p);

  const LINKS = [
    { to: '/',          label: 'Home'     },
    { to: '/search',    label: 'Discover' },
    { to: '/favorites', label: 'Favorites', badge: favItems.length, authOnly: true },
    { to: '/dashboard', label: 'Dashboard', authOnly: true },
  ].filter(l => !l.authOnly || isAuth);

  const handleLogout = () => { dispatch(logout()); setUserMenu(false); navigate('/'); };

  const histSelect = (q) => { setSearchVal(q); setShowHist(false); navigate(`/search?q=${encodeURIComponent(q)}`); };
  const histRemove = (q) => { removeFromHistory(q); refresh(n => n + 1); };
  const histClear  = ()  => { clearSearchHistory();  refresh(n => n + 1); setShowHist(false); };

  return (
    <>
      {/* ── BAR ─────────────────────────────────────────────────────────── */}
      <motion.nav
        initial={{ y: -70, opacity: 0 }}
        animate={{ y: 0,   opacity: 1 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'bg-[#120808]/92 backdrop-blur-2xl border-b border-white/5 shadow-2xl shadow-black/50' : 'bg-transparent'}`}
      >
        {/* red film strip accent */}
        <div className="h-[2px] bg-gradient-to-r from-transparent via-primary/70 to-transparent" />

        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center gap-4">

          {/* Logo — ALWAYS visible, including mobile */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <motion.div
              whileHover={{ rotate: [0, -10, 10, 0], transition: { duration: 0.4 } }}
              className="size-9 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/35 shrink-0"
            >
              <span className="material-symbols-outlined text-white fill-icon text-[20px] leading-none">movie</span>
            </motion.div>
            {/* Text is ALWAYS shown — even on xs screens */}
            <span className="font-extrabold text-[15px] tracking-tight leading-none whitespace-nowrap">
              Movie<span className="text-primary">Sphere</span>
            </span>
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-6 ml-6">
            {LINKS.map(l => <NavLink key={l.to} {...l} active={active(l.to)} />)}
          </div>

          <div className="flex-1" />

          {/* Desktop right */}
          <div className="hidden md:flex items-center gap-2">

            {/* Expanding search */}
            <div ref={histBoxRef} className="relative">
              <AnimatePresence mode="wait">
                {searchOpen ? (
                  <motion.div
                    key="open"
                    initial={{ width: 36, opacity: 0 }}
                    animate={{ width: 240, opacity: 1 }}
                    exit={{ width: 36, opacity: 0 }}
                    transition={{ type: 'spring', damping: 22, stiffness: 240 }}
                    className="flex items-center gap-2 h-9 px-3 rounded-xl border border-primary/30 bg-white/5"
                  >
                    <span className="material-symbols-outlined text-primary text-[18px] shrink-0">search</span>
                    <input
                      ref={searchRef}
                      value={searchVal}
                      onChange={e => setSearchVal(e.target.value)}
                      onFocus={() => setShowHist(true)}
                      placeholder="Search…"
                      className="flex-1 bg-transparent text-slate-100 placeholder-slate-500 text-sm outline-none"
                      onBlur={() => { if (!searchVal) setTimeout(() => setSearchOpen(false), 180); }}
                    />
                    {searchVal && (
                      <button onClick={() => { setSearchVal(''); searchRef.current?.focus(); }} className="text-slate-500 hover:text-slate-300">
                        <span className="material-symbols-outlined text-[16px] leading-none">close</span>
                      </button>
                    )}
                  </motion.div>
                ) : (
                  <motion.button
                    key="icon"
                    whileHover={{ scale: 1.12 }} whileTap={{ scale: 0.9 }}
                    onClick={() => { setSearchOpen(true); setShowHist(true); }}
                    className="size-9 flex items-center justify-center rounded-full hover:bg-white/10 text-slate-400 hover:text-primary transition-colors"
                  >
                    <span className="material-symbols-outlined text-[20px]">search</span>
                  </motion.button>
                )}
              </AnimatePresence>
              <AnimatePresence>
                {showHist && searchOpen && !searchVal && (
                  <HistoryDrop onSelect={histSelect} onRemove={histRemove} onClear={histClear} />
                )}
              </AnimatePresence>
            </div>

            {/* Auth */}
            {isAuth ? (
              <div className="relative" ref={userMenuRef}>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  onClick={() => setUserMenu(o => !o)}
                  className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full border border-white/10 hover:border-primary/30 bg-white/5 hover:bg-white/10 transition-all"
                >
                  <div className="size-7 rounded-full bg-gradient-to-br from-primary to-red-800 flex items-center justify-center text-[11px] font-black text-white shrink-0">
                    {getInitials(user?.name)}
                  </div>
                  <span className="text-sm font-semibold text-slate-200 max-w-[72px] truncate">{user?.name?.split(' ')[0] || 'Me'}</span>
                  <motion.span animate={{ rotate: userMenu ? 180 : 0 }} className="material-symbols-outlined text-slate-500 text-[16px] leading-none">expand_more</motion.span>
                </motion.button>

                <AnimatePresence>
                  {userMenu && (
                    <motion.div variants={drop} initial="hidden" animate="visible" exit="exit"
                      className="absolute right-0 top-full mt-3 w-52 bg-[#1a0a0a] border border-[#3d1f1f] rounded-2xl shadow-2xl overflow-hidden z-50"
                    >
                      <div className="px-4 py-3 border-b border-[#3d1f1f]">
                        <p className="text-sm font-bold text-white truncate">{user?.name}</p>
                        <p className="text-xs text-slate-600 truncate mt-0.5">{user?.email}</p>
                      </div>
                      <div className="p-1.5 space-y-0.5">
                        {[{to:'/dashboard',icon:'dashboard',label:'Dashboard'},{to:'/favorites',icon:'favorite',label:'Favorites',badge:favItems.length}].map(({to,icon,label,badge})=>(
                          <Link key={to} to={to} onClick={()=>setUserMenu(false)}
                            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-300 hover:bg-white/8 hover:text-white transition-colors">
                            <span className="material-symbols-outlined text-slate-500 text-[16px]">{icon}</span>
                            {label}
                            {badge > 0 && <span className="ml-auto text-[10px] font-black px-1.5 bg-primary/20 text-primary rounded-full">{badge}</span>}
                          </Link>
                        ))}
                        <div className="h-px bg-[#3d1f1f] mx-2 my-1" />
                        <button onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-red-400 hover:bg-red-500/10 transition-colors">
                          <span className="material-symbols-outlined text-[16px]">logout</span>Sign out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="px-4 py-1.5 text-sm font-semibold text-slate-400 hover:text-white transition-colors">Sign in</Link>
                <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
                  <Link to="/signup" className="px-4 py-1.5 bg-primary hover:bg-red-700 text-white text-sm font-bold rounded-xl transition-colors shadow-lg shadow-primary/20">Get started</Link>
                </motion.div>
              </div>
            )}
          </div>

          {/* Mobile hamburger */}
          <motion.button
            whileTap={{ scale: 0.88 }}
            onClick={() => setDrawer(o => !o)}
            className="md:hidden size-9 flex items-center justify-center rounded-full hover:bg-white/10 text-slate-300 transition-colors shrink-0"
          >
            <motion.span animate={{ rotate: drawer_ ? 90 : 0 }} className="material-symbols-outlined text-[22px] leading-none">
              {drawer_ ? 'close' : 'menu'}
            </motion.span>
          </motion.button>
        </div>
      </motion.nav>

      {/* ── MOBILE DRAWER ───────────────────────────────────────────────── */}
      <AnimatePresence>
        {drawer_ && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setDrawer(false)}
              className="fixed inset-0 z-40 bg-black/75 backdrop-blur-sm md:hidden"
            />
            <motion.div
              variants={drawer} initial="hidden" animate="visible" exit="exit"
              className="fixed top-0 right-0 z-50 h-full w-[300px] bg-[#1a0a0a] border-l border-[#3d1f1f] flex flex-col shadow-2xl md:hidden"
            >
              {/* Drawer header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-[#3d1f1f]">
                <Link to="/" onClick={() => setDrawer(false)} className="flex items-center gap-2">
                  <div className="size-8 bg-primary rounded-lg flex items-center justify-center">
                    <span className="material-symbols-outlined text-white fill-icon text-[16px] leading-none">movie</span>
                  </div>
                  <span className="font-extrabold text-white text-sm">Movie<span className="text-primary">Sphere</span></span>
                </Link>
                <button onClick={() => setDrawer(false)} className="size-8 flex items-center justify-center rounded-full hover:bg-white/10 text-slate-400">
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>

              {/* User info */}
              {isAuth && (
                <div className="px-5 py-4 border-b border-[#3d1f1f] flex items-center gap-3">
                  <div className="size-10 rounded-full bg-gradient-to-br from-primary to-red-800 flex items-center justify-center font-black text-white text-sm shrink-0">
                    {getInitials(user?.name)}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-white text-sm truncate">{user?.name}</p>
                    <p className="text-xs text-slate-600 truncate">{user?.email}</p>
                  </div>
                </div>
              )}

              {/* Nav links with stagger */}
              <motion.div
                variants={stagger} initial="hidden" animate="visible"
                className="flex-1 px-3 py-4 space-y-1 overflow-y-auto"
              >
                {LINKS.map(({ to, label, badge }) => {
                  const icons = { '/': 'home', '/search': 'search', '/favorites': 'favorite', '/dashboard': 'dashboard' };
                  const isActive = active(to);
                  return (
                    <motion.div key={to} variants={item}>
                      <Link to={to} onClick={() => setDrawer(false)}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${isActive ? 'bg-primary/10 text-primary' : 'text-slate-300 hover:bg-white/5 hover:text-white'}`}>
                        <span className={`material-symbols-outlined text-[20px] ${isActive ? 'fill-icon' : ''}`}>{icons[to]}</span>
                        {label}
                        {badge > 0 && <span className="ml-auto px-2 py-0.5 bg-primary rounded-full text-[10px] font-black text-white">{badge}</span>}
                      </Link>
                    </motion.div>
                  );
                })}
              </motion.div>

              {/* Footer */}
              <div className="px-3 py-4 border-t border-[#3d1f1f] space-y-2">
                {isAuth ? (
                  <button onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-red-400 hover:bg-red-500/10 font-semibold transition-colors">
                    <span className="material-symbols-outlined">logout</span>Sign out
                  </button>
                ) : (
                  <>
                    <Link to="/login" onClick={() => setDrawer(false)}
                      className="flex justify-center items-center gap-2 px-4 py-3 rounded-xl border border-[#3d1f1f] text-slate-300 text-sm font-semibold hover:bg-white/5 transition-colors">
                      <span className="material-symbols-outlined text-[18px]">login</span>Sign in
                    </Link>
                    <Link to="/signup" onClick={() => setDrawer(false)}
                      className="flex justify-center items-center gap-2 px-4 py-3 rounded-xl bg-primary hover:bg-red-700 text-white text-sm font-bold transition-colors">
                      <span className="material-symbols-outlined text-[18px]">person_add</span>Create account
                    </Link>
                  </>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
export default Navbar;
