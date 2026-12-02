const mongoose = require('mongoose');
const { BRANCHES } = require('../utils/constants');
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  keyword: { type: String, required: true, trim: true, lowercase: true, minlength: 2, maxlength: 80 },
  branch: { type: String, enum: BRANCHES, default: null },
  semester: { type: Number, min: 1, max: 8, default: null },
}, { timestamps: true });
schema.index({ user: 1, keyword: 1, branch: 1, semester: 1 }, { unique: true });
schema.index({ branch: 1, semester: 1 });
module.exports = mongoose.model('Wishlist', schema);
