import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';

export function Header() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const logout = useAuthStore((state) => state.logout);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="site-header">
      <div className="header-container">
        <Link to="/" className="brand-logo" aria-label="Recipe Vault Home">
          <span className="brand-name">Recipe Vault</span>
        </Link>

        <nav className="site-nav" aria-label="Main Navigation">
          <ul className="nav-list">
            <li>
              <NavLink
                to="/"
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
                end
              >
                Catalog
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/recipes/add"
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                + Add Recipe
              </NavLink>
            </li>
            {isAuthenticated && user ? (
              <>
                <li className="nav-user-item">
                  <span className="nav-user-name" aria-label={`Signed in as ${user.name}`}>
                    {user.name}
                  </span>
                </li>
                <li>
                  <button
                    type="button"
                    className="nav-link nav-logout-btn"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </li>
              </>
            ) : (
              <li>
                <NavLink
                  to="/login"
                  className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
                >
                  Login
                </NavLink>
              </li>
            )}
          </ul>
        </nav>
      </div>
    </header>
  );
}
