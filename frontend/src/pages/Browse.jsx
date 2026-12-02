import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, qs } from '../api';
import { BRANCHES, CONDITIONS, SEMESTERS } from '../constants';
import { BookCard, EmptyState, Notice, PageHeading, Spinner } from '../components/UI';

const initial = { q: '', branch: '', semester: '', condition: '', listingType: '', minPrice: '', maxPrice: '', sort: 'newest' };
export default function Browse() {
  const [filters, setFilters] = useState(initial);
  const [applied, setApplied] = useState(initial);
  const [page, setPage] = useState(1);
  const [result, setResult] = useState({ data: [], pagination: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true; setLoading(true); setError('');
    api(`/books${qs({ ...applied, page, limit: 12 })}`).then((data) => { if (active) setResult(data); }).catch((err) => { if (active) setError(err.message); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [applied, page]);
  const change = (key) => (event) => setFilters((value) => ({ ...value, [key]: event.target.value }));
  const apply = (event) => { event.preventDefault(); setPage(1); setApplied(filters); };
  return <>
    <PageHeading eyebrow="THE CAMPUS EXCHANGE" title="Find your next read."><Link to="/books/new" className="button">+ List a book</Link></PageHeading>
    <form className="filter-panel" onSubmit={apply}>
      <label className="search-field"><span>⌕</span><input placeholder="Search title or author" value={filters.q} onChange={change('q')} /></label>
      <label><span className="filter-label">Branch</span><select value={filters.branch} onChange={change('branch')}><option value="">All branches</option>{BRANCHES.map((x) => <option key={x}>{x}</option>)}</select></label>
      <label><span className="filter-label">Semester</span><select value={filters.semester} onChange={change('semester')}><option value="">All semesters</option>{SEMESTERS.map((x) => <option key={x} value={x}>Semester {x}</option>)}</select></label>
      <label><span className="filter-label">Condition</span><select value={filters.condition} onChange={change('condition')}><option value="">Any condition</option>{CONDITIONS.map((x) => <option key={x}>{x}</option>)}</select></label>
      <label><span className="filter-label">Listing</span><select value={filters.listingType} onChange={change('listingType')}><option value="">All listings</option><option value="sell">For sale</option><option value="exchange">Exchange</option></select></label>
      <div className="price-range"><label><span className="filter-label">Min ₹</span><input type="number" min="0" value={filters.minPrice} onChange={change('minPrice')} /></label><label><span className="filter-label">Max ₹</span><input type="number" min="0" value={filters.maxPrice} onChange={change('maxPrice')} /></label></div>
      <button className="button">Apply filters</button>
    </form>
    <div className="results-bar"><span>{result.pagination?.total ?? '—'} books to discover</span><label>Sort by <select value={filters.sort} onChange={(e) => { change('sort')(e); setPage(1); setApplied((v) => ({ ...v, sort: e.target.value })); }}><option value="newest">Recently listed</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option></select></label></div>
    <Notice error={error} />
    {loading ? <div className="center-loader"><Spinner /></div> : result.data.length ? <div className="book-grid">{result.data.map((book) => <BookCard key={book._id} book={book} />)}</div> : <EmptyState icon="⌕" title="No books found">Try changing your filters or check back when more books are listed.</EmptyState>}
    {result.pagination?.pages > 1 && <div className="pagination"><button disabled={page === 1} onClick={() => { setPage(page - 1); window.scrollTo(0, 0); }}>← Previous</button><span>Page {page} of {result.pagination.pages}</span><button disabled={page >= result.pagination.pages} onClick={() => { setPage(page + 1); window.scrollTo(0, 0); }}>Next →</button></div>}
  </>;
}
