import { Navigate, Route, Routes } from 'react-router-dom';
import { HOME, useAuth } from './AuthContext.jsx';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import ChangePassword from './pages/ChangePassword.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import AdminUsers from './pages/AdminUsers.jsx';
import AdminStores from './pages/AdminStores.jsx';
import UserStores from './pages/UserStores.jsx';
import OwnerDashboard from './pages/OwnerDashboard.jsx';

// Only logged in users (and only the right roles) can open a page
function Protected({ roles, children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="center">Loading...</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={HOME[user.role]} replace />;
  return <Layout>{children}</Layout>;
}

function Fallback() {
  const { user, loading } = useAuth();
  if (loading) return <p className="center">Loading...</p>;
  return <Navigate to={user ? HOME[user.role] : '/login'} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      <Route path="/admin" element={<Protected roles={['ADMIN']}><AdminDashboard /></Protected>} />
      <Route path="/admin/users" element={<Protected roles={['ADMIN']}><AdminUsers /></Protected>} />
      <Route path="/admin/stores" element={<Protected roles={['ADMIN']}><AdminStores /></Protected>} />

      <Route path="/stores" element={<Protected roles={['USER']}><UserStores /></Protected>} />
      <Route path="/owner" element={<Protected roles={['OWNER']}><OwnerDashboard /></Protected>} />

      <Route path="/password" element={<Protected><ChangePassword /></Protected>} />
      <Route path="*" element={<Fallback />} />
    </Routes>
  );
}
