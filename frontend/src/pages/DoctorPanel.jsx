import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, AlertCircle, Calendar, Clock, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import LoadingSkeleton from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const NEXT_LABEL = {
  booked: 'Check In',
  'checked-in': 'Start Consultation',
  'in-consultation': 'Mark Completed',
};

const formatDate = (dateValue) => {
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return String(dateValue);
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const year = d.getUTCFullYear();
  return `${day}/${month}/${year}`;
};

const DoctorPanel = () => {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    const loadWorkspace = async () => {
      setLoading(true);
      setError('');
      try {
        const [apptRes, docRes] = await Promise.all([
          fetch(`${API_URL}/appointments`, {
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

        if (!apptRes.ok) throw new Error(apptData.message || 'Failed to load queue');
        setAppointments(apptData.appointments || []);
        setDoctors(docData.doctors || []);
      } catch {
        setError('Unable to load doctor workspace. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    loadWorkspace();
  }, [token, logout, navigate]);

  const activeDoctor = doctors.find((d) => d.name === user?.name) || doctors[0];

  const handleToggleAvailability = async () => {
    if (!activeDoctor) return;
    try {
      const res = await fetch(`${API_URL}/doctors/${activeDoctor._id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isAvailable: !activeDoctor.isAvailable }),
      });

      const data = await res.json();
      if (res.ok && data.doctor) {
        setDoctors((prev) => prev.map((d) => (d._id === data.doctor._id ? data.doctor : d)));
      }
    } catch {
      setError('Failed to update availability.');
    }
  };

  const handleAdvanceStatus = async (apptId) => {
    setUpdatingId(apptId);
    setError('');
    try {
      const res = await fetch(`${API_URL}/appointments/${apptId}/status`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Failed to update status');
        return;
      }

      setAppointments((prev) =>
        prev.map((item) =>
          item._id === apptId ? { ...item, status: data.appointment.status } : item
        )
      );
    } catch {
      setError('Network error while updating status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const pendingCount = appointments.filter((a) =>
    ['booked', 'checked-in', 'in-consultation'].includes(a.status)
  ).length;
  const completedCount = appointments.filter((a) => a.status === 'completed').length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-heading">Welcome, {user?.name || 'Doctor'}</h2>
          <p className="page-subtitle">Manage your clinic availability and move patients through the consultation queue.</p>
        </div>

        {activeDoctor && (
          <button
            type="button"
            className={`btn ${activeDoctor.isAvailable ? 'btn-outline' : 'btn-primary'}`}
            onClick={handleToggleAvailability}
          >
            <span
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '9999px',
                backgroundColor: activeDoctor.isAvailable ? 'var(--success)' : 'var(--danger)',
              }}
            />
            {activeDoctor.isAvailable ? 'Accepting Bookings (Toggle Off)' : 'Unavailable (Toggle On)'}
          </button>
        )}
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Appointments</div>
          <div className="stat-value">{appointments.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Pending Queue</div>
          <div className="stat-value" style={{ color: 'var(--accent)' }}>{pendingCount}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Completed Visits</div>
          <div className="stat-value" style={{ color: 'var(--success)' }}>{completedCount}</div>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      <h3 style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: '0.85rem' }}>
        Patient Appointment Queue
      </h3>

      {loading && <LoadingSkeleton count={3} />}

      {!loading && appointments.length === 0 && (
        <EmptyState
          title="No appointments in queue"
          description="Booked patient appointments will appear here."
        />
      )}

      {!loading && appointments.length > 0 && (
        <div className="appointment-list">
          {appointments.map((appt) => {
            const actionLabel = NEXT_LABEL[appt.status];
            return (
              <div key={appt._id} className="appointment-card">
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', marginBottom: '0.4rem', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)' }}>
                      {appt.appointmentNo}
                    </span>
                    <StatusBadge status={appt.status} />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 600 }}>
                    <User size={15} /> {appt.patientId?.name || 'Patient'}
                  </div>
                  <div style={{ display: 'flex', gap: '1rem', fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '0.35rem', flexWrap: 'wrap' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                      <Calendar size={14} /> {formatDate(appt.date)}
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                      <Clock size={14} /> {appt.timeSlot}
                    </span>
                    <span style={{ textTransform: 'capitalize' }}>{appt.visitType}</span>
                  </div>
                </div>

                {actionLabel && (
                  <button
                    type="button"
                    className="btn btn-accent"
                    disabled={updatingId === appt._id}
                    onClick={() => handleAdvanceStatus(appt._id)}
                  >
                    {updatingId === appt._id ? 'Updating...' : actionLabel}
                    <ArrowRight size={15} />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default DoctorPanel;
