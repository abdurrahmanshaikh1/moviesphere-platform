/**
 * ErrorState.jsx
 * Reusable error display with optional retry button.
 * Used wherever an API call can fail — movie lists, search, detail.
 */

import React from 'react';

const ErrorState = ({
  message = 'Something went wrong. Please try again.',
  onRetry,
  className = '',
}) => (
  <div className={`flex flex-col items-center justify-center py-16 text-center px-4 ${className}`}>
    <div className="size-16 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center mb-4">
      <span className="material-symbols-outlined text-primary text-3xl">wifi_off</span>
    </div>
    <h3 className="text-lg font-bold text-slate-200 mb-2">Failed to load</h3>
    <p className="text-slate-400 text-sm max-w-xs leading-relaxed mb-6">{message}</p>
    {onRetry && (
      <button
        onClick={onRetry}
        className="flex items-center gap-2 px-5 py-2.5 bg-primary/10 border border-primary/30 rounded-xl text-primary text-sm font-semibold hover:bg-primary/20 transition-colors"
      >
        <span className="material-symbols-outlined text-sm">refresh</span>
        Try again
      </button>
    )}
  </div>
);

export default ErrorState;
