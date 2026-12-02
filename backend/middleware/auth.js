const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
exports.protect = asyncHandler(async (req, _res, next) => {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!token) throw new AppError('Please log in to continue.', 401);
  const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
  const user = await User.findById(decoded.id);
  if (!user) throw new AppError('Your account could not be found.', 401);
  if (user.isBlocked) throw new AppError('This account has been suspended.', 403);
  req.user = user;
  next();
});
exports.authorize = (...roles) => (req, _res, next) => roles.includes(req.user.role) ? next() : next(new AppError('You do not have permission to do that.', 403));
