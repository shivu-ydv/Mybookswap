import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BRANCHES, SEMESTERS } from '../constants';
import { Notice } from '../components/UI';

export default function Account({ mode }) {
  const isRegister = mode === 'register';
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ name: '', email: '', password: '', branch: 'CSE', semester: '1' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const change = (key) => (event) => setForm((value) => ({ ...value, [key]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError('');
    try {
      if (isRegister) await register({ ...form, semester: Number(form.semester) });
      else await login({ email: form.email, password: form.password });
      navigate(location.state?.from || '/', { replace: true });
    } catch (err) { setError(err.message); setBusy(false); }
  };
  return <div className="account-layout"><aside className="account-aside"><span className="eyebrow eyebrow-light">A LITTLE MORE CIRCULAR</span><h2>Pass it on.<br /><em>Keep it going.</em></h2><p>Every textbook gets another chance to make a difference.</p><span className="account-aside-mark">b.</span></aside>
    <form className="account-form" onSubmit={submit}><span className="eyebrow">{isRegister ? 'YOUR CAMPUS SHELF STARTS HERE' : 'GOOD TO HAVE YOU BACK'}</span><h1>{isRegister ? 'Create your account.' : 'Welcome back.'}</h1><p>{isRegister ? 'Join students making smarter swaps.' : 'Sign in to pick up where you left off.'}</p><Notice error={error} />
      {isRegister && <label>Your name<input autoComplete="name" required minLength={2} maxLength={60} value={form.name} onChange={change('name')} placeholder="Aman Sharma" /></label>}
      <label>College email<input autoComplete="email" type="email" required value={form.email} onChange={change('email')} placeholder="you@college.edu" /></label>
      <label>Password<input autoComplete={isRegister ? 'new-password' : 'current-password'} type="password" required minLength={8} value={form.password} onChange={change('password')} placeholder="At least 8 characters" /></label>
      {isRegister && <div className="form-row"><label>Branch<select value={form.branch} onChange={change('branch')}>{BRANCHES.map((x) => <option key={x}>{x}</option>)}</select></label><label>Semester<select value={form.semester} onChange={change('semester')}>{SEMESTERS.map((x) => <option key={x}>{x}</option>)}</select></label></div>}
      <button className="button button-full" disabled={busy}>{busy ? 'Please wait…' : isRegister ? 'Create account ↗' : 'Sign in ↗'}</button>
      <p className="account-switch">{isRegister ? 'Already have an account?' : 'New to BookSwap?'} <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create an account'}</Link></p>
    </form>
  </div>;
}
