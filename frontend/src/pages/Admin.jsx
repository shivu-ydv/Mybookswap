import { useEffect, useState } from 'react';
import { api } from '../api';
import { EmptyState, Notice, PageHeading, Spinner } from '../components/UI';

const count = (list, key) => list?.find((item) => item._id === key)?.count || 0;
export default function Admin() {
  const [stats, setStats] = useState(null); const [users, setUsers] = useState([]); const [error, setError] = useState('');
  const load = () => { api('/admin/stats').then((data) => setStats(data.data)).catch((err) => setError(err.message)); api('/admin/users').then((data) => setUsers(data.data)).catch((err) => setError(err.message)); };
  useEffect(() => { load(); }, []);
  const toggle = async (user) => { try { await api(`/admin/users/${user._id}/block`, { method: 'PATCH', body: { isBlocked: !user.isBlocked } }); load(); } catch (err) { setError(err.message); } };
  if (!stats) return <div className="center-loader">{error ? <Notice error={error} /> : <Spinner />}</div>;
  return <><PageHeading eyebrow="CAMPUS MARKETPLACE HEALTH" title="Admin overview." /><Notice error={error} />
    <div className="admin-stats"><div><span>STUDENTS</span><b>{stats.users}</b><small>registered accounts</small></div><div><span>AVAILABLE</span><b>{count(stats.byStatus, 'available')}</b><small>books on the shelf</small></div><div><span>RESERVED</span><b>{count(stats.byStatus, 'reserved')}</b><small>in progress</small></div><div><span>COMPLETED</span><b>{count(stats.byStatus, 'sold')}</b><small>passed on</small></div></div>
    <div className="admin-columns"><section className="admin-panel"><span className="eyebrow">CAMPUS BREAKDOWN</span><h2>Books by branch</h2>{stats.byBranch.length ? stats.byBranch.map((item) => <div className="branch-stat" key={item._id}><b>{item._id}</b><div className="branch-meter"><i style={{ width: `${Math.min(100, (item.count / Math.max(...stats.byBranch.map((entry) => entry.count))) * 100)}%` }} /></div><span>{item.count}</span></div>) : <p className="muted-copy">No listings yet.</p>}</section>
      <section className="admin-panel"><span className="eyebrow">REQUEST LIFECYCLE</span><h2>Requests so far</h2><div className="request-stats">{['pending', 'accepted', 'completed', 'rejected'].map((key) => <div key={key}><b>{count(stats.requests, key)}</b><span>{key}</span></div>)}</div><span className="eyebrow admin-subhead">RECENT LISTING ACTIVITY</span>{stats.monthlyListings.map((item) => <div className="month-stat" key={`${item._id.year}-${item._id.month}`}><span>{new Date(item._id.year, item._id.month - 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</span><b>{item.count}</b></div>)}</section></div>
    <section className="admin-panel user-panel"><div className="section-heading"><div><span className="eyebrow">COMMUNITY</span><h2>Student accounts</h2></div><span>{users.length} shown</span></div>{users.length === 0 ? <EmptyState title="No students yet" /> : <div className="table-wrap"><table><thead><tr><th>Student</th><th>Branch / semester</th><th>Role</th><th>Status</th><th></th></tr></thead><tbody>{users.map((user) => <tr key={user._id}><td><b>{user.name}</b><small>{user.email}</small></td><td>{user.branch} · Sem {user.semester}</td><td>{user.role}</td><td><span className={`status-pill ${user.isBlocked ? 'blocked' : 'available'}`}>{user.isBlocked ? 'suspended' : 'active'}</span></td><td>{user.role !== 'admin' && <button className={user.isBlocked ? 'table-action' : 'table-action danger-text'} onClick={() => toggle(user)}>{user.isBlocked ? 'Restore' : 'Suspend'}</button>}</td></tr>)}</tbody></table></div>}</section>
  </>;
}
