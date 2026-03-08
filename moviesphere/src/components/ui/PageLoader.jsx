/**
 * PageLoader.jsx — Cinematic film-reel loader with Framer Motion
 */
import React from 'react';
import { motion } from 'framer-motion';

const Hole = ({ delay }) => (
  <motion.div
    animate={{ opacity: [0.25, 1, 0.25], scale: [0.85, 1, 0.85] }}
    transition={{ duration: 1.4, delay, repeat: Infinity, ease: 'easeInOut' }}
    className="size-3 rounded-full border-2 border-primary/50 bg-primary/10"
  />
);

const Dot = ({ delay }) => (
  <motion.div
    animate={{ y: [0, -9, 0], opacity: [0.4, 1, 0.4] }}
    transition={{ duration: 0.72, delay, repeat: Infinity, ease: 'easeInOut' }}
    className="size-2 rounded-full bg-primary"
  />
);

const PageLoader = ({ message = 'Loading…' }) => (
  <div className="min-h-screen bg-[#120808] flex flex-col items-center justify-center gap-8">

    {/* Film strip */}
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="relative"
    >
      <div className="flex items-center gap-2 px-4 py-5 bg-[#1a0a0a] border border-[#3d1f1f] rounded-2xl shadow-2xl">
        {/* Left sprocket holes */}
        <div className="flex flex-col gap-2.5">
          {[0, 0.18, 0.36].map((d, i) => <Hole key={i} delay={d} />)}
        </div>

        {/* Center spinner + logo */}
        <div className="mx-5 relative">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'linear' }}
            className="size-16 rounded-full border-4 border-primary/15 border-t-primary"
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.span
              animate={{ scale: [0.88, 1.08, 0.88] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
              className="material-symbols-outlined text-primary fill-icon text-2xl leading-none"
            >
              movie
            </motion.span>
          </div>
        </div>

        {/* Right sprocket holes */}
        <div className="flex flex-col gap-2.5">
          {[0.54, 0.72, 0.9].map((d, i) => <Hole key={i} delay={d} />)}
        </div>
      </div>

      {/* Glow pulse */}
      <motion.div
        animate={{ scale: [1, 1.25, 1], opacity: [0.35, 0, 0.35] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut' }}
        className="absolute inset-0 rounded-2xl border-2 border-primary/30 pointer-events-none"
      />
    </motion.div>

    {/* Brand */}
    <motion.p
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.25 }}
      className="text-lg font-extrabold tracking-tight"
    >
      Movie<span className="text-primary">Sphere</span>
    </motion.p>

    {/* Dots */}
    <div className="flex gap-2">
      {[0, 0.16, 0.32].map((d, i) => <Dot key={i} delay={d} />)}
    </div>

    {/* Message */}
    <motion.p
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.4 }}
      className="text-slate-500 text-sm"
    >
      {message}
    </motion.p>
  </div>
);

export default PageLoader;
