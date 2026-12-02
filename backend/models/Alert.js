const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  wishlist: { type: mongoose.Schema.Types.ObjectId, ref: 'Wishlist' },
  book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  message: { type: String, required: true },
  isRead: { type: Boolean, default: false },
}, { timestamps: true });
schema.index({ user: 1, book: 1 }, { unique: true });
schema.index({ user: 1, isRead: 1, createdAt: -1 });
module.exports = mongoose.model('Alert', schema);
