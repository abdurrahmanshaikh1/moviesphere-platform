/**
 * AuthCallbackPage.jsx
 * Handles redirect from backend OAuth (Google/Facebook).
 * URL: /auth/callback?token=<JWT>  or  ?error=<reason>
 */
import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { loadCurrentUser } from '../features/auth/authSlice';

const AuthCallbackPage = () => {
  const [params]        = useSearchParams();
  const dispatch        = useDispatch();
  const navigate        = useNavigate();
  const [error, setError] = useState(null);

  useEffect(() => {
    const token = params.get('token');
    const err   = params.get('error');

    if (err) {
      const msgs = {
        google_failed:   'Google sign-in was cancelled or failed.',
        facebook_failed: 'Facebook sign-in was cancelled or failed.',
        oauth_failed:    'Social sign-in failed. Please try again.',
      };
      setError(msgs[err] || 'Authentication failed.');
      return;
    }

    if (!token) { setError('No token received. Please try again.'); return; }

    localStorage.setItem('accessToken', token);
    dispatch(loadCurrentUser()).then((r) => {
      if (loadCurrentUser.fulfilled.match(r)) navigate('/', { replace: true });
      else { localStorage.removeItem('accessToken'); setError('Failed to load account. Please sign in again.'); }
    });
  }, []); // eslint-disable-line

  if (error) return (
    <div className="min-h-screen bg-[#120808] flex items-center justify-center p-6">
      <motion.div initial={{opacity:0,scale:0.94}} animate={{opacity:1,scale:1}} className="max-w-xs w-full text-center space-y-6">
        <div className="size-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto">
          <span className="material-symbols-outlined text-red-400 text-3xl">error</span>
        </div>
        <div>
          <h2 className="text-xl font-bold text-white mb-2">Sign-in failed</h2>
          <p className="text-slate-500 text-sm">{error}</p>
        </div>
        <Link to="/login" className="flex items-center justify-center gap-2 w-full py-3 bg-primary hover:bg-red-700 text-white font-bold rounded-xl transition-colors">
          <span className="material-symbols-outlined">arrow_back</span>Back to Sign In
        </Link>
      </motion.div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#120808] flex items-center justify-center">
      <div className="flex flex-col items-center gap-6">
        <motion.div animate={{rotate:360}} transition={{duration:1.2,repeat:Infinity,ease:'linear'}}
          className="size-14 border-4 border-primary/20 border-t-primary rounded-full" />
        <div className="text-center">
          <p className="text-white font-bold">Signing you in…</p>
          <p className="text-slate-500 text-sm mt-1">Completing authentication</p>
        </div>
      </div>
    </div>
  );
};
export default AuthCallbackPage;
