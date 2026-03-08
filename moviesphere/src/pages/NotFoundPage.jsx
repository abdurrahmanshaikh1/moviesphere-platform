import React from 'react';
import { Link } from 'react-router-dom';
import PageLayout from '../components/layout/PageLayout';

const NotFoundPage = () => (
  <PageLayout>
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4">
      <span className="material-symbols-outlined text-primary text-8xl mb-6 opacity-60">movie_off</span>
      <h1 className="text-6xl font-black text-slate-100 mb-2">404</h1>
      <h2 className="text-2xl font-bold text-slate-300 mb-4">Page Not Found</h2>
      <p className="text-slate-500 mb-8 max-w-sm">
        The page you're looking for doesn't exist. It may have been moved or deleted.
      </p>
      <Link
        to="/"
        className="flex items-center gap-2 px-8 py-4 bg-primary hover:bg-red-700 text-white font-bold rounded-xl transition-all transform hover:scale-105"
      >
        <span className="material-symbols-outlined">home</span>
        Back to Home
      </Link>
    </div>
  </PageLayout>
);

export default NotFoundPage;
