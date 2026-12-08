const STATUS_COLOR_MAP = {
  booked: { bg: '#EFF6FF', color: '#2563EB', border: '#BFDBFE' },
  'checked-in': { bg: '#F0FDFA', color: '#0D9488', border: '#99F6E4' },
  'in-consultation': { bg: '#FFF7ED', color: '#EA580C', border: '#FED7AA' },
  completed: { bg: '#ECFDF5', color: '#15966B', border: '#A7F3D0' },
  cancelled: { bg: '#F1F5F9', color: '#64748B', border: '#CBD5E1' },
};

const StatusBadge = ({ status }) => {
  const style = STATUS_COLOR_MAP[status] || STATUS_COLOR_MAP.cancelled;

  return (
    <span
      style={{
        backgroundColor: style.bg,
        color: style.color,
        border: `1px solid ${style.border}`,
        padding: '0.18rem 0.65rem',
        borderRadius: '9999px',
        fontSize: '0.76rem',
        fontWeight: 600,
        textTransform: 'capitalize',
        display: 'inline-flex',
        alignItems: 'center',
      }}
    >
      {status}
    </span>
  );
};

export default StatusBadge;
