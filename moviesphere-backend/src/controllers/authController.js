const authService  = require('../services/authService');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/ApiResponse');
const ApiError     = require('../utils/ApiError');

const cookieOptions = (maxAge) => ({
  httpOnly: true,
  secure:   process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
  maxAge,
});

// POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.registerUser(req.body);
  res
    .cookie('accessToken',  accessToken,  cookieOptions(7  * 24 * 60 * 60 * 1000))
    .cookie('refreshToken', refreshToken, cookieOptions(30 * 24 * 60 * 60 * 1000));
  sendSuccess(res, 201, 'Account created successfully', { user, accessToken });
});

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.loginUser(req.body);
  res
    .cookie('accessToken',  accessToken,  cookieOptions(7  * 24 * 60 * 60 * 1000))
    .cookie('refreshToken', refreshToken, cookieOptions(30 * 24 * 60 * 60 * 1000));
  sendSuccess(res, 200, 'Logged in successfully', { user, accessToken });
});

// POST /api/auth/refresh
const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken || req.body?.refreshToken;
  if (!token) throw new ApiError(400, 'Refresh token is required');

  const tokens = await authService.refreshAccessToken(token);
  res
    .cookie('accessToken',  tokens.accessToken,  cookieOptions(7  * 24 * 60 * 60 * 1000))
    .cookie('refreshToken', tokens.refreshToken, cookieOptions(30 * 24 * 60 * 60 * 1000));
  sendSuccess(res, 200, 'Token refreshed', { accessToken: tokens.accessToken });
});

// POST /api/auth/logout
const logout = asyncHandler(async (req, res) => {
  await authService.logoutUser(req.user._id);
  res.clearCookie('accessToken').clearCookie('refreshToken');
  sendSuccess(res, 200, 'Logged out successfully');
});

// GET /api/auth/me
const getMe = asyncHandler(async (req, res) => {
  sendSuccess(res, 200, 'User profile fetched', req.user);
});

// GET /api/auth/google/callback  &  /api/auth/facebook/callback
// Passport has already verified the user — req.user is the Mongoose doc.
const oauthCallback = asyncHandler(async (req, res) => {
  const user = req.user;
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:3000';

  if (!user) {
    return res.redirect(`${clientUrl}/login?error=oauth_failed`);
  }

  const { accessToken, refreshToken } = authService.generateTokenPair(user._id);
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  res
    .cookie('accessToken',  accessToken,  cookieOptions(7  * 24 * 60 * 60 * 1000))
    .cookie('refreshToken', refreshToken, cookieOptions(30 * 24 * 60 * 60 * 1000));

  // Redirect to frontend callback page which stores the token
  res.redirect(`${clientUrl}/auth/callback?token=${encodeURIComponent(accessToken)}`);
});

module.exports = { register, login, refresh, logout, getMe, oauthCallback };
