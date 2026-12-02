const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { signAccess, signRefresh, hashToken, cookieOptions } = require('../utils/tokens');

const allowed = (source, keys) => Object.fromEntries(keys.filter((key) => source[key] !== undefined).map((key) => [key, source[key]]));
async function createSession(user, res, status = 200) {
  const refresh = signRefresh(user);
  const expiry = new Date(Date.now() + 7 * 86400000);
  user.refreshTokens = (user.refreshTokens || []).filter((item) => item.expiresAt > new Date()).slice(-4);
  user.refreshTokens.push({ hash: hashToken(refresh), expiresAt: expiry });
  await user.save({ validateBeforeSave: false });
  res.cookie('refreshToken', refresh, cookieOptions());
  res.status(status).json({ success: true, accessToken: signAccess(user), user });
}

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, branch, semester } = req.body;
  if (!password || !/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(password)) throw new AppError('Use at least 8 characters with at least one letter and one number.', 400);
  const user = await User.create({ name, email, password, branch, semester, role: 'student' });
  await createSession(user, res, 201);
});

exports.login = asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').toLowerCase().trim();
  const user = await User.findOne({ email }).select('+password +refreshTokens');
  if (!user || !req.body.password || !(await user.comparePassword(req.body.password))) throw new AppError('Email or password is incorrect.', 401);
  if (user.isBlocked) throw new AppError('This account has been suspended.', 403);
  await createSession(user, res);
});

exports.refresh = asyncHandler(async (req, res) => {
  const token = req.cookies.refreshToken;
  if (!token) throw new AppError('Your session has expired. Please log in again.', 401);
  let payload;
  try { payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET); }
  catch { res.clearCookie('refreshToken', cookieOptions()); throw new AppError('Your session has expired. Please log in again.', 401); }
  const user = await User.findById(payload.id).select('+refreshTokens');
  if (!user || user.isBlocked) { res.clearCookie('refreshToken', cookieOptions()); throw new AppError('Please log in again.', 401); }
  const hash = hashToken(token);
  const match = user.refreshTokens.findIndex((item) => item.hash === hash);
  if (match < 0) {
    user.refreshTokens = [];
    await user.save({ validateBeforeSave: false });
    res.clearCookie('refreshToken', cookieOptions());
    throw new AppError('Session expired. Please log in again.', 401);
  }
  user.refreshTokens.splice(match, 1);
  await createSession(user, res);
});

exports.logout = asyncHandler(async (req, res) => {
  const token = req.cookies.refreshToken;
  if (token) await User.updateOne({ 'refreshTokens.hash': hashToken(token) }, { $pull: { refreshTokens: { hash: hashToken(token) } } });
  res.clearCookie('refreshToken', cookieOptions());
  res.json({ success: true, message: 'You have been logged out.' });
});
exports.me = (req, res) => res.json({ success: true, user: req.user });
exports.updateMe = asyncHandler(async (req, res) => {
  Object.assign(req.user, allowed(req.body, ['name', 'branch', 'semester']));
  await req.user.save();
  res.json({ success: true, user: req.user });
});
