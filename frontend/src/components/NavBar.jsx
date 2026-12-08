import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NavBar = () => {
  const { token, role, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        MediSlot Clinic
      </Link>
      <div className="navbar-links">
        {!token && <Link to="/">Login</Link>}
        {token && (
          <>
            <Link to="/book">Book Appointment</Link>
            <Link to="/my-appointments">My Appointments</Link>
            {role === 'doctor' && <Link to="/doctor">Doctor Panel</Link>}
            <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
              {user?.name} ({role})
            </span>
            <button type="button" className="btn btn-secondary" onClick={handleLogout}>
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default NavBar;
