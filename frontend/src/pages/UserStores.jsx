import { useCallback, useEffect, useState } from 'react';
import { api, qs } from '../api.js';
import { useSort } from '../useSort.js';
import DataTable, { showRating } from '../components/DataTable.jsx';

// Select 1-5 and submit / modify
function RateControl({ store, onSaved }) {
  const [value, setValue] = useState(store.my_rating || '');
  const [error, setError] = useState('');

  const save = async () => {
    setError('');
    try {
      await api.put(`/stores/${store.id}/rating`, { rating: Number(value) });
      onSaved();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="row">
      <select value={value} onChange={(e) => setValue(e.target.value)}>
        <option value="">Select</option>
        {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
      </select>
      <button className="btn small" onClick={save} disabled={!value || Number(value) === store.my_rating}>
        {store.my_rating ? 'Modify' : 'Submit'}
      </button>
      {error && <small className="error">{error}</small>}
    </div>
  );
}

export default function UserStores() {
  const [search, setSearch] = useState('');
  const [sort, toggle] = useSort('name');
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    api.get('/stores' + qs({ search, ...sort }))
      .then((d) => { setRows(d.stores); setError(''); })
      .catch((e) => setError(e.message));
  }, [search, sort]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  const columns = [
    { key: 'name', label: 'Store Name', sortable: true },
    { key: 'address', label: 'Address', sortable: true },
    { key: 'rating', label: 'Overall Rating', sortable: true, render: (r) => showRating(r.rating) },
    { key: 'myRating', label: 'Your Rating', sortable: true, render: (r) => (r.my_rating ? `${r.my_rating} ★` : 'Not rated') },
    { key: 'action', label: 'Rate this store', render: (r) => <RateControl store={r} onSaved={load} /> },
  ];

  return (
    <>
      <h2>Stores</h2>
      <div className="filters">
        <input placeholder="Search by store name or address" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      {error && <p className="error">{error}</p>}
      <DataTable columns={columns} rows={rows} {...sort} onSort={toggle} />
    </>
  );
}
