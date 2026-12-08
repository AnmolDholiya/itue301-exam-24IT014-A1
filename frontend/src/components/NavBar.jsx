import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function NavBar() {
  const { user, token, role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => (location.pathname === path ? 'nav-link active' : 'nav-link');

  return (
    <header className="navbar-wrapper">
      <nav className="navbar">
        <Link to="/" className="navbar-brand">
          <span className="brand-icon">+</span>
          <span>MediSlot</span>
        </Link>

        <div className="navbar-links">
          <Link to="/" className={isActive('/')}>Home</Link>
          <Link to="/book" className={isActive('/book')}>Book Appointment</Link>
          <Link to="/my-appointments" className={isActive('/my-appointments')}>My Appointments</Link>
          <Link to="/doctor" className={isActive('/doctor')}>Doctor Panel</Link>
          {role === 'admin' && (
            <Link to="/admin" className={isActive('/admin')}>Admin Panel</Link>
          )}
        </div>

        <div className="navbar-auth">
          {token ? (
            <>
              <span className="user-pill">{user?.email}</span>
              <button type="button" className="btn-outline" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <span className="guest-pill">Not signed in</span>
          )}
        </div>
      </nav>
    </header>
  );
}

export default NavBar;
