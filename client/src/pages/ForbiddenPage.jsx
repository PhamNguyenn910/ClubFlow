import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { homeOf, roleLabel } from '../auth/roles.js';
import { PageHeader } from '../components/PageHeader.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

/** A signed-in user at a screen of another role. The session is kept; the address does not change. */
export function ForbiddenPage({ roles }) {
  const { user } = useAuth();
  useDocumentTitle('Not available to your account');
  const forWhom = roles.map((role) => roleLabel(role)).join(' or ');
  return (
    <>
      <PageHeader title="This screen is not available to your account">
        <p className="lead">
          You are signed in as {user.fullName} ({roleLabel(user.role)}). This screen is for the{' '}
          {forWhom} role.
        </p>
      </PageHeader>
      <div className="button-row">
        <Link className="btn btn-primary" to={homeOf(user.role)}>
          Go to your home
        </Link>
        <Link className="btn" to="/">
          See the campaign
        </Link>
      </div>
    </>
  );
}
