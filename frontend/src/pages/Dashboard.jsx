import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { formatPrice } from '../constants';
import { EmptyState, Notice, PageHeading, Spinner } from '../components/UI';

export default function Dashboard() {
  const [books, setBooks] = useState(null); const [error, setError] = useState('');
  const load = () => api('/books/mine').then((data) => setBooks(data.data)).catch((err) => setError(err.message));
  useEffect(() => { load(); }, []);
  const action = async (id, type) => { setError(''); try { await api(`/books/${id}/${type}`, { method: 'PATCH' }); load(); } catch (err) { setError(err.message); } };
  const remove = async (id) => { if (!window.confirm('Remove this book listing?')) return; try { await api(`/books/${id}`, { method: 'DELETE' }); load(); } catch (err) { setError(err.message); } };
  const active = books?.filter((book) => book.status !== 'sold').length || 0;
  return <><PageHeading eyebrow="YOUR CAMPUS BOOKSHELF" title="Your listings."><Link className="button" to="/books/new">+ List a book</Link></PageHeading>
    <div className="dashboard-stats"><div><span>YOUR BOOKS</span><b>{books?.length ?? '—'}</b></div><div><span>AVAILABLE</span><b>{books ? active : '—'}</b></div><div><span>COMPLETED</span><b>{books?.filter((book) => book.status === 'sold').length ?? '—'}</b></div></div>
    <Notice error={error} />
    {books === null ? <div className="center-loader"><Spinner /></div> : books.length === 0 ? <EmptyState title="Your shelf is empty" icon="＋">Have a textbook ready to pass on? Add it and make somebody’s next semester a little easier.</EmptyState> : <div className="listing-list">{books.map((book) => <div className="listing-row" key={book._id}>
      <div className="listing-mini-cover">{book.coverUrl ? <img src={book.coverUrl} alt="" /> : <span>{book.title.slice(0, 1)}</span>}</div><div className="listing-main"><Link to={`/books/${book._id}`}><b>{book.title}</b></Link><span>{book.branch} · Sem {book.semester} · {formatPrice(book)}</span></div><span className={`status-pill ${book.status}`}>{book.status}</span>
      <div className="listing-actions">{book.status === 'available' && <button onClick={() => action(book._id, 'sold')}>Mark sold</button>}{book.status === 'reserved' && <><button onClick={() => action(book._id, 'sold')}>Complete</button><button onClick={() => action(book._id, 'relist')}>Relist</button></>}{book.status !== 'sold' && <button className="danger-text" onClick={() => remove(book._id)}>Remove</button>}</div>
    </div>)}</div>}
  </>;
}
