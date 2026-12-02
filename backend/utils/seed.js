// Adds demo data without clearing or overwriting existing accounts/listings.
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Book = require('../models/Book');
const Wishlist = require('../models/Wishlist');

async function userOrCreate(values) {
  return (await User.findOne({ email: values.email })) || User.create(values);
}
async function main() {
  if (!process.env.MONGO_URI) throw new Error('Set MONGO_URI in backend/.env first.');
  await mongoose.connect(process.env.MONGO_URI);
  const admin = await userOrCreate({ name: 'BookSwap Admin', email: 'admin@bookswap.com', password: 'Password123', role: 'admin', branch: 'CSE', semester: 1 });
  const seller = await userOrCreate({ name: 'Riya Mehta', email: 'riya@bookswap.com', password: 'Password123', branch: 'CSE', semester: 7 });
  const buyer = await userOrCreate({ name: 'Aman Verma', email: 'aman@bookswap.com', password: 'Password123', branch: 'CSE', semester: 3 });
  const books = [
    { title: 'Data Structures Using C', author: 'Reema Thareja', subject: 'Data Structures', branch: 'CSE', semester: 3, condition: 'good', price: 250 },
    { title: 'Operating System Concepts', author: 'Abraham Silberschatz', subject: 'Operating Systems', branch: 'CSE', semester: 4, condition: 'fair', price: 320 },
    { title: 'Discrete Mathematics and Its Applications', author: 'Kenneth Rosen', subject: 'Discrete Mathematics', branch: 'CSE', semester: 3, condition: 'good', listingType: 'exchange', exchangeFor: 'Database Systems textbook' },
    { title: 'Engineering Mechanics', author: 'R.K. Bansal', subject: 'Mechanics', branch: 'ME', semester: 2, condition: 'new', price: 400 },
  ];
  for (const book of books) await Book.updateOne({ owner: seller._id, title: book.title }, { $setOnInsert: { ...book, owner: seller._id } }, { upsert: true });
  await Wishlist.updateOne({ user: buyer._id, keyword: 'database', branch: 'CSE', semester: null }, { $setOnInsert: { user: buyer._id, keyword: 'database', branch: 'CSE', semester: null } }, { upsert: true });
  console.log('Demo data ready (existing records were preserved).');
  console.log('Demo users: admin@bookswap.com, riya@bookswap.com, aman@bookswap.com');
  console.log('Password for newly created demo users: Password123');
  console.log(`Admin id: ${admin._id}`);
}
main().catch((error) => { console.error('Seed failed:', error.message); process.exitCode = 1; }).finally(async () => { if (mongoose.connection.readyState) await mongoose.disconnect(); });
