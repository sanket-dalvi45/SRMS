import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/admin/stats').then(setStats).catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!stats) return <p>Loading...</p>;

  return (
    <>
      <h2>Dashboard</h2>
      <div className="cards">
        <div className="card stat"><h3>{stats.users}</h3><p>Total users</p></div>
        <div className="card stat"><h3>{stats.stores}</h3><p>Total stores</p></div>
        <div className="card stat"><h3>{stats.ratings}</h3><p>Total ratings</p></div>
      </div>
    </>
  );
}
