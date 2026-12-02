const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { REFRESH_EXPIRES = '7d' } = process.env;
const signAccess = (user) => jwt.sign({ id: user._id, role: user.role }, process.env.JWT_ACCESS_SECRET, { expiresIn: process.env.ACCESS_EXPIRES || '15m' });
const signRefresh = (user) => jwt.sign({ id: user._id, jti: crypto.randomUUID() }, process.env.JWT_REFRESH_SECRET, { expiresIn: REFRESH_EXPIRES });
const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');
const cookieOptions = () => ({ httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: process.env.COOKIE_SAMESITE || 'lax', path: '/api/auth', maxAge: 7 * 24 * 60 * 60 * 1000 });
module.exports = { signAccess, signRefresh, hashToken, cookieOptions };
