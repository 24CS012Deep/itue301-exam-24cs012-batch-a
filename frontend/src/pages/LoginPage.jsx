import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  CalendarCheck,
  Video,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const LoginPage = () => {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const endpoint = isRegister ? `${API_URL}/auth/register` : `${API_URL}/auth/login`;
      const payload = isRegister ? { name, email, password, phone } : { email, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Authentication failed');
        return;
      }

      if (isRegister) {
        setMessage('Account created. You can now sign in.');
        setIsRegister(false);
        setPassword('');
      } else {
        login(data.user, data.token);
        if (data.user.role === 'doctor') {
          navigate('/doctor');
        } else {
          navigate('/my-appointments');
        }
      }
    } catch {
      setError('Unable to connect to the server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      {/* Left Side: Login / Registration Form */}
      <div className="auth-form-side">
        <div className="auth-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '2rem' }}>
            <div className="brand-mark">
              <Activity size={18} />
            </div>
            <span className="brand-text">MediSlot</span>
          </div>

          <h1 style={{ fontSize: '1.55rem', fontWeight: 700, color: 'var(--text-main)', letterSpacing: '-0.02em' }}>
            {isRegister ? 'Create patient account' : 'Welcome back'}
          </h1>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '0.35rem', marginBottom: '1.6rem' }}>
            {isRegister
              ? 'Register to book specialists and manage your clinic visits.'
              : 'Sign in to view your upcoming appointments and consultations.'}
          </p>

          {error && (
            <div className="alert alert-error">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}
          {message && (
            <div className="alert alert-success">
              <CheckCircle2 size={16} />
              <span>{message}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {isRegister && (
              <>
                <div className="form-group">
                  <label className="form-label" htmlFor="name">
                    Full Name
                  </label>
                  <input
                    id="name"
                    className="form-input"
                    type="text"
                    placeholder="Aarav Mehta"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="phone">
                    Phone Number
                  </label>
                  <input
                    id="phone"
                    className="form-input"
                    type="text"
                    placeholder="10-digit mobile number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    pattern="\d{10}"
                    required
                  />
                </div>
              </>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="email">
                Email Address
              </label>
              <input
                id="email"
                className="form-input"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="password">
                Password
              </label>
              <div className="input-with-icon">
                <input
                  id="password"
                  className="form-input"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  style={{ paddingRight: '2.4rem' }}
                />
                <button
                  type="button"
                  className="input-toggle-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ width: '100%', marginTop: '0.5rem', padding: '0.72rem' }}
            >
              {loading ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}
            </button>
          </form>

          <p style={{ marginTop: '1.35rem', fontSize: '0.88rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
            {isRegister ? 'Already have an account?' : 'New to MediSlot?'}{' '}
            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setError('');
                setMessage('');
              }}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--accent)',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '0.88rem',
              }}
            >
              {isRegister ? 'Sign in' : 'Create an account'}
            </button>
          </p>
        </div>
      </div>

      {/* Right Side: Clinic Showcase Panel */}
      <div className="auth-showcase-side">
        <div className="auth-showcase-pattern" />

        <div style={{ position: 'relative', zIndex: 1 }}>
          <span
            style={{
              display: 'inline-block',
              padding: '0.3rem 0.75rem',
              borderRadius: '9999px',
              backgroundColor: 'rgba(255, 255, 255, 0.12)',
              fontSize: '0.78rem',
              fontWeight: 600,
              letterSpacing: '0.03em',
            }}
          >
            MEDISLOT MULTI-SPECIALITY CLINIC
          </span>
        </div>

        <div style={{ position: 'relative', zIndex: 1, maxWidth: '460px' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 700, lineHeight: 1.2, letterSpacing: '-0.03em', marginBottom: '1rem' }}>
            Modern clinic scheduling, without the waiting room.
          </h2>
          <p style={{ fontSize: '0.95rem', color: 'rgba(255, 255, 255, 0.78)', marginBottom: '2rem' }}>
            Book verified specialists in seconds, choose in-person or video consultations, and track your visit status in real time.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div className="auth-feature-card">
              <CalendarCheck size={20} style={{ flexShrink: 0, marginTop: '2px', color: '#5eead4' }} />
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>Zero Double-Booking</div>
                <div style={{ fontSize: '0.82rem', color: 'rgba(255, 255, 255, 0.75)' }}>
                  Real-time slot locking guarantees your time with the doctor.
                </div>
              </div>
            </div>

            <div className="auth-feature-card">
              <Video size={20} style={{ flexShrink: 0, marginTop: '2px', color: '#5eead4' }} />
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>Video Consultations (20% Off)</div>
                <div style={{ fontSize: '0.82rem', color: 'rgba(255, 255, 255, 0.75)' }}>
                  Connect from home with automatic fee calculation before you confirm.
                </div>
              </div>
            </div>

            <div className="auth-feature-card">
              <ShieldCheck size={20} style={{ flexShrink: 0, marginTop: '2px', color: '#5eead4' }} />
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>Live Visit Tracking</div>
                <div style={{ fontSize: '0.82rem', color: 'rgba(255, 255, 255, 0.75)' }}>
                  Follow every step from booked and checked-in to completed.
                </div>
              </div>
            </div>
          </div>
        </div>

        <div style={{ position: 'relative', zIndex: 1, fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.6)' }}>
          MediSlot Healthcare Platform · CSPIT, CHARUSAT
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
