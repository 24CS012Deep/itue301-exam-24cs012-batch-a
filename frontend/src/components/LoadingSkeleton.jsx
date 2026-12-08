const LoadingSkeleton = ({ count = 3 }) => {
  return (
    <div className="appointment-list" aria-busy="true" aria-label="Loading">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="surface-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
          <div style={{ flex: 1 }}>
            <div className="skeleton" style={{ width: '160px', height: '16px', marginBottom: '0.6rem' }} />
            <div className="skeleton" style={{ width: '220px', height: '18px', marginBottom: '0.45rem' }} />
            <div className="skeleton" style={{ width: '280px', height: '14px' }} />
          </div>
          <div className="skeleton" style={{ width: '88px', height: '34px' }} />
        </div>
      ))}
    </div>
  );
};

export default LoadingSkeleton;
