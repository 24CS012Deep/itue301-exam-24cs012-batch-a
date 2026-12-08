import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AppointmentCard from '../components/AppointmentCard';
import StatusBadge from '../components/StatusBadge';
import LoadingSkeleton from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import ConfirmationModal from '../components/ConfirmationModal';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const MyAppointmentsPage = () => {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [visitTypeFilter, setVisitTypeFilter] = useState('All');
  const [viewMode, setViewMode] = useState('list');
  const [cancelTargetNo, setCancelTargetNo] = useState(null);

  useEffect(() => {
    const fetchAppointments = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`${API_URL}/appointments/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.status === 401) {
          logout();
          navigate('/');
          return;
        }

        if (!res.ok) {
          throw new Error('Failed to load appointments');
        }

        const data = await res.json();
        setAppointments(data.appointments || []);
      } catch {
        setError('Unable to load your appointments. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, [token, logout, navigate]);

  const confirmCancel = async () => {
    if (!cancelTargetNo) return;
    const target = appointments.find((a) => a.appointmentNo === cancelTargetNo);
    setCancelTargetNo(null);
    if (!target) return;

    try {
      const res = await fetch(`${API_URL}/appointments/${target._id}/cancel`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Failed to cancel appointment');
        return;
      }

      setAppointments((prev) =>
        prev.map((item) => (item._id === target._id ? data.appointment : item))
      );
    } catch {
      setError('Unable to cancel appointment. Please try again.');
    }
  };

  const filteredAppointments = appointments.filter(
    (a) =>
      (statusFilter === 'All' || a.status === statusFilter) &&
      (visitTypeFilter === 'All' || a.visitType === visitTypeFilter)
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-heading">My Appointments</h2>
          <p className="page-subtitle">Track upcoming consultations, filter by status, or switch to schedule view.</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <div className="pill-tabs">
            <button
              type="button"
              className={`pill-tab ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
            >
              List View
            </button>
            <button
              type="button"
              className={`pill-tab ${viewMode === 'schedule' ? 'active' : ''}`}
              onClick={() => setViewMode('schedule')}
            >
              Schedule View
            </button>
          </div>

          <Link to="/book" className="btn btn-primary">
            <Plus size={16} /> Book Appointment
          </Link>
        </div>
      </div>

      <div className="filters-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <label htmlFor="status-filter" style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
            Status
          </label>
          <select
            id="status-filter"
            className="form-select"
            style={{ width: 'auto', minWidth: '150px' }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All</option>
            <option value="booked">booked</option>
            <option value="checked-in">checked-in</option>
            <option value="in-consultation">in-consultation</option>
            <option value="completed">completed</option>
            <option value="cancelled">cancelled</option>
          </select>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <label htmlFor="visit-filter" style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
            Visit Type
          </label>
          <select
            id="visit-filter"
            className="form-select"
            style={{ width: 'auto', minWidth: '140px' }}
            value={visitTypeFilter}
            onChange={(e) => setVisitTypeFilter(e.target.value)}
          >
            <option value="All">All</option>
            <option value="in-person">in-person</option>
            <option value="video">video</option>
          </select>
        </div>
      </div>

      {loading && <LoadingSkeleton count={3} />}

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {!loading && !error && filteredAppointments.length === 0 && (
        <EmptyState
          title="No appointments found"
          description="You have no appointments matching the selected filters."
          action={
            <Link to="/book" className="btn btn-primary">
              Book your first visit
            </Link>
          }
        />
      )}

      {!loading && !error && filteredAppointments.length > 0 && viewMode === 'list' && (
        <div className="appointment-list">
          {filteredAppointments.map((appt) => (
            <AppointmentCard
              key={appt._id || appt.appointmentNo}
              appointmentNo={appt.appointmentNo}
              doctorName={appt.doctorId?.name || 'Doctor'}
              specialization={appt.doctorId?.specialization}
              date={appt.date}
              timeSlot={appt.timeSlot}
              visitType={appt.visitType}
              status={appt.status}
              fee={appt.fee}
              onCancel={(no) => setCancelTargetNo(no)}
            />
          ))}
        </div>
      )}

      {!loading && !error && filteredAppointments.length > 0 && viewMode === 'schedule' && (
        <div className="schedule-grid">
          {filteredAppointments.map((appt) => (
            <div key={appt._id || appt.appointmentNo} className={`schedule-block ${appt.status}`}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--primary)' }}>
                  {appt.timeSlot}
                </span>
                <StatusBadge status={appt.status} />
              </div>
              <div style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--text-main)' }}>
                {appt.doctorId?.name || 'Doctor'}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                {new Date(appt.date).toLocaleDateString('en-GB')} · {appt.visitType} · ₹{appt.fee}
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmationModal
        isOpen={Boolean(cancelTargetNo)}
        title="Cancel Appointment"
        message={`Are you sure you want to cancel appointment ${cancelTargetNo}? This will release your time slot.`}
        confirmLabel="Cancel Appointment"
        onConfirm={confirmCancel}
        onClose={() => setCancelTargetNo(null)}
      />
    </div>
  );
};

export default MyAppointmentsPage;
