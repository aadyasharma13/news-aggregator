import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-logo">
          <span className="navbar-logo-mark">NF</span>
          Newsfeed
        </Link>
        <div className="navbar-links">
          <Link to="/" className={`nav-link ${pathname === '/' ? 'active' : ''}`}>Feed</Link>
          {user ? (
            <>
              <Link to="/bookmarks" className={`nav-link ${pathname === '/bookmarks' ? 'active' : ''}`}>Bookmarks</Link>
              <Link to="/subscriptions" className={`nav-link ${pathname === '/subscriptions' ? 'active' : ''}`}>Topics</Link>
              <button onClick={logout} className="nav-link" style={{ border: 'none', fontSize: '0.875rem' }}>Sign out</button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">Sign in</Link>
              <Link to="/register" className="nav-link-primary">Get started</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
