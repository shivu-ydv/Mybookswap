const mongoose = require('mongoose');
const { REQUEST_STATUSES } = require('../utils/constants');
const schema = new mongoose.Schema({
  book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  requester: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  message: { type: String, trim: true, maxlength: 300 },
  status: { type: String, enum: REQUEST_STATUSES, default: 'pending' },
}, { timestamps: true });
schema.index({ book: 1, requester: 1 }, { unique: true, partialFilterExpression: { status: 'pending' } });
schema.index({ owner: 1, status: 1, createdAt: -1 });
schema.index({ requester: 1, createdAt: -1 });
module.exports = mongoose.model('Request', schema);
