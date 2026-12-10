import { useEffect, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { getShelf } from '../api/shelvesApi';
import { getRole, homeFor } from '../utils/roles';
import Loader from './Loader';
import ErrorBox from './ErrorBox';
import NotFound from './NotFound';

// Redirects when the shelf's userId is not the session id.
// allowPublic: public shelves may be viewed by anyone (read-only).
export default function OwnerRoute({ allowPublic = false, children }) {
  const { id } = useParams();
  const session = useSelector((s) => s.user.session);
  const [state, setState] = useState({ loading: true, shelf: null, error: null, missing: false });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let alive = true;
    setState({ loading: true, shelf: null, error: null, missing: false });
    getShelf(id)
      .then((shelf) => alive && setState({ loading: false, shelf, error: null, missing: false }))
      .catch((err) => alive && setState({ loading: false, shelf: null, error: err.status === 404 ? null : err.message, missing: err.status === 404 }));
    return () => { alive = false; };
  }, [id, attempt]);

  if (state.loading) return <Loader />;
  if (state.missing) return <NotFound what="shelf" />;
  if (state.error) return <ErrorBox message={state.error} onRetry={() => setAttempt((a) => a + 1)} />;

  const isOwner = session && Number(state.shelf.userId) === Number(session.id);
  if (isOwner || (allowPublic && state.shelf.isPublic)) return children;
  const role = getRole(session);
  return <Navigate to={role === 'guest' ? '/login' : homeFor(role)} replace />;
}
