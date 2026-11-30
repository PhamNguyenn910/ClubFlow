import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ForbiddenPage } from '../pages/ForbiddenPage.jsx';
import { loginPathFor } from '../utils/returnTo.js';
import { useAuth } from './AuthContext.jsx';

/**
 * Guards the routes inside it.
 *  - Signed out: go to sign-in, which comes back to this address afterwards.
 *  - Signed in with another role: this address stays, with a message. The session is kept.
 */
export function RequireRole({ roles }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to={loginPathFor(location)} replace />;
  if (!roles.includes(user.role)) return <ForbiddenPage roles={roles} />;
  return <Outlet />;
}
