const DoctorPanel = () => {
  return (
    <div className="container">
      <div className="card">
        <h2>Doctor Consultation Panel</h2>
        <p style={{ marginTop: '0.5rem', color: '#475569' }}>
          Manage patient visit status transitions (booked → checked-in → in-consultation → completed) and doctor availability.
        </p>
      </div>
    </div>
  );
};

export default DoctorPanel;
