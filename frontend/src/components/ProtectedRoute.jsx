import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, role }) => {
  const { user, loading } = useAuth();

  if (loading) return null; // Or a loading spinner

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (role) {
    if (role === 'admin' && user.role !== 'admin' && user.role !== 'superadmin') {
      return <Navigate to="/" />;
    }
    if (role === 'superadmin' && user.role !== 'superadmin') {
      return <Navigate to="/" />;
    }
  }

  return children;
};

export default ProtectedRoute;
