const AppError = require('../utils/AppError');
exports.notFound = (req, _res, next) => next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
exports.errorHandler = (err, _req, res, _next) => {
  let status = err.statusCode || 500;
  let message = err.message || 'Something went wrong';
  let errors;
  if (err.name === 'ValidationError') {
    status = 400;
    message = 'Please check the submitted information.';
    errors = Object.values(err.errors).map((item) => ({ field: item.path, message: item.message }));
  } else if (err.name === 'CastError') { status = 400; message = `Invalid ${err.path}`; }
  else if (err.code === 11000) { status = 409; message = 'A record with that value already exists.'; }
  else if (['JsonWebTokenError', 'TokenExpiredError'].includes(err.name)) { status = 401; message = 'Invalid or expired token.'; }
  else if (err.type === 'entity.parse.failed') { status = 400; message = 'Malformed JSON body.'; }
  if (status >= 500) console.error(err);
  if (status >= 500 && process.env.NODE_ENV === 'production') message = 'Something went wrong.';
  res.status(status).json({ success: false, message, ...(errors && { errors }), ...(process.env.NODE_ENV !== 'production' && status >= 500 && { stack: err.stack }) });
};
