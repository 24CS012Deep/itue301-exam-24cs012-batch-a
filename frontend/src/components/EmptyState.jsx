import { CalendarX } from 'lucide-react';

const EmptyState = ({ title = 'No records found', description, action }) => {
  return (
    <div className="surface-card" style={{ textAlign: 'center', padding: '2.75rem 1.5rem' }}>
      <div
        style={{
          width: '44px',
          height: '44px',
          borderRadius: '10px',
          backgroundColor: 'var(--bg)',
          color: 'var(--text-secondary)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '0.85rem',
        }}
      >
        <CalendarX size={22} />
      </div>
      <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-main)' }}>{title}</h3>
      {description && (
        <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: '0.35rem' }}>
          {description}
        </p>
      )}
      {action && <div style={{ marginTop: '1.15rem' }}>{action}</div>}
    </div>
  );
};

export default EmptyState;
