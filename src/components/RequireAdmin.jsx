/** Route guard that redirects non-admin users to login. */

import { Navigate, useLocation } from 'react-router-dom';
import { useUser } from '../context/UserContext';

const RequireAdmin = ({ children }) => {
  const { user } = useUser();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default RequireAdmin;
