const jwt  = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');

// ── Token generation ──────────────────────────────────────────────────────────
const generateAccessToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const generateRefreshToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
  });

const generateTokenPair = (userId) => ({
  accessToken:  generateAccessToken(userId),
  refreshToken: generateRefreshToken(userId),
});

// ── Token verification ────────────────────────────────────────────────────────
const verifyAccessToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    if (err.name === 'TokenExpiredError') throw new ApiError(401, 'Access token has expired');
    if (err.name === 'JsonWebTokenError')  throw new ApiError(401, 'Invalid access token');
    throw new ApiError(401, 'Token verification failed');
  }
};

const verifyRefreshToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_REFRESH_SECRET);
  } catch {
    throw new ApiError(401, 'Invalid or expired refresh token');
  }
};

// ── Auth flows ────────────────────────────────────────────────────────────────
const registerUser = async ({ name, email, password }) => {
  const existing = await User.findOne({ email });
  if (existing) throw new ApiError(409, 'An account with this email already exists');

  const user   = await User.create({ name, email, password });
  const tokens = generateTokenPair(user._id);
  user.refreshToken = tokens.refreshToken;
  await user.save({ validateBeforeSave: false });

  return { user, ...tokens };
};

const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select('+password +refreshToken');
  if (!user)          throw new ApiError(401, 'Invalid email or password');
  if (!user.isActive) throw new ApiError(403, 'Your account has been deactivated');

  const isMatch = await user.comparePassword(password);
  if (!isMatch) throw new ApiError(401, 'Invalid email or password');

  const tokens = generateTokenPair(user._id);
  user.refreshToken = tokens.refreshToken;
  await user.save({ validateBeforeSave: false });

  return { user, ...tokens };
};

const refreshAccessToken = async (incomingRefreshToken) => {
  const payload = verifyRefreshToken(incomingRefreshToken);
  const user    = await User.findById(payload.id).select('+refreshToken');
  if (!user || user.refreshToken !== incomingRefreshToken) {
    throw new ApiError(401, 'Refresh token is invalid or has been revoked');
  }

  const tokens = generateTokenPair(user._id);
  user.refreshToken = tokens.refreshToken;
  await user.save({ validateBeforeSave: false });

  return tokens;
};

const logoutUser = async (userId) => {
  await User.findByIdAndUpdate(userId, { refreshToken: null });
};

// Used by OAuth callback to issue tokens without a full login flow
const generateTokenPairFromUser = (userId) => generateTokenPair(userId);

module.exports = {
  registerUser,
  loginUser,
  refreshAccessToken,
  logoutUser,
  generateTokenPairFromUser,
  verifyAccessToken,
  generateTokenPair,
};
