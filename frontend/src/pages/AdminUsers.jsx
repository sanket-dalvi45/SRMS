import { useCallback, useEffect, useState } from 'react';
import { api, qs } from '../api.js';
import { validate } from '../validators.js';
import { useSort } from '../useSort.js';
import DataTable, { showRating } from '../components/DataTable.jsx';
import Field from '../components/Field.jsx';

const ROLE_NAME = { ADMIN: 'Admin', USER: 'Normal User', OWNER: 'Store Owner' };
const EMPTY = { name: '', email: '', address: '', password: '', role: 'USER' };

function AddUserForm({ onAdded }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    const found = validate(form, ['name', 'email', 'address', 'password']);
    setErrors(found);
    if (Object.keys(found).length) return;
    try {
      await api.post('/admin/users', form);
      setForm(EMPTY);
      onAdded();
    } catch (err) {
      setErrors(err.errors || {});
      setError(err.message);
    }
  };

  return (
    <form className="card form-grid" onSubmit={submit} noValidate>
      <h3>Add user</h3>
      {error && <p className="error">{error}</p>}
      <Field label="Name (20-60 characters)" error={errors.name}>
        <input value={form.name} onChange={set('name')} />
      </Field>
      <Field label="Email" error={errors.email}>
        <input type="email" value={form.email} onChange={set('email')} />
      </Field>
      <Field label="Password" error={errors.password}>
        <input type="password" value={form.password} onChange={set('password')} />
      </Field>
      <Field label="Role" error={errors.role}>
        <select value={form.role} onChange={set('role')}>
          <option value="USER">Normal User</option>
          <option value="ADMIN">Admin</option>
          <option value="OWNER">Store Owner</option>
        </select>
      </Field>
      <Field label="Address (max 400 characters)" error={errors.address}>
        <textarea rows="2" value={form.address} onChange={set('address')} />
      </Field>
      <button className="btn">Add user</button>
    </form>
  );
}

export default function AdminUsers() {
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [sort, toggle] = useSort('name');
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState(null);

  const load = useCallback(() => {
    api.get('/admin/users' + qs({ ...filters, ...sort }))
      .then((d) => { setRows(d.users); setError(''); })
      .catch((e) => setError(e.message));
  }, [filters, sort]);

  // small delay so we don't call the API on every keystroke
  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  const setFilter = (k) => (e) => setFilters({ ...filters, [k]: e.target.value });

  const columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'address', label: 'Address', sortable: true },
    { key: 'role', label: 'Role', sortable: true, render: (r) => ROLE_NAME[r.role] },
    { key: 'rating', label: 'Rating (owners)', sortable: true, render: (r) => (r.role === 'OWNER' ? showRating(r.rating) : '-') },
  ];

  return (
    <>
      <div className="row between">
        <h2>Users</h2>
        <button className="btn" onClick={() => setShowForm(!showForm)}>{showForm ? 'Close' : 'Add user'}</button>
      </div>

      {showForm && <AddUserForm onAdded={() => { setShowForm(false); load(); }} />}

      <div className="filters">
        <input placeholder="Filter by name" value={filters.name} onChange={setFilter('name')} />
        <input placeholder="Filter by email" value={filters.email} onChange={setFilter('email')} />
        <input placeholder="Filter by address" value={filters.address} onChange={setFilter('address')} />
        <select value={filters.role} onChange={setFilter('role')}>
          <option value="">All roles</option>
          <option value="ADMIN">Admin</option>
          <option value="USER">Normal User</option>
          <option value="OWNER">Store Owner</option>
        </select>
      </div>

      {error && <p className="error">{error}</p>}
      <DataTable columns={columns} rows={rows} {...sort} onSort={toggle} onRowClick={setSelected} />

      {selected && (
        <div className="modal-bg" onClick={() => setSelected(null)}>
          <div className="card modal" onClick={(e) => e.stopPropagation()}>
            <h3>User details</h3>
            <p><b>Name:</b> {selected.name}</p>
            <p><b>Email:</b> {selected.email}</p>
            <p><b>Address:</b> {selected.address}</p>
            <p><b>Role:</b> {ROLE_NAME[selected.role]}</p>
            {selected.role === 'OWNER' && <p><b>Store rating:</b> {showRating(selected.rating)}</p>}
            <button className="btn" onClick={() => setSelected(null)}>Close</button>
          </div>
        </div>
      )}
    </>
  );
}
