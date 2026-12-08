import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CalendarPlus,
  ChevronRight,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  Search,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import MiniCalendar from '../components/MiniCalendar';
import StatusBadge from '../components/StatusBadge';
import LoadingSkeleton from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const SHORT_MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

const getInitials = (name = '') => {
  const cleaned = name.replace(/^Dr\.\s*/i, '').trim();
  const parts = cleaned.split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return (parts[0]?.[0] || 'D').toUpperCase();
};

const formatDisplayDate = (isoDate) => {
  const d = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const DashboardPage = () => {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpec, setSelectedSpec] = useState('All');
  const [showAllDoctors, setShowAllDoctors] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError('');
      try {
        const [apptRes, docRes] = await Promise.all([
          fetch(`${API_URL}/appointments/my`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${API_URL}/doctors`),
        ]);

        if (apptRes.status === 401) {
          logout();
          navigate('/');
          return;
        }

        const apptData = await apptRes.json();
        const docData = await docRes.json();
        if (!apptRes.ok || !docRes.ok) {
          throw new Error('Failed to load dashboard data');
        }

        setAppointments(apptData.appointments || []);
        setDoctors(docData.doctors || []);
      } catch {
        setError('Unable to load dashboard data. Please refresh and try again.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [token, logout, navigate]);

  const upcoming = appointments.filter((a) =>
    ['booked', 'checked-in', 'in-consultation'].includes(a.status)
  );
  const completed = appointments.filter((a) => a.status === 'completed');
  const cancelled = appointments.filter((a) => a.status === 'cancelled');

  const highlightedDates = appointments
    .filter((a) => a.status !== 'cancelled')
    .map((a) => new Date(a.date).toISOString().slice(0, 10));

  const selectedDateAppointments = appointments.filter(
    (a) => new Date(a.date).toISOString().slice(0, 10) === selectedDate
  );

  const specializations = ['All', ...new Set(doctors.map((d) => d.specialization))];
  const filteredDoctors = doctors.filter((doc) => {
    const matchesSpec = selectedSpec === 'All' || doc.specialization === selectedSpec;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      doc.name.toLowerCase().includes(q) ||
      doc.specialization.toLowerCase().includes(q);
    return matchesSpec && matchesSearch;
  });
  const visibleDoctors = showAllDoctors ? filteredDoctors : filteredDoctors.slice(0, 4);

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const statCards = [
    {
      label: 'Total Appointments',
      sub: 'All recorded visits',
      value: appointments.length,
      icon: Calendar,
      iconBg: '#eef6f6',
      iconColor: 'var(--primary)',
    },
    {
      label: 'Upcoming',
      sub: 'Scheduled & active',
      value: upcoming.length,
      icon: Clock,
      iconBg: 'var(--accent-soft)',
      iconColor: 'var(--accent)',
    },
    {
      label: 'Completed',
      sub: 'Finished consultations',
      value: completed.length,
      icon: CheckCircle2,
      iconBg: 'var(--success-soft)',
      iconColor: 'var(--success)',
    },
    {
      label: 'Cancelled',
      sub: 'Released time slots',
      value: cancelled.length,
      icon: XCircle,
      iconBg: '#f1f5f9',
      iconColor: 'var(--text-secondary)',
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div>
          <p style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--accent)', marginBottom: '0.2rem' }}>
            {todayFormatted}
          </p>
          <h2 className="page-heading">Good day, {user?.name || 'Patient'}</h2>
          <p className="page-subtitle">
            Manage your clinic schedule, specialists, and upcoming consultations.
          </p>
        </div>
        <Link to="/book" className="btn btn-primary">
          <CalendarPlus size={16} /> Book Appointment
        </Link>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {/* Clickable Statistics Cards */}
      <div className="stats-grid">
        {statCards.map(({ label, sub, value, icon: Icon, iconBg, iconColor }) => (
          <button
            key={label}
            type="button"
            className="stat-card-btn"
            onClick={() => navigate('/my-appointments')}
          >
            <div>
              <div className="stat-label">{label}</div>
              <div className="stat-value" style={{ color: 'var(--text-main)' }}>
                {value}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                {sub}
              </div>
            </div>
            <div className="stat-icon-box" style={{ backgroundColor: iconBg, color: iconColor }}>
              <Icon size={20} />
            </div>
          </button>
        ))}
      </div>

      <div className="dashboard-grid">
        {/* Left Column: Calendar + Contextual Date Appointments */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="surface-card">
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.85rem' }}>Calendar</h3>
            <MiniCalendar
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              highlightedDates={highlightedDates}
            />

            <div style={{ marginTop: '1.15rem', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                <span style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--text-main)' }}>
                  Schedule for {formatDisplayDate(selectedDate)}
                </span>
                <Link
                  to={`/book?date=${selectedDate}`}
                  style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--accent)' }}
                >
                  + Book this date
                </Link>
              </div>

              {selectedDateAppointments.length === 0 ? (
                <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
                  No appointments scheduled for this date.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                  {selectedDateAppointments.map((appt) => (
                    <Link
                      key={appt._id}
                      to="/my-appointments"
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '0.6rem 0.75rem',
                        borderRadius: '8px',
                        backgroundColor: 'var(--bg)',
                        border: '1px solid var(--border)',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '0.86rem', fontWeight: 600 }}>
                          {appt.timeSlot} · {appt.doctorId?.name || 'Doctor'}
                        </div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                          {appt.visitType} · {appt.appointmentNo}
                        </div>
                      </div>
                      <StatusBadge status={appt.status} />
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="surface-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Upcoming Appointments</h3>
              <Link to="/my-appointments" style={{ fontSize: '0.82rem', color: 'var(--accent)', fontWeight: 600 }}>
                View all
              </Link>
            </div>

            {loading ? (
              <LoadingSkeleton count={2} />
            ) : upcoming.length === 0 ? (
              <EmptyState
                title="No upcoming visits"
                description="Schedule an in-person or video consultation."
                action={
                  <Link to="/book" className="btn btn-primary">
                    Book Appointment
                  </Link>
                }
              />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                {upcoming.slice(0, 4).map((appt) => {
                  const d = new Date(appt.date);
                  const monthLabel = SHORT_MONTHS[d.getUTCMonth()] || '';
                  const dayNum = String(d.getUTCDate()).padStart(2, '0');
                  return (
                    <Link
                      key={appt._id}
                      to="/my-appointments"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.85rem',
                        padding: '0.7rem 0.85rem',
                        borderRadius: '10px',
                        border: '1px solid var(--border)',
                        background: 'var(--surface)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                        <div className="date-tile">
                          <div className="date-tile-month">{monthLabel}</div>
                          <div className="date-tile-day">{dayNum}</div>
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>
                            {appt.timeSlot} · {appt.doctorId?.name || 'Doctor'}
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginTop: '0.2rem' }}>
                            <StatusBadge status={appt.status} />
                            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                              {appt.visitType}
                            </span>
                          </div>
                        </div>
                      </div>
                      <ChevronRight size={16} color="var(--text-secondary)" />
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Specialists with Search & Filters */}
        <div className="surface-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Specialists</h3>
            {filteredDoctors.length > 4 && (
              <button
                type="button"
                onClick={() => setShowAllDoctors((prev) => !prev)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--accent)',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {showAllDoctors ? 'Show Less' : `View All (${filteredDoctors.length})`}
              </button>
            )}
          </div>

          <div className="input-with-icon">
            <Search
              size={15}
              style={{
                position: 'absolute',
                left: '0.75rem',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-secondary)',
              }}
            />
            <input
              type="text"
              className="form-input"
              placeholder="Search doctor or specialization..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ paddingLeft: '2.2rem', fontSize: '0.85rem' }}
            />
          </div>

          <div className="chip-row">
            {specializations.map((spec) => (
              <button
                key={spec}
                type="button"
                onClick={() => setSelectedSpec(spec)}
                className={`filter-chip ${selectedSpec === spec ? 'active' : ''}`}
              >
                {spec}
              </button>
            ))}
          </div>

          {loading ? (
            <LoadingSkeleton count={3} />
          ) : visibleDoctors.length === 0 ? (
            <EmptyState
              title="No matching specialists"
              description="Try clearing your search or specialization filter."
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {visibleDoctors.map((doc) => (
                <div
                  key={doc._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    padding: '0.75rem 0.85rem',
                    borderRadius: '10px',
                    border: '1px solid var(--border)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
                    <div
                      className="avatar-circle"
                      style={{
                        width: '38px',
                        height: '38px',
                        flexShrink: 0,
                        backgroundColor: doc.isAvailable ? 'var(--primary)' : '#94a3b8',
                      }}
                    >
                      {getInitials(doc.name)}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-main)' }}>
                        {doc.name}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                        {doc.specialization}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem' }}>
                        <span
                          style={{
                            fontSize: '0.72rem',
                            fontWeight: 600,
                            padding: '0.1rem 0.45rem',
                            borderRadius: '9999px',
                            backgroundColor: doc.isAvailable ? 'var(--success-soft)' : '#f1f5f9',
                            color: doc.isAvailable ? 'var(--success)' : 'var(--text-secondary)',
                          }}
                        >
                          {doc.isAvailable ? 'Available' : 'Unavailable'}
                        </span>
                        <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-main)' }}>
                          ₹{doc.consultationFee}
                        </span>
                      </div>
                    </div>
                  </div>

                  <Link
                    to={`/book?date=${selectedDate}`}
                    className={`btn ${doc.isAvailable ? 'btn-outline' : ''}`}
                    style={{
                      padding: '0.38rem 0.72rem',
                      fontSize: '0.8rem',
                      pointerEvents: doc.isAvailable ? 'auto' : 'none',
                      opacity: doc.isAvailable ? 1 : 0.45,
                    }}
                  >
                    Book
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
