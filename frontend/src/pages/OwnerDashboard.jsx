import { useEffect, useState } from 'react';
import { api, qs } from '../api.js';
import { useSort } from '../useSort.js';
import DataTable, { showRating } from '../components/DataTable.jsx';

export default function OwnerDashboard() {
  const [sort, toggle] = useSort('date');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/owner/dashboard' + qs(sort)).then(setData).catch((e) => setError(e.message));
  }, [sort]);

  if (error) return <p className="error">{error}</p>;
  if (!data) return <p>Loading...</p>;
  if (!data.store) return <p>No store is assigned to your account yet. Please contact the administrator.</p>;

  const columns = [
    { key: 'name', label: 'User', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'rating', label: 'Rating', sortable: true, render: (r) => `${r.rating} ★` },
    { key: 'date', label: 'Date', sortable: true, render: (r) => new Date(r.date).toLocaleDateString() },
  ];

  return (
    <>
      <h2>{data.store.name}</h2>
      <p>{data.store.address}</p>
      <div className="cards">
        <div className="card stat"><h3>{showRating(data.average)}</h3><p>Average rating</p></div>
        <div className="card stat"><h3>{data.total}</h3><p>Total ratings</p></div>
      </div>
      <h3>Users who rated your store</h3>
      <DataTable columns={columns} rows={data.ratings} {...sort} onSort={toggle} />
    </>
  );
}
