import { useAuth } from '../auth/AuthContext.jsx';
import { RoleHome } from '../components/RoleHome.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

/** C2: where an Applicant lands after sign-in. */
export function ApplicantHome() {
  const { user } = useAuth();
  useDocumentTitle('Applicant home');
  return (
    <RoleHome
      user={user}
      intro="From here you apply for positions of the published campaign and follow your applications."
    />
  );
}
