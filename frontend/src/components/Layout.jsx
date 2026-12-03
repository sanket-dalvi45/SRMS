import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

const LINKS = {
  ADMIN: [['/admin', 'Dashboard'], ['/admin/users', 'Users'], ['/admin/stores', 'Stores']],
  USER: [['/stores', 'Stores']],
  OWNER: [['/owner', 'Dashboard']],
};
const ROLE_NAME = { ADMIN: 'Administrator', USER: 'User', OWNER: 'Store Owner' };

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  return (
    <>
      <header className="nav">
        <strong>Store Ratings</strong>
        <nav>
          {LINKS[user.role].map(([to, label]) => (
            <NavLink key={to} to={to} end>{label}</NavLink>
          ))}
          <NavLink to="/password">Change Password</NavLink>
        </nav>
        <div className="nav-right">
          <span>{user.name} ({ROLE_NAME[user.role]})</span>
          <button className="btn small" onClick={logout}>Log out</button>
        </div>
      </header>
      <main className="container">{children}</main>
    </>
  );
}
