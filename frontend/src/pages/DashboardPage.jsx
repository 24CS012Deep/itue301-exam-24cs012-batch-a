import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarPlus, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import LoadingSkeleton from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const DashboardPage = () => {
  const { user, token } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const res = await fetch(`${API_URL}/appointments/my`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (res.ok) setAppointments(data.appointments || []);
      } finally {
        setLoading(false);
      }
    };
    fetchAppointments();
  }, [token]);

  const upcoming = appointments.filter((a) =>
    ['booked', 'checked-in', 'in-consultation'].includes(a.status)
  );
  const completed = appointments.filter((a) => a.status === 'completed');
  const cancelled = appointments.filter((a) => a.status === 'cancelled');

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-heading">Good day, {user?.name || 'Patient'}</h2>
          <p className="page-subtitle">Here is a summary of your clinic appointments and upcoming visits.</p>
        </div>
        <Link to="/book" className="btn btn-primary">
          <CalendarPlus size={16} /> Quick Book Appointment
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

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
        <h3 style={{ fontSize: '1.05rem', fontWeight: 600 }}>Recent Activity</h3>
        <Link to="/my-appointments" style={{ fontSize: '0.85rem', color: 'var(--accent)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
          View all <ArrowRight size={14} />
        </Link>
      </div>

      {loading ? (
        <LoadingSkeleton count={2} />
      ) : appointments.length === 0 ? (
        <EmptyState
          title="No appointments yet"
          description="Book your first in-person or video consultation."
          action={
            <Link to="/book" className="btn btn-primary">
              Book Appointment
            </Link>
          }
        />
      ) : (
        <div className="appointment-list">
          {appointments.slice(0, 3).map((appt) => (
            <div key={appt._id} className="appointment-card">
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)' }}>
                    {appt.appointmentNo}
                  </span>
                  <StatusBadge status={appt.status} />
                </div>
                <div style={{ fontWeight: 600 }}>{appt.doctorId?.name || 'Doctor'}</div>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  {new Date(appt.date).toLocaleDateString('en-GB')} · {appt.timeSlot} · {appt.visitType}
                </div>
              </div>
              <div style={{ fontWeight: 700 }}>₹{appt.fee}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
