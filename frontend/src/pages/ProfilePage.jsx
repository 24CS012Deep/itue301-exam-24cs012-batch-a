import { useNavigate } from 'react-router-dom';
import { LogOut, User, Mail, Phone, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ProfilePage = () => {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div style={{ maxWidth: '580px' }}>
      <div className="page-header">
        <div>
          <h2 className="page-heading">Account Profile</h2>
          <p className="page-subtitle">Your personal details and active MediSlot role.</p>
        </div>
      </div>

      <div className="surface-card">
        <div className="summary-row">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)' }}>
            <User size={16} /> Full Name
          </span>
          <span style={{ fontWeight: 600 }}>{user?.name || '—'}</span>
        </div>

        <div className="summary-row">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)' }}>
            <Mail size={16} /> Email
          </span>
          <span style={{ fontWeight: 500 }}>{user?.email || '—'}</span>
        </div>

        <div className="summary-row">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)' }}>
            <Phone size={16} /> Phone
          </span>
          <span style={{ fontWeight: 500 }}>{user?.phone || '—'}</span>
        </div>

        <div className="summary-row">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)' }}>
            <Shield size={16} /> Account Role
          </span>
          <span style={{ fontWeight: 600, textTransform: 'capitalize', color: 'var(--primary)' }}>
            {role || '—'}
          </span>
        </div>

        <div style={{ marginTop: '1.35rem' }}>
          <button type="button" className="btn btn-danger-outline" onClick={handleLogout}>
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
