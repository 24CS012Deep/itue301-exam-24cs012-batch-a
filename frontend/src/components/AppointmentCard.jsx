import { Calendar, Clock, Video, MapPin } from 'lucide-react';
import StatusBadge from './StatusBadge';

const formatDate = (dateValue) => {
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return String(dateValue);
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const year = d.getUTCFullYear();
  return `${day}/${month}/${year}`;
};

const AppointmentCard = ({
  appointmentNo,
  doctorName,
  specialization,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) => {
  return (
    <div className="appointment-card">
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap', marginBottom: '0.45rem' }}>
          <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', letterSpacing: '0.02em' }}>
            {appointmentNo}
          </span>
          <StatusBadge status={status} />
          {visitType === 'video' && (
            <span
              style={{
                backgroundColor: '#EEF4FF',
                color: '#3478F6',
                border: '1px solid #BFDBFE',
                padding: '0.15rem 0.5rem',
                borderRadius: '4px',
                fontSize: '0.72rem',
                fontWeight: 700,
                letterSpacing: '0.04em',
              }}
            >
              VIDEO
            </span>
          )}
        </div>

        <div style={{ fontSize: '1.02rem', fontWeight: 600, color: 'var(--text-main)' }}>
          {doctorName}
        </div>
        {specialization && (
          <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: '0.55rem' }}>
            {specialization}
          </div>
        )}

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '1rem',
            marginTop: '0.45rem',
            fontSize: '0.84rem',
            color: 'var(--text-secondary)',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <Calendar size={14} /> {formatDate(date)}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <Clock size={14} /> {timeSlot}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', textTransform: 'capitalize' }}>
            {visitType === 'video' ? <Video size={14} /> : <MapPin size={14} />}
            {visitType}
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Fee</div>
          <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)' }}>
            ₹{fee}
          </div>
        </div>

        {status === 'booked' && (
          <button
            type="button"
            className="btn btn-danger-outline"
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );
};

export default AppointmentCard;
