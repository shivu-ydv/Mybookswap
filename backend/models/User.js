const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const { BRANCHES } = require('../utils/constants');
const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, match: /^\S+@\S+\.\S+$/ },
  password: { type: String, required: true, minlength: 8, select: false },
  branch: { type: String, enum: BRANCHES, default: 'CSE' },
  semester: { type: Number, min: 1, max: 8, default: 1 },
  role: { type: String, enum: ['student', 'admin'], default: 'student' },
  isBlocked: { type: Boolean, default: false },
  refreshTokens: { type: [{ hash: String, expiresAt: Date, _id: false }], default: [], select: false },
}, { timestamps: true });
schema.pre('save', async function () { if (this.isModified('password')) this.password = await bcrypt.hash(this.password, 12); });
schema.methods.comparePassword = function (value) { return bcrypt.compare(value, this.password); };
schema.set('toJSON', { transform: (_doc, value) => { delete value.password; delete value.refreshTokens; delete value.__v; return value; } });
module.exports = mongoose.model('User', schema);
