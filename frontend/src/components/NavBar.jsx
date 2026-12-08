import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  LayoutDashboard,
  CalendarPlus,
  CalendarCheck,
  Stethoscope,
  User,
  LogOut,
  Bell,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const PAGE_TITLES = {
  '/dashboard': 'Overview',
  '/book': 'Book Appointment',
  '/my-appointments': 'My Appointments',
  '/doctor': 'Doctor Workspace',
  '/profile': 'Profile',
};

const getInitials = (name = '') => {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return (parts[0]?.[0] || 'U').toUpperCase();
};

const NavBar = ({ children }) => {
  const { token, role, user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!token) {
    return <>{children}</>;
  }

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const patientLinks = [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/book', label: 'Book Appointment', icon: CalendarPlus },
    { to: '/my-appointments', label: 'My Appointments', icon: CalendarCheck },
    { to: '/profile', label: 'Profile', icon: User },
  ];

  const doctorLinks = [
    { to: '/doctor', label: 'Doctor Panel', icon: Stethoscope },
    { to: '/profile', label: 'Profile', icon: User },
  ];

  const navItems = role === 'doctor' ? doctorLinks : patientLinks;
  const pageTitle = PAGE_TITLES[location.pathname] || 'MediSlot';

  return (
    <div className="app-shell">
      <div
        className={`sidebar-backdrop ${mobileOpen ? 'open' : ''}`}
        onClick={() => setMobileOpen(false)}
      />

      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="sidebar-brand" style={{ justifyContent: 'space-between' }}>
          <Link to={role === 'doctor' ? '/doctor' : '/dashboard'} style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <div className="brand-mark">
              <Activity size={18} />
            </div>
            <span className="brand-text">MediSlot</span>
          </Link>
          <button
            type="button"
            className="icon-btn mobile-menu-btn"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {navItems.map(({ to, label, icon: Icon }) => {
            const isActive = location.pathname === to;
            return (
              <Link
                key={to}
                to={to}
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setMobileOpen(false)}
              >
                <Icon size={18} />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button type="button" className="nav-item nav-item-danger" onClick={handleLogout}>
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="icon-btn mobile-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={18} />
            </button>
            <h1 className="topbar-title">{pageTitle}</h1>
          </div>

          <div className="topbar-right">
            <Link to="/my-appointments" className="icon-btn" aria-label="Notifications">
              <Bell size={17} />
            </Link>
            <Link to="/profile" className="user-chip">
              <span className="avatar-circle">{getInitials(user?.name)}</span>
              <span>{user?.name || 'User'}</span>
            </Link>
          </div>
        </header>

        <main className="page-content">{children}</main>
      </div>
    </div>
  );
};

export default NavBar;
