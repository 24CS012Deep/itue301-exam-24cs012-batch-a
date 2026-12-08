const STATUS_COLORS = {
  booked: '#2563eb',
  'checked-in': '#0d9488',
  'in-consultation': '#ea580c',
  completed: '#16a34a',
  cancelled: '#64748b',
};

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
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) => {
  const badgeColor = STATUS_COLORS[status] || '#64748b';

  return (
    <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
          <strong>{appointmentNo}</strong>
          <span
            style={{
              backgroundColor: badgeColor,
              color: '#ffffff',
              padding: '0.15rem 0.6rem',
              borderRadius: '9999px',
              fontSize: '0.78rem',
              fontWeight: 600,
              textTransform: 'capitalize',
            }}
          >
            {status}
          </span>
          {visitType === 'video' && (
            <span
              style={{
                backgroundColor: '#7c3aed',
                color: '#ffffff',
                padding: '0.15rem 0.5rem',
                borderRadius: '4px',
                fontSize: '0.75rem',
                fontWeight: 700,
              }}
            >
              VIDEO
            </span>
          )}
        </div>
        <p style={{ fontWeight: 600 }}>{doctorName}</p>
        <p style={{ fontSize: '0.9rem', color: '#475569' }}>
          Date: {formatDate(date)} | Slot: {timeSlot} | Type: {visitType}
        </p>
        <p style={{ fontSize: '0.9rem', fontWeight: 600, marginTop: '0.25rem' }}>
          Fee: ₹{fee}
        </p>
      </div>

      {status === 'booked' && (
        <button
          type="button"
          className="btn btn-danger"
          onClick={() => onCancel(appointmentNo)}
        >
          Cancel
        </button>
      )}
    </div>
  );
};

export default AppointmentCard;
