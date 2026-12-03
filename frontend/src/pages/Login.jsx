import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { HOME, useAuth } from '../AuthContext.jsx';
import Field from '../components/Field.jsx';

export default function Login() {
  const { user, login } = useAuth();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={HOME[user.role]} replace />;

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await login(form.email, form.password);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <form className="card auth" onSubmit={submit}>
      <h2>Log in</h2>
      {location.state?.message && <p className="success">{location.state.message}</p>}
      {error && <p className="error">{error}</p>}
      <Field label="Email">
        <input type="email" value={form.email} onChange={set('email')} required />
      </Field>
      <Field label="Password">
        <input type="password" value={form.password} onChange={set('password')} required />
      </Field>
      <button className="btn" disabled={busy}>{busy ? 'Logging in...' : 'Log in'}</button>
      <p>New user? <Link to="/signup">Create an account</Link></p>
    </form>
  );
}
