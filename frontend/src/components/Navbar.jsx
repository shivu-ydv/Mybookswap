import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';

export default function Navbar() {
  const { user, logout } = useAuth();
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    setOpen(false);
    if (!user) { setUnread(0); return; }
    api('/alerts').then((data) => setUnread(data.unread)).catch(() => {});
  }, [user, location.pathname]);
  const linkClass = ({ isActive }) => `nav-link${isActive ? ' active' : ''}`;
  return <header className="site-header"><div className="nav-shell">
    <Link to="/" className="brand"><span className="brand-icon">b.</span><span>bookswap<small>campus book exchange</small></span></Link>
    <button className="mobile-menu" aria-label="Toggle navigation" onClick={() => setOpen(!open)}>{open ? '×' : '☰'}</button>
    <nav className={open ? 'nav-links open' : 'nav-links'}>
      <NavLink to="/browse" className={linkClass}>Explore books</NavLink>
      {user ? <>
        <NavLink to="/my-books" className={linkClass}>My shelf</NavLink>
        <NavLink to="/requests" className={linkClass}>Requests</NavLink>
        <NavLink to="/wishlist" className={linkClass}>Wishlist</NavLink>
        <NavLink to="/alerts" className={linkClass}>Alerts{unread > 0 && <span className="nav-badge">{unread}</span>}</NavLink>
        {user.role === 'admin' && <NavLink to="/admin" className={linkClass}>Admin</NavLink>}
        <Link to="/profile" className="avatar-link" title="Your profile">{user.name.slice(0, 1).toUpperCase()}</Link>
        <button className="button button-small button-outline" onClick={async () => { await logout(); navigate('/'); }}>Sign out</button>
      </> : <><NavLink to="/login" className={linkClass}>Log in</NavLink><Link to="/register" className="button button-small">Join campus</Link></>}
    </nav>
  </div></header>;
}
