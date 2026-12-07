import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { homeOf } from '../auth/roles.js';
import { PageHeader } from '../components/PageHeader.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

/** Any address that is not a screen of the app. */
export function NotFoundPage() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  useDocumentTitle('Page not found');
  return (
    <>
      <PageHeader title="Page not found">
        <p className="lead">
          There is no screen at <code>{pathname}</code>.
        </p>
      </PageHeader>
      <div className="button-row">
        <Link className="btn btn-primary" to="/">
          See the campaign
        </Link>
        {user ? (
          <Link className="btn" to={homeOf(user.role)}>
            Go to your home
          </Link>
        ) : (
          <Link className="btn" to="/login">
            Sign in
          </Link>
        )}
      </div>
    </>
  );
}
