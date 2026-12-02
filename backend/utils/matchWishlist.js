const Wishlist = require('../models/Wishlist');
const Alert = require('../models/Alert');

module.exports = async function matchWishlist(book) {
  const entries = await Wishlist.find({ user: { $ne: book.owner }, $and: [
    { $or: [{ branch: null }, { branch: book.branch }] },
    { $or: [{ semester: null }, { semester: book.semester }] },
  ] }).lean();
  const haystack = `${book.title} ${book.author} ${book.subject || ''}`.toLowerCase();
  const unique = new Map();
  for (const entry of entries) if (haystack.includes(entry.keyword)) unique.set(String(entry.user), entry);
  const docs = [...unique.values()].map((entry) => ({ user: entry.user, wishlist: entry._id, book: book._id, message: `A new listing matches “${entry.keyword}”: ${book.title}` }));
  if (!docs.length) return 0;
  try { await Alert.insertMany(docs, { ordered: false }); }
  catch (error) { if (error.code !== 11000 && !error.writeErrors) throw error; }
  return docs.length;
};
