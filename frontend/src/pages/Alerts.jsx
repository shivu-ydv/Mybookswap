import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { EmptyState, Notice, PageHeading, Spinner } from '../components/UI';

export default function Alerts() {
  const [data, setData] = useState(null); const [error, setError] = useState('');
  const load = () => api('/alerts').then(setData).catch((err) => setError(err.message));
  useEffect(() => { load(); }, []);
  const mark = async (id) => { try { await api(`/alerts/${id}/read`, { method: 'PATCH' }); load(); } catch (err) { setError(err.message); } };
  const markAll = async () => { try { await api('/alerts/read-all', { method: 'PATCH' }); load(); } catch (err) { setError(err.message); } };
  return <><PageHeading eyebrow="A LITTLE GOOD NEWS" title="Your alerts.">{data?.unread > 0 && <button className="button button-outline" onClick={markAll}>Mark all read</button>}</PageHeading><Notice error={error} />
    {data === null ? <div className="center-loader"><Spinner /></div> : data.data.length === 0 ? <EmptyState title="All quiet on the shelf" icon="✳">When a wanted book gets listed, the alert will land here.</EmptyState> : <div className="alert-list">{data.data.map((item) => <div className={`alert-row${item.isRead ? '' : ' unread'}`} key={item._id}><span className="alert-spark">✳</span><div><p>{item.message}</p><small>{new Date(item.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}</small>{item.book && <Link to={`/books/${item.book._id}`}>See the listing →</Link>}</div>{!item.isRead && <button className="mark-read" onClick={() => mark(item._id)}>Mark read</button>}</div>)}</div>}
  </>;
}
