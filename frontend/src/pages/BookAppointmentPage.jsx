import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, AlertCircle, Video, MapPin, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import MiniCalendar from '../components/MiniCalendar';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const TIME_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

const getInitials = (name = '') => {
  const cleaned = name.replace(/^Dr\.\s*/i, '').trim();
  const parts = cleaned.split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return (parts[0]?.[0] || 'D').toUpperCase();
};

const BookAppointmentPage = () => {
  const { token } = useAuth();
  const [searchParams] = useSearchParams();
  const initialDate = searchParams.get('date') || new Date().toISOString().slice(0, 10);

  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(initialDate);
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [visitType, setVisitType] = useState('in-person');
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedNo, setBookedNo] = useState('');

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const res = await fetch(`${API_URL}/doctors`);
        const data = await res.json();
        if (res.ok && Array.isArray(data.doctors)) {
          setDoctors(data.doctors);
          const firstAvailable = data.doctors.find((d) => d.isAvailable) || data.doctors[0];
          if (firstAvailable) {
            setDoctorId(firstAvailable._id);
          }
        }
      } catch {
        setError('Failed to load doctors list.');
      } finally {
        setLoadingDoctors(false);
      }
    };
    fetchDoctors();
  }, []);

  useEffect(() => {
    if (!doctorId || !date) return;
    const fetchBookedSlots = async () => {
      try {
        const res = await fetch(
          `${API_URL}/appointments/booked-slots?doctorId=${encodeURIComponent(doctorId)}&date=${encodeURIComponent(date)}`
        );
        const data = await res.json();
        if (res.ok && Array.isArray(data.bookedSlots)) {
          setBookedSlots(data.bookedSlots);
          setTimeSlot((current) => {
            if (!data.bookedSlots.includes(current)) return current;
            const firstFree = TIME_SLOTS.find((s) => !data.bookedSlots.includes(s));
            return firstFree || '';
          });
        }
      } catch {
        setBookedSlots([]);
      }
    };
    fetchBookedSlots();
  }, [doctorId, date]);

  // Derive payable fee during render from selected doctor and visit type
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedNo('');
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ doctorId, date, timeSlot, visitType }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Could not book appointment');
        return;
      }

      setBookedNo(data.appointment?.appointmentNo || 'Confirmed');
      setBookedSlots((prev) => {
        const updated = [...prev, timeSlot];
        const nextFree = TIME_SLOTS.find((s) => !updated.includes(s));
        setTimeSlot(nextFree || '');
        return updated;
      });
    } catch {
      setError('Network error while booking appointment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-heading">Book an Appointment</h2>
          <p className="page-subtitle">Choose a specialist, pick a date on the calendar, and lock your time slot.</p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {bookedNo && (
        <div className="alert alert-success" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
            <CheckCircle2 size={18} />
            <span>
              Appointment confirmed! Reference No: <strong>{bookedNo}</strong>
            </span>
          </div>
          <Link to="/my-appointments" className="btn btn-outline" style={{ padding: '0.35rem 0.75rem', fontSize: '0.82rem' }}>
            View My Appointments
          </Link>
        </div>
      )}

      <form onSubmit={handleSubmit} className="booking-layout">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Doctor Selection */}
          <div className="surface-card">
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.9rem' }}>1. Select Doctor</h3>
            {loadingDoctors ? (
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Loading specialists...</p>
            ) : (
              <div className="doctor-grid">
                {doctors.map((doc) => {
                  const isSelected = doc._id === doctorId;
                  return (
                    <button
                      key={doc._id}
                      type="button"
                      disabled={!doc.isAvailable}
                      onClick={() => setDoctorId(doc._id)}
                      className={`doctor-option ${isSelected ? 'selected' : ''}`}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.65rem' }}>
                        <div className="avatar-circle" style={{ width: '40px', height: '40px', fontSize: '0.84rem' }}>
                          {getInitials(doc.name)}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 600, fontSize: '0.92rem', color: 'var(--text-main)' }}>
                            {doc.name}
                          </div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                            {doc.specialization}
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem' }}>
                        <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>₹{doc.consultationFee}</span>
                        <span
                          style={{
                            color: doc.isAvailable ? 'var(--success)' : 'var(--text-secondary)',
                            fontWeight: 600,
                          }}
                        >
                          {doc.isAvailable ? 'Available' : 'Unavailable'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Date & Time Selection */}
          <div className="surface-card">
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem' }}>2. Date & Time Slot</h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem', marginBottom: '1.25rem' }}>
              <div style={{ padding: '0.85rem', border: '1px solid var(--border)', borderRadius: '12px' }}>
                <MiniCalendar
                  selectedDate={date}
                  onSelectDate={setDate}
                  disablePast
                />
              </div>

              <div>
                <div className="form-group">
                  <label className="form-label" htmlFor="date">
                    Selected Date
                  </label>
                  <input
                    id="date"
                    className="form-input"
                    type="date"
                    min={new Date().toISOString().slice(0, 10)}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Available Time Slots</label>
                  <div className="slot-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
                    {TIME_SLOTS.map((slot) => {
                      const isTaken = bookedSlots.includes(slot);
                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={isTaken}
                          onClick={() => setTimeSlot(slot)}
                          className={`slot-btn ${timeSlot === slot ? 'selected' : ''}`}
                          title={isTaken ? 'Already booked for this date' : `Select ${slot}`}
                        >
                          {slot} {isTaken ? '(Booked)' : ''}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Visit Type</label>
              <div className="visit-toggle">
                <button
                  type="button"
                  onClick={() => setVisitType('in-person')}
                  className={`visit-btn ${visitType === 'in-person' ? 'selected' : ''}`}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 600, fontSize: '0.88rem' }}>
                    <MapPin size={15} /> In-person
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                    100% standard clinic fee
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setVisitType('video')}
                  className={`visit-btn ${visitType === 'video' ? 'selected' : ''}`}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 600, fontSize: '0.88rem' }}>
                    <Video size={15} /> Video Visit
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--success)', fontWeight: 500, marginTop: '0.2rem' }}>
                    20% off consultation fee
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Payment Summary */}
        <div className="surface-card" style={{ position: 'sticky', top: '84px' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.9rem' }}>Payment Summary</h3>

          <div className="summary-row">
            <span style={{ color: 'var(--text-secondary)' }}>Doctor</span>
            <span style={{ fontWeight: 600 }}>{selectedDoctor?.name || '—'}</span>
          </div>
          <div className="summary-row">
            <span style={{ color: 'var(--text-secondary)' }}>Specialization</span>
            <span>{selectedDoctor?.specialization || '—'}</span>
          </div>
          <div className="summary-row">
            <span style={{ color: 'var(--text-secondary)' }}>Date & Time</span>
            <span>{date ? `${date} at ${timeSlot}` : '—'}</span>
          </div>
          <div className="summary-row">
            <span style={{ color: 'var(--text-secondary)' }}>Visit Type</span>
            <span style={{ textTransform: 'capitalize' }}>{visitType}</span>
          </div>
          <div className="summary-row">
            <span style={{ color: 'var(--text-secondary)' }}>Consultation Fee</span>
            <span>₹{selectedDoctor?.consultationFee || 0}</span>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: '1rem',
              paddingTop: '0.85rem',
              borderTop: '1px solid var(--border)',
              fontSize: '1.05rem',
              fontWeight: 700,
              color: 'var(--primary)',
            }}
          >
            <span>Payable fee: ₹{payableFee}</span>
          </div>

          <button
            type="submit"
            className="btn"
            disabled={submitting || !doctorId || !timeSlot}
            style={{
              width: '100%',
              marginTop: '1.1rem',
              padding: '0.75rem',
              backgroundColor: 'var(--success)',
              color: '#ffffff',
            }}
          >
            {submitting ? 'Confirming...' : !timeSlot ? 'All Slots Booked' : 'Confirm Appointment'}
          </button>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontSize: '0.78rem',
              color: 'var(--text-secondary)',
              marginTop: '0.85rem',
              justifyContent: 'center',
            }}
          >
            <ShieldCheck size={14} /> Instant slot lock & confirmation
          </div>
        </div>
      </form>
    </div>
  );
};

export default BookAppointmentPage;
