/**
 * Passport OAuth strategies.
 *
 * Google setup:  https://console.developers.google.com
 *   Authorized redirect URIs (add BOTH):
 *     http://localhost:5000/api/auth/google/callback       ← dev
 *     https://moviesphere-platform.onrender.com/api/auth/google/callback  ← prod
 *
 * Facebook setup: https://developers.facebook.com/apps
 *   Valid OAuth Redirect URIs (add BOTH):
 *     http://localhost:5000/api/auth/facebook/callback
 *     https://moviesphere-platform.onrender.com/api/auth/facebook/callback
 */
const passport        = require('passport');
const GoogleStrategy  = require('passport-google-oauth20').Strategy;
const FacebookStrategy = require('passport-facebook').Strategy;
const User   = require('../models/User');
const logger = require('../utils/logger');

// API_BASE_URL must be set to the deployed backend root in production
// e.g. https://moviesphere-platform.onrender.com/api
const API_BASE = process.env.API_BASE_URL || 'http://localhost:5000/api';

// Find existing user by provider id, or link via email, or create fresh
const findOrCreate = async ({ provider, providerId, email, name, avatar }) => {
  const field = `${provider}Id`;

  // 1. Exact match on provider id
  let user = await User.findOne({ [field]: providerId });
  if (user) return user;

  // 2. Link to existing account by email
  if (email) {
    user = await User.findOne({ email: email.toLowerCase() });
    if (user) {
      user[field] = providerId;
      if (!user.avatar && avatar) user.avatar = avatar;
      await user.save({ validateBeforeSave: false });
      return user;
    }
  }

  // 3. Create brand-new user
  const randomPass = `OAUTH_${provider}_${Date.now()}_${Math.random().toString(36).slice(2)}`;
  user = await User.create({
    name,
    email: email ? email.toLowerCase() : `${provider}_${providerId}@noemail.internal`,
    password: randomPass,
    avatar:   avatar || null,
    [field]:  providerId,
  });
  logger.info(`OAuth: new user created via ${provider} — ${user.email}`);
  return user;
};

// ── Google ────────────────────────────────────────────────────────────────────
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(new GoogleStrategy(
    {
      clientID:     process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL:  `${API_BASE}/auth/google/callback`,
      scope:        ['profile', 'email'],
    },
    async (_at, _rt, profile, done) => {
      try {
        const user = await findOrCreate({
          provider:   'google',
          providerId: profile.id,
          email:      profile.emails?.[0]?.value,
          name:       profile.displayName,
          avatar:     profile.photos?.[0]?.value,
        });
        done(null, user);
      } catch (err) {
        logger.error('Google OAuth error:', err.message);
        done(err, null);
      }
    }
  ));
}

// ── Facebook ──────────────────────────────────────────────────────────────────
if (process.env.FACEBOOK_APP_ID && process.env.FACEBOOK_APP_SECRET) {
  passport.use(new FacebookStrategy(
    {
      clientID:      process.env.FACEBOOK_APP_ID,
      clientSecret:  process.env.FACEBOOK_APP_SECRET,
      callbackURL:   `${API_BASE}/auth/facebook/callback`,
      profileFields: ['id', 'displayName', 'email', 'photos'],
    },
    async (_at, _rt, profile, done) => {
      try {
        const user = await findOrCreate({
          provider:   'facebook',
          providerId: profile.id,
          email:      profile.emails?.[0]?.value,
          name:       profile.displayName,
          avatar:     profile.photos?.[0]?.value,
        });
        done(null, user);
      } catch (err) {
        logger.error('Facebook OAuth error:', err.message);
        done(err, null);
      }
    }
  ));
}

// Minimal serialize/deserialize — we use JWTs not sessions
passport.serializeUser((user, done) => done(null, user._id.toString()));
passport.deserializeUser(async (id, done) => {
  try   { done(null, await User.findById(id)); }
  catch (err) { done(err, null); }
});

module.exports = passport;
