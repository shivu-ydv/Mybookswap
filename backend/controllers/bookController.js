const Book = require('../models/Book');
const Request = require('../models/Request');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const matchWishlist = require('../utils/matchWishlist');
const editable = ['title', 'author', 'subject', 'isbn', 'branch', 'semester', 'condition', 'listingType', 'price', 'exchangeFor', 'description', 'coverUrl'];
const pick = (obj) => Object.fromEntries(editable.filter((key) => obj[key] !== undefined).map((key) => [key, obj[key]]));
const pagination = (query) => {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(40, Math.max(1, Number.parseInt(query.limit, 10) || 12));
  return { page, limit, skip: (page - 1) * limit };
};
async function ownedBook(id, user) {
  const book = await Book.findById(id);
  if (!book) throw new AppError('This book listing could not be found.', 404);
  if (String(book.owner) !== String(user._id) && user.role !== 'admin') throw new AppError('Only the seller can change this listing.', 403);
  return book;
}

exports.list = asyncHandler(async (req, res) => {
  const { q, branch, semester, condition, listingType, minPrice, maxPrice, sort } = req.query;
  const filter = { status: 'available' };
  if (q?.trim()) filter.$text = { $search: String(q).trim() };
  if (branch) filter.branch = branch;
  if (semester) filter.semester = Number(semester);
  if (condition) filter.condition = condition;
  if (listingType) filter.listingType = listingType;
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice !== undefined && minPrice !== '') filter.price.$gte = Number(minPrice);
    if (maxPrice !== undefined && maxPrice !== '') filter.price.$lte = Number(maxPrice);
  }
  const order = { newest: { createdAt: -1 }, price_asc: { price: 1 }, price_desc: { price: -1 } };
  const { page, limit, skip } = pagination(req.query);
  const [data, total] = await Promise.all([
    Book.find(filter).sort(order[sort] || order.newest).skip(skip).limit(limit).populate('owner', 'name branch semester').lean(),
    Book.countDocuments(filter),
  ]);
  res.json({ success: true, data, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});

exports.forSemester = asyncHandler(async (req, res) => {
  const { branch, semester, _id } = req.user;
  if (!branch || !semester) throw new AppError('Add your branch and semester to your profile first.', 400);
  const { page, limit, skip } = pagination(req.query);
  const [result] = await Book.aggregate([
    { $match: { branch, semester, status: 'available', owner: { $ne: _id } } },
    { $facet: {
      data: [ { $sort: { createdAt: -1 } }, { $skip: skip }, { $limit: limit },
        { $lookup: { from: 'users', localField: 'owner', foreignField: '_id', as: 'owner', pipeline: [{ $project: { name: 1, branch: 1, semester: 1 } }] } }, { $unwind: '$owner' } ],
      total: [{ $count: 'value' }],
    } },
  ]);
  const total = result?.total[0]?.value || 0;
  res.json({ success: true, data: result?.data || [], context: { branch, semester }, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});
exports.mine = asyncHandler(async (req, res) => res.json({ success: true, data: await Book.find({ owner: req.user._id }).sort({ createdAt: -1 }).lean() }));
exports.getOne = asyncHandler(async (req, res) => {
  const book = await Book.findById(req.params.id).populate('owner', 'name branch semester').lean();
  if (!book) throw new AppError('This book listing could not be found.', 404);
  res.json({ success: true, data: book });
});
exports.create = asyncHandler(async (req, res) => {
  const data = pick(req.body);
  if (data.listingType === 'exchange') data.price = undefined;
  const book = await Book.create({ ...data, owner: req.user._id });
  let alertCount = 0;
  try { alertCount = await matchWishlist(book); } catch (error) { console.error('Wishlist alert generation failed:', error.message); }
  res.status(201).json({ success: true, data: book, alertCount });
});
exports.update = asyncHandler(async (req, res) => {
  const book = await ownedBook(req.params.id, req.user);
  if (book.status !== 'available') throw new AppError('Only available listings can be edited.', 409);
  book.set(pick(req.body));
  if (book.listingType === 'exchange') book.price = undefined;
  await book.save();
  res.json({ success: true, data: book });
});
exports.remove = asyncHandler(async (req, res) => {
  const book = await ownedBook(req.params.id, req.user);
  await Request.updateMany({ book: book._id, status: { $in: ['pending', 'accepted'] } }, { status: 'cancelled' });
  await book.deleteOne();
  res.json({ success: true, message: 'Listing removed.' });
});
exports.markSold = asyncHandler(async (req, res) => {
  const book = await ownedBook(req.params.id, req.user);
  const updated = await Book.findOneAndUpdate({ _id: book._id, status: { $in: ['available', 'reserved'] } }, { status: 'sold', soldAt: new Date() }, { new: true, runValidators: true });
  if (!updated) throw new AppError('This book has already been sold.', 409);
  await Request.updateMany(
    { book: book._id, status: { $in: ['pending', 'accepted'] } },
    [{ $set: { status: { $cond: [{ $eq: ['$status', 'accepted'] }, 'completed', 'rejected'] } } }]
  );
  res.json({ success: true, data: updated });
});
exports.relist = asyncHandler(async (req, res) => {
  const book = await ownedBook(req.params.id, req.user);
  const updated = await Book.findOneAndUpdate({ _id: book._id, status: 'reserved' }, { status: 'available' }, { new: true });
  if (!updated) throw new AppError('Only reserved books can be relisted.', 409);
  await Request.updateMany({ book: book._id, status: 'accepted' }, { status: 'cancelled' });
  res.json({ success: true, data: updated });
});
