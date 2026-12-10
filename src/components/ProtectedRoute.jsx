import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { getRole, homeFor } from '../utils/roles';

// Client-side only: hides pages from the UI, it is not real security.
// allow: roles that may see the page. guestOnly: for /login and /register.
export default function ProtectedRoute({ allow, guestOnly = false, children }) {
  const session = useSelector((s) => s.user.session);
  const role = getRole(session);
  const location = useLocation();

  if (guestOnly) return role === 'guest' ? children : <Navigate to={homeFor(role)} replace />;
  if (role === 'guest' && !allow.includes('guest')) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  if (!allow.includes(role)) return <Navigate to={homeFor(role)} replace />;
  return children;
}
