const Book = require('../models/Book');
const Request = require('../models/Request');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const populate = [{ path: 'book', select: 'title author price listingType status condition coverUrl' }];

exports.create = asyncHandler(async (req, res) => {
  const book = await Book.findById(req.body.bookId);
  if (!book) throw new AppError('This book listing could not be found.', 404);
  if (String(book.owner) === String(req.user._id)) throw new AppError('You cannot request your own book.', 400);
  if (book.status !== 'available') throw new AppError('This book is no longer available.', 409);
  const request = await Request.create({ book: book._id, requester: req.user._id, owner: book.owner, message: req.body.message });
  res.status(201).json({ success: true, data: request });
});
exports.sent = asyncHandler(async (req, res) => res.json({ success: true, data: await Request.find({ requester: req.user._id }).sort({ createdAt: -1 }).populate(populate).populate('owner', 'name email').lean() }));
exports.received = asyncHandler(async (req, res) => res.json({ success: true, data: await Request.find({ owner: req.user._id }).sort({ createdAt: -1 }).populate(populate).populate('requester', 'name email branch semester').lean() }));
async function pendingRequest(id) {
  const request = await Request.findById(id);
  if (!request) throw new AppError('Request not found.', 404);
  if (request.status !== 'pending') throw new AppError(`This request is already ${request.status}.`, 409);
  return request;
}
exports.accept = asyncHandler(async (req, res) => {
  const request = await pendingRequest(req.params.id);
  if (String(request.owner) !== String(req.user._id)) throw new AppError('Only the seller can accept this request.', 403);
  const book = await Book.findOneAndUpdate({ _id: request.book, owner: req.user._id, status: 'available' }, { status: 'reserved' }, { new: true });
  if (!book) throw new AppError('This book is no longer available.', 409);
  request.status = 'accepted';
  await request.save();
  await Request.updateMany({ book: book._id, _id: { $ne: request._id }, status: 'pending' }, { status: 'rejected' });
  res.json({ success: true, data: request });
});
exports.reject = asyncHandler(async (req, res) => {
  const request = await pendingRequest(req.params.id);
  if (String(request.owner) !== String(req.user._id)) throw new AppError('Only the seller can reject this request.', 403);
  request.status = 'rejected'; await request.save(); res.json({ success: true, data: request });
});
exports.cancel = asyncHandler(async (req, res) => {
  const request = await pendingRequest(req.params.id);
  if (String(request.requester) !== String(req.user._id)) throw new AppError('Only the student who sent it can cancel this request.', 403);
  request.status = 'cancelled'; await request.save(); res.json({ success: true, data: request });
});
