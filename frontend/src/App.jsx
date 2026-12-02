import { Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Browse from './pages/Browse';
import BookDetail from './pages/BookDetail';
import BookForm from './pages/BookForm';
import Account from './pages/Account';
import Dashboard from './pages/Dashboard';
import Requests from './pages/Requests';
import Wishlist from './pages/Wishlist';
import Alerts from './pages/Alerts';
import Profile from './pages/Profile';
import Admin from './pages/Admin';

const secure = (element, roles) => <ProtectedRoute roles={roles}>{element}</ProtectedRoute>;
export default function App() {
  return <><Navbar /><main className="main-shell"><Routes>
    <Route path="/" element={<Home />} /><Route path="/browse" element={<Browse />} /><Route path="/books/:id" element={<BookDetail />} />
    <Route path="/login" element={<Account mode="login" />} /><Route path="/register" element={<Account mode="register" />} />
    <Route path="/books/new" element={secure(<BookForm />)} /><Route path="/books/:id/edit" element={secure(<BookForm />)} />
    <Route path="/my-books" element={secure(<Dashboard />)} /><Route path="/requests" element={secure(<Requests />)} />
    <Route path="/wishlist" element={secure(<Wishlist />)} /><Route path="/alerts" element={secure(<Alerts />)} />
    <Route path="/profile" element={secure(<Profile />)} /><Route path="/admin" element={secure(<Admin />, ['admin'])} />
    <Route path="*" element={<div className="not-found"><span>404</span><h1>That page wandered off.</h1><p>Try browsing the shelves instead.</p><a className="button" href="/browse">Explore books</a></div>} />
  </Routes></main><footer className="site-footer"><span>BookSwap <span className="footer-dot">●</span> Books deserve another chapter.</span><span>Made for campus, by campus.</span></footer></>;
}
