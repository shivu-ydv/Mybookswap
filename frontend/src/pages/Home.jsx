import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, qs } from '../api';
import { useAuth } from '../context/AuthContext';
import { BookCard, EmptyState, Spinner } from '../components/UI';

export default function Home() {
  const { user, loading } = useAuth();
  const [shelf, setShelf] = useState({ data: [], loading: true, error: '' });
  const [fresh, setFresh] = useState([]);
  useEffect(() => {
    api(`/books${qs({ limit: 4 })}`).then((result) => setFresh(result.data)).catch(() => {});
  }, []);
  useEffect(() => {
    if (!user || loading) return;
    api(`/books/semester${qs({ limit: 4 })}`).then((data) => setShelf({ data: data.data, loading: false, error: '' })).catch((error) => setShelf({ data: [], loading: false, error: error.message }));
  }, [user, loading]);

  return <>
    <section className="hero">
      <div className="hero-copy"><span className="eyebrow eyebrow-light">THE CAMPUS BOOK CIRCLE</span>
        <h1>Good books<br /><em>find new chapters.</em></h1>
        <p>Pass your textbooks forward. Find the ones you need next. All from students who know the syllabus.</p>
        <div className="hero-actions"><Link className="button button-lime" to={user ? '/books/new' : '/register'}>{user ? 'List a book' : 'Join your campus'} <span>↗</span></Link><Link className="hero-text-link" to="/browse">Explore the shelf <span>→</span></Link></div>
      </div>
      <div className="hero-art" aria-label="Illustration of a stack of books">
        <div className="orbit orbit-one" /><div className="orbit orbit-two" /><span className="spark spark-a">✳</span><span className="spark spark-b">✦</span>
        <div className="floating-note">LESS WASTE<br /><b>MORE READS</b></div>
        <div className="book-stack"><div className="stack-book stack-one"><span>the art of<br />learning</span><i>01</i></div><div className="stack-book stack-two"><span>FIELD<br />NOTES</span><i>02</i></div><div className="stack-book stack-three"><span>ALGORITHMS<br />& IDEAS</span><i>03</i></div></div>
        <div className="plant"><i /><i /><i /><b /></div>
      </div>
      <div className="hero-foot"><span>01 — FIND YOUR NEXT READ</span><span>STUDENT TO STUDENT · SEMESTER BY SEMESTER</span></div>
    </section>

    {user && <section className="section-block">
      <div className="section-heading"><div><span className="eyebrow">PICKED FOR YOU</span><h2>Your semester shelf<span className="heading-period">.</span></h2><p>Books for {user.branch} · semester {user.semester}</p></div><Link className="text-link" to="/browse">Browse all books <span>↗</span></Link></div>
      {shelf.loading ? <div className="center-loader"><Spinner /></div> : shelf.error ? <div className="notice">{shelf.error} <Link to="/profile">Update profile</Link></div> : shelf.data.length ? <div className="book-grid">{shelf.data.map((book) => <BookCard key={book._id} book={book} />)}</div> : <EmptyState title="Your semester shelf is waiting" icon="⌕">No listings for your exact semester yet. Browse other semesters or add a wanted title to your wishlist.</EmptyState>}
    </section>}

    <section className="section-block latest-block">
      <div className="section-heading"><div><span className="eyebrow">FRESH ON THE SHELF</span><h2>Recently listed<span className="heading-period">.</span></h2><p>Pre-loved, ready for a new owner.</p></div><Link className="text-link" to="/browse">See the whole shelf <span>↗</span></Link></div>
      {fresh.length ? <div className="book-grid">{fresh.map((book) => <BookCard key={book._id} book={book} />)}</div> : <div className="shelf-empty"><span>✳</span><p>The shelf is quiet. Be the first to <Link to={user ? '/books/new' : '/register'}>list a book</Link>.</p></div>}
    </section>
    <section className="impact-strip"><div><span className="eyebrow">A BETTER KIND OF BOOK CYCLE</span><h2>One book. More than one story.</h2></div><div className="impact-points"><p><b>01</b> Save on next semester</p><p><b>02</b> Earn back from old reads</p><p><b>03</b> Keep good books in circulation</p></div></section>
  </>;
}
