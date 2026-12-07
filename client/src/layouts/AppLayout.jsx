import { useEffect, useRef } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { ROLES } from '../auth/roles.js';

/**
 * The screen an address belongs to. Application Review and the application open in its drawer
 * are one screen: opening or closing the drawer changes the address but not the screen, so the
 * list keeps its place and the review screen moves the focus itself.
 */
const screenOf = (path) => path.replace(/^(\/executive\/applications)\/[^/]+\/?$/, '$1');

/** The frame of every screen: brand, navigation for the signed-in role, account, and the content. */
export function AppLayout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const main = useRef(null);
  const firstScreen = useRef(true);
  const role = user ? ROLES[user.role] : null;
  const screen = screenOf(pathname);

  // A new screen starts at its top, and keyboard and screen-reader users land in its content.
  useEffect(() => {
    if (firstScreen.current) {
      firstScreen.current = false;
      return;
    }
    window.scrollTo(0, 0);
    if (main.current) main.current.focus({ preventScroll: true });
  }, [screen]);

  function handleSignOut() {
    navigate('/'); // leave the protected screen first, so the guard has nothing to redirect
    signOut();
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <Link className="brand" to="/">
          <span className="brand-mark" aria-hidden="true">
            C
          </span>
          <span>ClubFlow</span>
        </Link>
        <nav className="primary-nav" aria-label="Main">
          <NavLink className="nav-link" to="/" end>
            Campaign
          </NavLink>
          {role ? (
            <NavLink className="nav-link" to={role.home} end>
              Home
            </NavLink>
          ) : null}
          {role
            ? role.areas.map((area) => (
                <NavLink className="nav-link" key={area.to} to={area.to}>
                  {area.label}
                </NavLink>
              ))
            : null}
          {user ? null : (
            <NavLink className="nav-link" to="/login">
              Sign in
            </NavLink>
          )}
        </nav>
        {user ? (
          <div className="account">
            <p className="account-name">{user.fullName}</p>
            <p className="account-role">{role ? role.label : user.role}</p>
            <button type="button" className="btn btn-small" onClick={handleSignOut}>
              Sign out
            </button>
          </div>
        ) : null}
      </header>
      <main id="main" className="content" tabIndex={-1} ref={main}>
        <Outlet />
      </main>
    </div>
  );
}
