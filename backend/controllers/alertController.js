const Alert = require('../models/Alert');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
exports.list = asyncHandler(async (req, res) => {
  const [data, unread] = await Promise.all([
    Alert.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50).populate('book', 'title status price coverUrl').lean(),
    Alert.countDocuments({ user: req.user._id, isRead: false }),
  ]);
  res.json({ success: true, data, unread });
});
exports.read = asyncHandler(async (req, res) => {
  const alert = await Alert.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { isRead: true }, { new: true });
  if (!alert) throw new AppError('Alert not found.', 404);
  res.json({ success: true, data: alert });
});
exports.readAll = asyncHandler(async (req, res) => {
  await Alert.updateMany({ user: req.user._id, isRead: false }, { isRead: true });
  res.json({ success: true, message: 'All alerts marked as read.' });
});
