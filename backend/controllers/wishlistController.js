const Wishlist = require('../models/Wishlist');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
exports.list = asyncHandler(async (req, res) => res.json({ success: true, data: await Wishlist.find({ user: req.user._id }).sort({ createdAt: -1 }).lean() }));
exports.create = asyncHandler(async (req, res) => {
  if (await Wishlist.countDocuments({ user: req.user._id }) >= 20) throw new AppError('You can save up to 20 wanted books.', 400);
  const item = await Wishlist.create({ user: req.user._id, keyword: req.body.keyword, branch: req.body.branch || null, semester: req.body.semester || null });
  res.status(201).json({ success: true, data: item });
});
exports.remove = asyncHandler(async (req, res) => {
  const item = await Wishlist.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!item) throw new AppError('Wishlist item not found.', 404);
  res.json({ success: true, message: 'Wanted book removed.' });
});
