import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { EmptyState, Notice, PageHeading, Spinner } from '../components/UI';

export default function Requests() {
  const [tab, setTab] = useState('received'); const [items, setItems] = useState(null); const [error, setError] = useState('');
  const load = () => { setItems(null); setError(''); api(`/requests/${tab}`).then((data) => setItems(data.data)).catch((err) => { setError(err.message); setItems([]); }); };
  useEffect(() => { load(); }, [tab]);
  const act = async (id, action) => { setError(''); try { await api(`/requests/${id}/${action}`, { method: 'PATCH' }); load(); } catch (err) { setError(err.message); } };
  return <><PageHeading eyebrow="THE HANDOFF" title="Book requests." /><div className="tabs"><button className={tab === 'received' ? 'selected' : ''} onClick={() => setTab('received')}>Coming to you</button><button className={tab === 'sent' ? 'selected' : ''} onClick={() => setTab('sent')}>You’ve sent</button></div><Notice error={error} />
    {items === null ? <div className="center-loader"><Spinner /></div> : items.length === 0 ? <EmptyState title="No requests here yet" icon="↔">When a student requests one of your books, it will show up here. See what’s on the <Link to="/browse">campus shelf</Link>.</EmptyState> : <div className="request-list">{items.map((item) => <div className="request-row" key={item._id}><div className="request-book-mark">{item.book?.title?.slice(0, 1) || 'B'}</div><div className="request-copy"><Link to={`/books/${item.book?._id}`}><b>{item.book?.title || 'Removed book'}</b></Link><p>{tab === 'received' ? `From ${item.requester?.name} · ${item.requester?.branch || 'Student'} · ${item.requester?.email}` : `Sent to ${item.owner?.name} · ${item.owner?.email}`}</p>{item.message && <blockquote>“{item.message}”</blockquote>}<span className={`status-pill ${item.status}`}>{item.status}</span></div><div className="request-actions">{item.status === 'pending' && tab === 'received' && <><button className="button button-small" onClick={() => act(item._id, 'accept')}>Accept</button><button className="button button-small button-outline" onClick={() => act(item._id, 'reject')}>Decline</button></>}{item.status === 'pending' && tab === 'sent' && <button className="button button-small button-outline" onClick={() => act(item._id, 'cancel')}>Cancel request</button>}{item.status === 'accepted' && tab === 'received' && <span className="muted-copy">Mark the book sold when the exchange is complete.</span>}</div></div>)}</div>}
  </>;
}
