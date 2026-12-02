import { Link } from 'react-router-dom';
import { formatCondition, formatPrice } from '../constants';

export function BookCard({ book }) {
  return <Link to={`/books/${book._id}`} className="book-card">
    <div className="book-cover" style={book.coverUrl ? { backgroundImage: `linear-gradient(180deg, transparent 45%, rgba(16,35,29,.25)), url("${book.coverUrl}")` } : undefined}>
      {!book.coverUrl && <><span className="cover-mark">↗</span><span className="cover-title">{book.title}</span><span className="cover-author">{book.author}</span></>}
      <span className={`condition-chip condition-${book.condition?.toLowerCase().replaceAll(' ', '-')}`}>{formatCondition(book.condition)}</span>
    </div>
    <div className="book-info"><div><span className="eyebrow">{book.branch} · SEM {book.semester}</span><h3>{book.title}</h3><p>{book.author}</p></div><strong>{formatPrice(book)}</strong></div>
    <div className="book-meta"><span>{book.subject || 'Textbook'}</span><span>by {book.owner?.name || 'Campus student'}</span></div>
  </Link>;
}

export function PageHeading({ eyebrow, title, children }) {
  return <div className="page-heading"><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1></div>{children}</div>;
}
export function Notice({ error, success }) {
  if (error) return <div className="notice error" role="alert">{error.message || error}</div>;
  if (success) return <div className="notice success">{success}</div>;
  return null;
}
export function EmptyState({ icon = '✳', title, children, action }) {
  return <div className="empty-state"><span className="empty-icon">{icon}</span><h3>{title}</h3><p>{children}</p>{action}</div>;
}
export function Spinner() { return <div className="spinner" aria-label="Loading" />; }
