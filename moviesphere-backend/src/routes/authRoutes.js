const express = require('express');
const router  = express.Router();
const authController = require('../controllers/authController');
const { protect }    = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiter');
const { validate, registerSchema, loginSchema } = require('../utils/validators');

// ── Email / password ──────────────────────────────────────────────────────────
router.post('/register', authLimiter, validate(registerSchema), authController.register);
router.post('/login',    authLimiter, validate(loginSchema),    authController.login);
router.post('/refresh',  authController.refresh);
router.post('/logout',   protect, authController.logout);
router.get('/me',        protect, authController.getMe);

// ── Google OAuth ──────────────────────────────────────────────────────────────
// Requires GOOGLE_CLIENT_ID + GOOGLE_CLIENT_SECRET in .env
// After npm install, run: npm install passport passport-google-oauth20 passport-facebook
router.get('/google', (req, res, next) => {
  if (!process.env.GOOGLE_CLIENT_ID) {
    return res.status(501).json({ success: false, message: 'Google OAuth not configured. Set GOOGLE_CLIENT_ID in .env' });
  }
  const passport = require('../config/passport');
  passport.authenticate('google', { session: false, scope: ['profile', 'email'] })(req, res, next);
});

router.get('/google/callback', (req, res, next) => {
  const passport    = require('../config/passport');
  const clientUrl   = process.env.CLIENT_URL || 'http://localhost:3000';
  passport.authenticate('google', {
    session: false,
    failureRedirect: `${clientUrl}/login?error=google_failed`,
  })(req, res, next);
}, authController.oauthCallback);

// ── Facebook OAuth ────────────────────────────────────────────────────────────
router.get('/facebook', (req, res, next) => {
  if (!process.env.FACEBOOK_APP_ID) {
    return res.status(501).json({ success: false, message: 'Facebook OAuth not configured. Set FACEBOOK_APP_ID in .env' });
  }
  const passport = require('../config/passport');
  passport.authenticate('facebook', { session: false, scope: ['email'] })(req, res, next);
});

router.get('/facebook/callback', (req, res, next) => {
  const passport  = require('../config/passport');
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:3000';
  passport.authenticate('facebook', {
    session: false,
    failureRedirect: `${clientUrl}/login?error=facebook_failed`,
  })(req, res, next);
}, authController.oauthCallback);

module.exports = router;
