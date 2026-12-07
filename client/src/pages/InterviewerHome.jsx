import { useAuth } from '../auth/AuthContext.jsx';
import { RoleHome } from '../components/RoleHome.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

/** C2: where an Interviewer lands after sign-in. */
export function InterviewerHome() {
  const { user } = useAuth();
  useDocumentTitle('Interviewer home');
  return (
    <RoleHome
      user={user}
      intro="From here you see the interviews assigned to you and record your assessments."
    />
  );
}
