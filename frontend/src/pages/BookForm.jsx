import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { BRANCHES, CONDITIONS, SEMESTERS } from '../constants';
import { Notice, Spinner } from '../components/UI';

const empty = (user) => ({ title: '', author: '', subject: '', isbn: '', branch: user?.branch || 'CSE', semester: user?.semester || 1, condition: 'good', listingType: 'sell', price: '', exchangeFor: '', description: '', coverUrl: '' });
export default function BookForm() {
  const { id } = useParams(); const { user } = useAuth(); const navigate = useNavigate();
  const [form, setForm] = useState(() => empty(user)); const [error, setError] = useState(''); const [busy, setBusy] = useState(false); const [loading, setLoading] = useState(Boolean(id));
  useEffect(() => {
    if (!id) return;
    api(`/books/${id}`).then(({ data }) => setForm({ ...empty(user), ...data })).catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, [id, user]);
  const change = (key) => (event) => setForm((value) => ({ ...value, [key]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError('');
    const body = { ...form, semester: Number(form.semester), price: form.listingType === 'sell' ? Number(form.price) : undefined };
    try { const result = await api(id ? `/books/${id}` : '/books', { method: id ? 'PATCH' : 'POST', body }); navigate(`/books/${result.data._id}`); }
    catch (err) { setError(err.message); setBusy(false); }
  };
  if (loading) return <div className="center-loader"><Spinner /></div>;
  return <section className="form-page"><span className="eyebrow">{id ? 'TIDY UP YOUR LISTING' : 'GIVE YOUR BOOK A NEW CHAPTER'}</span><h1>{id ? 'Edit your listing.' : 'List a book.'}</h1><p className="muted-copy">A few details help the right student find it.</p>
    <form className="form-card" onSubmit={submit}><Notice error={error} />
      <div className="form-grid"><label>Book title *<input required minLength={2} maxLength={150} value={form.title} onChange={change('title')} placeholder="e.g. Introduction to Algorithms" /></label><label>Author *<input required maxLength={100} value={form.author} onChange={change('author')} placeholder="Author name" /></label>
        <label>Subject<input maxLength={80} value={form.subject || ''} onChange={change('subject')} placeholder="e.g. Data structures" /></label><label>ISBN <span className="optional">optional</span><input maxLength={20} value={form.isbn || ''} onChange={change('isbn')} placeholder="978-..." /></label>
        <label>Branch *<select value={form.branch} onChange={change('branch')}>{BRANCHES.map((x) => <option key={x}>{x}</option>)}</select></label><label>Semester *<select value={form.semester} onChange={change('semester')}>{SEMESTERS.map((x) => <option key={x}>{x}</option>)}</select></label>
        <label>Condition *<select value={form.condition} onChange={change('condition')}>{CONDITIONS.map((x) => <option key={x}>{x}</option>)}</select></label><label>How would you like to pass it on? *<select value={form.listingType} onChange={change('listingType')}><option value="sell">Sell</option><option value="exchange">Exchange</option></select></label>
        {form.listingType === 'sell' ? <label>Price in rupees *<input type="number" min="0" max="100000" required value={form.price} onChange={change('price')} placeholder="250" /></label> : <label>What would you like in return?<input required value={form.exchangeFor} onChange={change('exchangeFor')} placeholder="A DBMS textbook" /></label>}
        <label>Cover image URL <span className="optional">optional</span><input type="url" maxLength={500} value={form.coverUrl || ''} onChange={change('coverUrl')} placeholder="https://..." /></label>
      </div>
      <label>Description <span className="optional">optional</span><textarea maxLength={600} rows={4} value={form.description || ''} onChange={change('description')} placeholder="Edition, notes, highlights or anything useful for the next student…" /></label>
      <div className="form-actions"><button disabled={busy} className="button">{busy ? 'Saving…' : id ? 'Save changes ↗' : 'Publish listing ↗'}</button><span className="form-footnote">Your listing can be edited or removed later.</span></div>
    </form>
  </section>;
}
