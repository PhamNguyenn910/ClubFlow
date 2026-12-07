import { useAuth } from '../auth/AuthContext.jsx';
import { RoleHome } from '../components/RoleHome.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

/** C2: where an Executive lands after sign-in. */
export function ExecutiveHome() {
  const { user } = useAuth();
  useDocumentTitle('Executive home');
  return (
    <RoleHome
      user={user}
      intro="From here you manage the club's recruitment campaign, from its publication to the final results."
    />
  );
}
