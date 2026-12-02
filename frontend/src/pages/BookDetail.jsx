import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { formatPrice } from '../constants';
import { Notice, Spinner } from '../components/UI';

export default function BookDetail() {
  const { id } = useParams(); const { user } = useAuth(); const navigate = useNavigate();
  const [book, setBook] = useState(null); const [message, setMessage] = useState(''); const [error, setError] = useState(''); const [sent, setSent] = useState(false); const [busy, setBusy] = useState(false);
  useEffect(() => { let active = true; api(`/books/${id}`).then(({ data }) => { if (active) setBook(data); }).catch((err) => setError(err.message)); return () => { active = false; }; }, [id]);
  const request = async (event) => { event.preventDefault(); setBusy(true); setError(''); try { await api('/requests', { method: 'POST', body: { bookId: id, message } }); setSent(true); } catch (err) { setError(err.message); } finally { setBusy(false); } };
  const action = async (path) => { setBusy(true); setError(''); try { const result = await api(path, { method: 'PATCH' }); setBook(result.data); } catch (err) { setError(err.message); } finally { setBusy(false); } };
  const remove = async () => { if (!window.confirm('Remove this listing?')) return; try { await api(`/books/${id}`, { method: 'DELETE' }); navigate('/browse'); } catch (err) { setError(err.message); } };
  if (!book) return <div className="center-loader">{error ? <Notice error={error} /> : <Spinner />}</div>;
  const mine = user && String(book.owner?._id) === String(user._id);
  return <article className="detail-layout">
    <div className="detail-cover" style={book.coverUrl ? { backgroundImage: `linear-gradient(180deg, transparent, rgba(16,35,29,.2)), url("${book.coverUrl}")` } : undefined}>{!book.coverUrl && <><span className="cover-mark">↗</span><span className="cover-title">{book.title}</span><span className="cover-author">{book.author}</span></>}</div>
    <div className="detail-content"><Link to="/browse" className="back-link">← Back to the shelf</Link><div className="detail-tags"><span>{book.branch}</span><span>Semester {book.semester}</span><span>{book.condition}</span></div><h1>{book.title}</h1><p className="detail-author">by {book.author}</p><div className="detail-price">{formatPrice(book)}{book.listingType === 'sell' && <small> · listed price</small>}</div>
      {book.subject && <p className="detail-subject">{book.subject}{book.isbn && ` · ISBN ${book.isbn}`}</p>}
      {book.description && <div className="detail-description"><span className="eyebrow">A NOTE FROM THE SELLER</span><p>{book.description}</p></div>}
      {book.listingType === 'exchange' && <div className="exchange-note"><span>⇄</span><div><b>Open to exchange</b><p>Looking for: {book.exchangeFor || 'Open to offers'}</p></div></div>}
      <div className="seller-card"><div className="avatar">{book.owner?.name?.slice(0, 1) || 'S'}</div><div><span className="eyebrow">PASSED ON BY</span><b>{book.owner?.name || 'Campus student'}</b><small>{book.owner?.branch} · Semester {book.owner?.semester}</small></div><span className={`status-pill ${book.status}`}>{book.status}</span></div>
      <Notice error={error} />
      {mine || user?.role === 'admin' ? <div className="detail-actions">
        {mine && book.status === 'available' && <Link className="button button-outline" to={`/books/${id}/edit`}>Edit listing</Link>}
        {mine && book.status !== 'sold' && <button disabled={busy} className="button" onClick={() => action(`/books/${id}/sold`)}>Mark as sold</button>}
        {mine && book.status === 'reserved' && <button disabled={busy} className="button button-quiet" onClick={() => action(`/books/${id}/relist`)}>Relist</button>}
        <button className="button button-danger" onClick={remove}>Remove</button>
      </div> : book.status !== 'available' ? <div className="notice">This book has already found a new home.</div> : !user ? <Link className="button" to="/login" state={{ from: `/books/${id}` }}>Sign in to request this book ↗</Link> : sent ? <div className="notice success">Request sent. You can track it in <Link to="/requests">your requests</Link>.</div> : <form className="request-form" onSubmit={request}><label>Add a note to your request <span className="optional">optional</span><textarea maxLength={300} rows={3} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Hi! I’d love to pick this up for my semester…" /></label><button disabled={busy} className="button">{busy ? 'Sending…' : 'Request this book ↗'}</button></form>}
    </div>
  </article>;
}
