const User = require('../models/User');
const Book = require('../models/Book');
const Request = require('../models/Request');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
exports.stats = asyncHandler(async (_req, res) => {
  const [users, byStatus, byBranch, monthlyListings, requests] = await Promise.all([
    User.countDocuments(),
    Book.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Book.aggregate([{ $group: { _id: '$branch', count: { $sum: 1 }, sold: { $sum: { $cond: [{ $eq: ['$status', 'sold'] }, 1, 0] } }, avgPrice: { $avg: '$price' } } }, { $sort: { count: -1 } }]),
    Book.aggregate([{ $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, count: { $sum: 1 } } }, { $sort: { '_id.year': -1, '_id.month': -1 } }, { $limit: 6 }]),
    Request.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
  ]);
  res.json({ success: true, data: { users, byStatus, byBranch, monthlyListings, requests } });
});
exports.users = asyncHandler(async (req, res) => {
  const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
  const limit = 25;
  const [data, total] = await Promise.all([User.find().sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(), User.countDocuments()]);
  data.forEach((user) => { delete user.password; delete user.refreshTokens; delete user.__v; });
  res.json({ success: true, data, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});
exports.setBlocked = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('+refreshTokens');
  if (!user) throw new AppError('Student not found.', 404);
  if (user.role === 'admin') throw new AppError('Admin accounts cannot be suspended.', 400);
  user.isBlocked = Boolean(req.body.isBlocked);
  if (user.isBlocked) user.refreshTokens = [];
  await user.save({ validateBeforeSave: false });
  res.json({ success: true, data: user });
});
