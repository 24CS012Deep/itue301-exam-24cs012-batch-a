import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AppointmentCard from '../components/AppointmentCard';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const MyAppointmentsPage = () => {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [visitTypeFilter, setVisitTypeFilter] = useState('All');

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

  const handleCancel = async (appointmentNo) => {
    const target = appointments.find((a) => a.appointmentNo === appointmentNo);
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
    <div className="container">
      <h2 style={{ marginBottom: '1rem' }}>My Appointments</h2>

      <div className="filters-bar">
        <label>
          Status:{' '}
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="All">All</option>
            <option value="booked">booked</option>
            <option value="checked-in">checked-in</option>
            <option value="in-consultation">in-consultation</option>
            <option value="completed">completed</option>
            <option value="cancelled">cancelled</option>
          </select>
        </label>

        <label>
          Visit Type:{' '}
          <select value={visitTypeFilter} onChange={(e) => setVisitTypeFilter(e.target.value)}>
            <option value="All">All</option>
            <option value="in-person">in-person</option>
            <option value="video">video</option>
          </select>
        </label>
      </div>

      {loading && <p>Loading appointments...</p>}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && filteredAppointments.length === 0 && (
        <div className="card">No appointments found.</div>
      )}

      {!loading &&
        filteredAppointments.map((appt) => (
          <AppointmentCard
            key={appt._id || appt.appointmentNo}
            appointmentNo={appt.appointmentNo}
            doctorName={appt.doctorId?.name || 'Doctor'}
            date={appt.date}
            timeSlot={appt.timeSlot}
            visitType={appt.visitType}
            status={appt.status}
            fee={appt.fee}
            onCancel={handleCancel}
          />
        ))}
    </div>
  );
};

export default MyAppointmentsPage;
