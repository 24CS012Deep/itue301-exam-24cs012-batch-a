import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  LayoutDashboard,
  CalendarPlus,
  CalendarCheck,
  Stethoscope,
  FileBarChart2,
  User,
  LogOut,
  Bell,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const PAGE_TITLES = {
  '/dashboard': 'Overview',
  '/book': 'Book Appointment',
  '/my-appointments': 'My Appointments',
  '/reports': 'Reports',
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
  const [collapsed, setCollapsed] = useState(false);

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
    { to: '/reports', label: 'Reports', icon: FileBarChart2 },
    { to: '/profile', label: 'Profile', icon: User },
  ];

  const doctorLinks = [
    { to: '/doctor', label: 'Doctor Panel', icon: Stethoscope },
    { to: '/reports', label: 'Reports', icon: FileBarChart2 },
    { to: '/profile', label: 'Profile', icon: User },
  ];

  const navItems = role === 'doctor' ? doctorLinks : patientLinks;
  const pageTitle = PAGE_TITLES[location.pathname] || 'MediSlot';

  return (
    <div className={`app-shell ${collapsed ? 'sidebar-collapsed' : ''}`}>
      <div
        className={`sidebar-backdrop ${mobileOpen ? 'open' : ''}`}
        onClick={() => setMobileOpen(false)}
      />

      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="sidebar-brand" style={{ justifyContent: 'space-between' }}>
          <Link
            to={role === 'doctor' ? '/doctor' : '/dashboard'}
            style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}
            title="MediSlot"
          >
            <div className="brand-mark">
              <Activity size={18} />
            </div>
            <span className="brand-text">MediSlot</span>
          </Link>

          <button
            type="button"
            className="sidebar-collapse-btn"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
          </button>

          <button
            type="button"
            className="icon-btn mobile-menu-btn"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {navItems.map(({ to, label, icon: Icon }) => {
            const isActive = location.pathname === to;
            return (
              <Link
                key={to}
                to={to}
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setMobileOpen(false)}
                title={collapsed ? label : undefined}
              >
                <Icon size={18} style={{ flexShrink: 0 }} />
                <span className="nav-label">{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <Link
            to="/profile"
            className="sidebar-user-box"
            onClick={() => setMobileOpen(false)}
            title={user?.name || 'Profile'}
          >
            <span className="avatar-circle" style={{ flexShrink: 0 }}>
              {getInitials(user?.name)}
            </span>
            <div className="sidebar-user-meta" style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  color: 'var(--text-main)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {user?.name || 'User'}
              </div>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                {role || 'patient'}
              </div>
            </div>
          </Link>

          <button
            type="button"
            className="nav-item nav-item-danger"
            onClick={handleLogout}
            title={collapsed ? 'Logout' : undefined}
          >
            <LogOut size={18} style={{ flexShrink: 0 }} />
            <span className="nav-label">Logout</span>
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
            <Link
              to="/my-appointments"
              className="icon-btn"
              aria-label="View appointments"
              title="Appointments"
            >
              <Bell size={17} />
            </Link>
            <Link to="/profile" className="user-chip" title="Account Profile">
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
