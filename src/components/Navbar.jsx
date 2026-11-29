import { NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../features/auth/authSlice';

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  if (!isAuthenticated) return null;

  return (
    <header className="header">
      <div className="header-brand">
        <NavLink to="/" className="brand-title">
          <h1>JobTrack</h1>
        </NavLink>
        <p>Online Job Application Tracker</p>
      </div>

      <nav className="header-nav">
        <NavLink
          to="/"
          className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          end
        >
          Dashboard
        </NavLink>
        <NavLink
          to="/jobs"
          className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
        >
          Find Vacancies
        </NavLink>
        <NavLink
          to="/profile"
          className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
        >
          Profile
        </NavLink>
      </nav>

      <div className="header-user">
        <span className="user-greeting">
          👤 {user?.name || user?.email || 'User'}
        </span>
        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </header>
  );
}
