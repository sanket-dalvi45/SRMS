import { useState } from 'react';
import { api } from '../api.js';
import { validate } from '../validators.js';
import Field from '../components/Field.jsx';

export default function ChangePassword() {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setMessage('');
    const found = {};
    const pw = validate({ password: form.newPassword }, ['password']);
    if (pw.password) found.newPassword = pw.password;
    if (!form.currentPassword) found.currentPassword = 'Enter your current password';
    setErrors(found);
    if (Object.keys(found).length) return;
    try {
      await api.put('/auth/password', form);
      setMessage('Password updated successfully');
      setForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      setErrors(err.errors && Object.keys(err.errors).length ? err.errors : { currentPassword: err.message });
    }
  };

  return (
    <form className="card auth" onSubmit={submit} noValidate>
      <h2>Change password</h2>
      {message && <p className="success">{message}</p>}
      <Field label="Current password" error={errors.currentPassword}>
        <input type="password" value={form.currentPassword} onChange={set('currentPassword')} />
      </Field>
      <Field label="New password (8-16 characters, 1 uppercase, 1 special)" error={errors.newPassword}>
        <input type="password" value={form.newPassword} onChange={set('newPassword')} />
      </Field>
      <button className="btn">Update password</button>
    </form>
  );
}
