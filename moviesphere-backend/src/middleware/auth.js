const User = require('../models/User');
const { verifyAccessToken } = require('../services/authService');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Protect middleware — attaches req.user to authenticated requests.
 * Expects: Authorization: Bearer <token>
 */
const protect = asyncHandler(async (req, res, next) => {
  let token;

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (req.cookies?.accessToken) {
    token = req.cookies.accessToken;
  }

  if (!token) throw new ApiError(401, 'You are not logged in. Please authenticate to access this resource.');

  const decoded = verifyAccessToken(token);

  const user = await User.findById(decoded.id);
  if (!user) throw new ApiError(401, 'The account belonging to this token no longer exists');
  if (!user.isActive) throw new ApiError(403, 'Your account has been deactivated');

  req.user = user;
  next();
});

/**
 * Restrict middleware — must be used after protect().
 * Usage: router.delete('/…', protect, restrict('admin'), handler)
 */
const restrict = (...roles) =>
  (req, _res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(new ApiError(403, 'You do not have permission to perform this action'));
    }
    next();
  };

module.exports = { protect, restrict };
