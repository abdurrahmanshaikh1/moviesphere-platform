const express = require('express');
const router = express.Router();

const authRoutes   = require('./authRoutes');
const movieRoutes  = require('./movieRoutes');
const tvRoutes     = require('./tvRoutes');
const searchRoutes = require('./searchRoutes');
const userRoutes   = require('./userRoutes');
const peopleRoutes = require('./peopleRoutes');

// ── Health check ──────────────────────────────────────────────────────────────
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'MovieSphere API is running',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
  });
});

// ── API routes ────────────────────────────────────────────────────────────────
router.use('/auth',    authRoutes);
router.use('/movies',  movieRoutes);
router.use('/tv',      tvRoutes);
router.use('/search',  searchRoutes);
router.use('/user',    userRoutes);
router.use('/people',  peopleRoutes);

module.exports = router;
