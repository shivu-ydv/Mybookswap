const mongoose = require('mongoose');
const { BRANCHES, CONDITIONS, BOOK_STATUSES } = require('../utils/constants');
const schema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 2, maxlength: 150 },
  author: { type: String, required: true, trim: true, maxlength: 100 },
  subject: { type: String, trim: true, maxlength: 80 },
  isbn: { type: String, trim: true, maxlength: 20 },
  branch: { type: String, required: true, enum: BRANCHES },
  semester: { type: Number, required: true, min: 1, max: 8 },
  condition: { type: String, required: true, enum: CONDITIONS },
  listingType: { type: String, enum: ['sell', 'exchange'], default: 'sell' },
  price: { type: Number, min: 0, max: 100000, required: function () { return this.listingType === 'sell'; } },
  exchangeFor: { type: String, trim: true, maxlength: 150 },
  description: { type: String, trim: true, maxlength: 600 },
  coverUrl: { type: String, trim: true, maxlength: 500 },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  status: { type: String, enum: BOOK_STATUSES, default: 'available', index: true },
  soldAt: Date,
}, { timestamps: true });
schema.index({ title: 'text', author: 'text' });
schema.index({ branch: 1, semester: 1, status: 1, price: 1, createdAt: -1 });
schema.index({ owner: 1, createdAt: -1 });
module.exports = mongoose.model('Book', schema);
