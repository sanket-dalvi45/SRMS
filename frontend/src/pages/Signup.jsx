import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { HOME, useAuth } from '../AuthContext.jsx';
import { api } from '../api.js';
import { validate } from '../validators.js';
import Field from '../components/Field.jsx';

export default function Signup() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', address: '', password: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');

  if (user) return <Navigate to={HOME[user.role]} replace />;

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    const found = validate(form, ['name', 'email', 'address', 'password']);
    setErrors(found);
    if (Object.keys(found).length) return;
    try {
      await api.post('/auth/signup', form);
      navigate('/login', { state: { message: 'Registration successful. Please log in.' } });
    } catch (err) {
      setErrors(err.errors || {});
      setError(err.message);
    }
  };

  return (
    <form className="card auth" onSubmit={submit} noValidate>
      <h2>Sign up</h2>
      {error && <p className="error">{error}</p>}
      <Field label="Name (20-60 characters)" error={errors.name}>
        <input value={form.name} onChange={set('name')} />
      </Field>
      <Field label="Email" error={errors.email}>
        <input type="email" value={form.email} onChange={set('email')} />
      </Field>
      <Field label="Address (max 400 characters)" error={errors.address}>
        <textarea rows="3" value={form.address} onChange={set('address')} />
      </Field>
      <Field label="Password (8-16 characters, 1 uppercase, 1 special)" error={errors.password}>
        <input type="password" value={form.password} onChange={set('password')} />
      </Field>
      <button className="btn">Sign up</button>
      <p>Already registered? <Link to="/login">Log in</Link></p>
    </form>
  );
}
