import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { BRANCHES, SEMESTERS } from '../constants';
import { Notice, PageHeading } from '../components/UI';

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({ name: user.name, branch: user.branch, semester: String(user.semester) });
  const [error, setError] = useState(''); const [saved, setSaved] = useState(false);
  const change = (key) => (event) => { setSaved(false); setForm((value) => ({ ...value, [key]: event.target.value })); };
  const submit = async (event) => { event.preventDefault(); setError(''); setSaved(false); try { await updateProfile({ ...form, semester: Number(form.semester) }); setSaved(true); } catch (err) { setError(err.message); } };
  return <><PageHeading eyebrow="YOUR CAMPUS DETAILS" title="Your profile." /><div className="profile-layout"><div className="profile-card"><div className="profile-avatar">{user.name.slice(0, 1).toUpperCase()}</div><h2>{user.name}</h2><p>{user.email}</p><span className="profile-role">{user.role}</span><div className="profile-split"><div><span>BRANCH</span><b>{user.branch}</b></div><div><span>SEMESTER</span><b>{user.semester}</b></div></div></div>
    <form className="form-card profile-form" onSubmit={submit}><span className="eyebrow">KEEP IT CURRENT</span><h2>Profile details</h2><p className="muted-copy">Your branch and semester help us find the right books for you.</p><Notice error={error} success={saved ? 'Your profile has been updated.' : ''} /><label>Your name<input required minLength={2} maxLength={60} value={form.name} onChange={change('name')} /></label><label>Campus email<input value={user.email} disabled /></label><div className="form-row"><label>Branch<select value={form.branch} onChange={change('branch')}>{BRANCHES.map((x) => <option key={x}>{x}</option>)}</select></label><label>Semester<select value={form.semester} onChange={change('semester')}>{SEMESTERS.map((x) => <option key={x}>{x}</option>)}</select></label></div><button className="button">Save changes ↗</button></form></div></>;
}
