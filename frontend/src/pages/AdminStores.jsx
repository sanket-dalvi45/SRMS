import { useCallback, useEffect, useState } from 'react';
import { api, qs } from '../api.js';
import { validate } from '../validators.js';
import { useSort } from '../useSort.js';
import DataTable, { showRating } from '../components/DataTable.jsx';
import Field from '../components/Field.jsx';

const EMPTY = { name: '', email: '', address: '', ownerEmail: '' };

function AddStoreForm({ onAdded }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    const found = validate(form, ['name', 'email', 'address']);
    setErrors(found);
    if (Object.keys(found).length) return;
    try {
      await api.post('/admin/stores', form);
      setForm(EMPTY);
      onAdded();
    } catch (err) {
      setErrors(err.errors || {});
      setError(err.message);
    }
  };

  return (
    <form className="card form-grid" onSubmit={submit} noValidate>
      <h3>Add store</h3>
      {error && <p className="error">{error}</p>}
      <Field label="Store name (20-60 characters)" error={errors.name}>
        <input value={form.name} onChange={set('name')} />
      </Field>
      <Field label="Store email" error={errors.email}>
        <input type="email" value={form.email} onChange={set('email')} />
      </Field>
      <Field label="Owner email (optional, must be a Store Owner user)" error={errors.ownerEmail}>
        <input type="email" value={form.ownerEmail} onChange={set('ownerEmail')} />
      </Field>
      <Field label="Address (max 400 characters)" error={errors.address}>
        <textarea rows="2" value={form.address} onChange={set('address')} />
      </Field>
      <button className="btn">Add store</button>
    </form>
  );
}

export default function AdminStores() {
  const [filters, setFilters] = useState({ name: '', email: '', address: '' });
  const [sort, toggle] = useSort('name');
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);

  const load = useCallback(() => {
    api.get('/admin/stores' + qs({ ...filters, ...sort }))
      .then((d) => { setRows(d.stores); setError(''); })
      .catch((e) => setError(e.message));
  }, [filters, sort]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  const setFilter = (k) => (e) => setFilters({ ...filters, [k]: e.target.value });

  const columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'address', label: 'Address', sortable: true },
    { key: 'rating', label: 'Rating', sortable: true, render: (r) => showRating(r.rating) },
  ];

  return (
    <>
      <div className="row between">
        <h2>Stores</h2>
        <button className="btn" onClick={() => setShowForm(!showForm)}>{showForm ? 'Close' : 'Add store'}</button>
      </div>

      {showForm && <AddStoreForm onAdded={() => { setShowForm(false); load(); }} />}

      <div className="filters">
        <input placeholder="Filter by name" value={filters.name} onChange={setFilter('name')} />
        <input placeholder="Filter by email" value={filters.email} onChange={setFilter('email')} />
        <input placeholder="Filter by address" value={filters.address} onChange={setFilter('address')} />
      </div>

      {error && <p className="error">{error}</p>}
      <DataTable columns={columns} rows={rows} {...sort} onSort={toggle} />
    </>
  );
}
