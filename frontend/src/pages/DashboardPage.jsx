import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarPlus, ChevronRight } from 'lucide-react';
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

const DashboardPage = () => {
  const { user, token } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [apptRes, docRes] = await Promise.all([
          fetch(`${API_URL}/appointments/my`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${API_URL}/doctors`),
        ]);
        const apptData = await apptRes.json();
        const docData = await docRes.json();
        if (apptRes.ok) setAppointments(apptData.appointments || []);
        if (docRes.ok) setDoctors(docData.doctors || []);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [token]);

  const upcoming = appointments.filter((a) =>
    ['booked', 'checked-in', 'in-consultation'].includes(a.status)
  );
  const completed = appointments.filter((a) => a.status === 'completed');
  const cancelled = appointments.filter((a) => a.status === 'cancelled');

  const highlightedDates = appointments
    .filter((a) => a.status !== 'cancelled')
    .map((a) => new Date(a.date).toISOString().slice(0, 10));

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-heading">Good day, {user?.name || 'Patient'}</h2>
          <p className="page-subtitle">Manage your calendar, specialists, and upcoming clinic visits.</p>
        </div>
        <Link to="/book" className="btn btn-primary">
          <CalendarPlus size={16} /> Book Appointment
        </Link>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Appointments</div>
          <div className="stat-value">{appointments.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Upcoming</div>
          <div className="stat-value" style={{ color: 'var(--accent)' }}>{upcoming.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Completed</div>
          <div className="stat-value" style={{ color: 'var(--success)' }}>{completed.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Cancelled</div>
          <div className="stat-value" style={{ color: 'var(--text-secondary)' }}>{cancelled.length}</div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
          <div className="surface-card">
            <h3 style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: '1rem' }}>Calendar</h3>
            <MiniCalendar
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              highlightedDates={highlightedDates}
            />
          </div>

          <div className="surface-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 600 }}>Upcoming Appointments</h3>
              <Link to="/my-appointments" style={{ fontSize: '0.84rem', color: 'var(--accent)', fontWeight: 600 }}>
                See all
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
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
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
                        padding: '0.75rem',
                        borderRadius: '12px',
                        border: '1px solid var(--border)',
                        background: 'var(--surface)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                        <div className="date-tile">
                          <div className="date-tile-month">{monthLabel}</div>
                          <div className="date-tile-day">{dayNum}</div>
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                            {appt.timeSlot} · {appt.doctorId?.name || 'Doctor'}
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.2rem' }}>
                            <StatusBadge status={appt.status} />
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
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

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
          <div className="surface-card">
            <h3 style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: '1rem' }}>Specialists</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {doctors.map((doc) => (
                <div
                  key={doc._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    padding: '0.75rem',
                    borderRadius: '12px',
                    border: '1px solid var(--border)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div
                      className="avatar-circle"
                      style={{ width: '40px', height: '40px', backgroundColor: doc.isAvailable ? 'var(--primary)' : '#94A3B8' }}
                    >
                      {getInitials(doc.name)}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{doc.name}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {doc.specialization} · ₹{doc.consultationFee}
                      </div>
                    </div>
                  </div>
                  <Link
                    to="/book"
                    style={{
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      color: doc.isAvailable ? 'var(--accent)' : 'var(--text-secondary)',
                      pointerEvents: doc.isAvailable ? 'auto' : 'none',
                    }}
                  >
                    {doc.isAvailable ? 'Book' : 'Offline'}
                  </Link>
                </div>
              ))}
            </div>
          </div>

          <div className="surface-card">
            <h3 style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: '0.45rem' }}>Quick Book</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
              Selected date: <strong>{selectedDate}</strong>
            </p>
            <Link
              to={`/book?date=${selectedDate}`}
              className="btn"
              style={{ width: '100%', backgroundColor: 'var(--success)', color: '#ffffff' }}
            >
              Book for {selectedDate}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
