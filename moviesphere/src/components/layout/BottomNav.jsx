/**
 * BottomNav.jsx — UPDATED
 * Adds Dashboard and Favorites tabs when user is authenticated.
 * Reads favorites count from server-persisted watchlistSlice.
 */

import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectIsAuthenticated } from '../../features/auth/authSlice';
import { selectFavItems } from '../../features/watchlist/watchlistSlice';

const BottomNav = () => {
  const location        = useLocation();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const favItems        = useSelector(selectFavItems);

  // Don't show on auth pages
  const hidden = ['/login', '/signup'].includes(location.pathname);
  if (hidden) return null;

  const baseItems = [
    { to: '/',       icon: 'home',   label: 'Home'   },
    { to: '/search', icon: 'search', label: 'Search' },
  ];

  const authItems = [
    { to: '/favorites', icon: 'favorite',  label: 'Favorites', badge: favItems.length },
    { to: '/dashboard', icon: 'dashboard', label: 'Account'    },
  ];

  const guestItems = [
    { to: '/login',  icon: 'login',       label: 'Sign in'  },
    { to: '/signup', icon: 'person_add',  label: 'Join'     },
  ];

  const items = [...baseItems, ...(isAuthenticated ? authItems : guestItems)];

  const isActive = (to) =>
    to === '/' ? location.pathname === '/' : location.pathname.startsWith(to.split('?')[0]);

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden glass border-t border-primary/10 px-2 pb-safe pb-5 pt-2">
      <div className="flex items-center justify-around max-w-lg mx-auto">
        {items.map(({ to, icon, label, badge }) => {
          const active = isActive(to);
          return (
            <Link
              key={to}
              to={to}
              className={`relative flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-colors min-w-[56px] ${
                active ? 'text-primary' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <div className="relative">
                <span className={`material-symbols-outlined text-xl ${active ? 'fill-icon' : ''}`}>{icon}</span>
                {badge > 0 && (
                  <span className="absolute -top-1 -right-1.5 size-4 bg-primary rounded-full text-[9px] font-black text-white flex items-center justify-center">
                    {badge > 9 ? '9+' : badge}
                  </span>
                )}
              </div>
              <span className={`text-[10px] font-bold ${active ? '' : 'opacity-70'}`}>{label}</span>
              {active && <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-4 h-0.5 bg-primary rounded-full" />}
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
