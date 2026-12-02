export const BRANCHES = ['CSE', 'IT', 'ECE', 'EEE', 'ME', 'CE', 'Other'];
export const CONDITIONS = ['new', 'good', 'fair', 'poor'];
export const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];
export const formatPrice = (book) => book.listingType === 'exchange' ? 'Exchange' : `₹${Number(book.price || 0).toLocaleString('en-IN')}`;
export const formatCondition = (condition = '') => condition.charAt(0).toUpperCase() + condition.slice(1);
