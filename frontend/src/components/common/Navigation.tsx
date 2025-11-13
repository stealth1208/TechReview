import { Link } from 'react-router-dom';
import { useAppSelector } from '../../hooks/useAppSelector';
import '../../styles/Navigation.css';

export default function Navigation() {
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);

  return (
    <nav className="navigation">
      <div className="nav-container">
        <Link to="/" className="logo">
          <span className="logo-icon">📝</span>
          <span className="logo-text">TechAssess</span>
        </Link>

        <div className="nav-links">
          <Link to="/" className="nav-link">
            Home
          </Link>

          {isAuthenticated ? (
            <>
              <Link to="/dashboard" className="nav-link">
                Dashboard
              </Link>
              <div className="user-menu">
                <span className="user-name">
                  {user?.firstName || 'User'}
                </span>
                <button className="logout-button">Logout</button>
              </div>
            </>
          ) : (
            <Link to="/login" className="nav-link login-button">
              Sign In
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
