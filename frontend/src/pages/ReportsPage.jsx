import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, Printer, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import LoadingSkeleton from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const formatDate = (dateValue) => {
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return String(dateValue);
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const year = d.getUTCFullYear();
  return `${day}/${month}/${year}`;
};

const ReportsPage = () => {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchReportData = async () => {
      setLoading(true);
      setError('');
      try {
        const endpoint = role === 'doctor' ? `${API_URL}/appointments` : `${API_URL}/appointments/my`;
        const res = await fetch(endpoint, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.status === 401) {
          logout();
          navigate('/');
          return;
        }

        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Failed to load report');
        setAppointments(data.appointments || []);
      } catch {
        setError('Unable to load report data. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchReportData();
  }, [token, role, logout, navigate]);

  const activeAppointments = appointments.filter((a) => a.status !== 'cancelled');
  const totalRevenueOrSpend = activeAppointments.reduce((sum, a) => sum + (Number(a.fee) || 0), 0);
  const videoCount = appointments.filter((a) => a.visitType === 'video').length;
  const completedCount = appointments.filter((a) => a.status === 'completed').length;

  const handleExportCsv = () => {
    const headers = ['Appointment No', 'Doctor', 'Patient', 'Date', 'Time Slot', 'Visit Type', 'Fee (INR)', 'Status'];
    const rows = appointments.map((a) => [
      a.appointmentNo,
      a.doctorId?.name || 'Doctor',
      a.patientId?.name || 'Self',
      formatDate(a.date),
      a.timeSlot,
      a.visitType,
      a.fee,
      a.status,
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `medislot-report-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-heading">Appointment Reports</h2>
          <p className="page-subtitle">
            Summary of consultations, fees, and visit statuses. Export as CSV or print as PDF.
          </p>
        </div>

        <div className="no-print" style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-outline"
            onClick={handleExportCsv}
            disabled={appointments.length === 0}
          >
            <Download size={16} /> Export CSV
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => window.print()}
            disabled={appointments.length === 0}
          >
            <Printer size={16} /> Print / PDF
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Records</div>
          <div className="stat-value">{appointments.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Completed Visits</div>
          <div className="stat-value" style={{ color: 'var(--success)' }}>{completedCount}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Video Consultations</div>
          <div className="stat-value" style={{ color: 'var(--accent)' }}>{videoCount}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">{role === 'doctor' ? 'Total Billed' : 'Total Fees'}</div>
          <div className="stat-value">₹{totalRevenueOrSpend}</div>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <LoadingSkeleton count={3} />
      ) : appointments.length === 0 ? (
        <EmptyState
          title="No report data yet"
          description="Appointments will appear here once booked."
        />
      ) : (
        <div className="surface-card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="table-wrap">
            <table className="reports-table">
              <thead>
                <tr>
                  <th>Appointment No</th>
                  <th>Doctor</th>
                  {role === 'doctor' && <th>Patient</th>}
                  <th>Date</th>
                  <th>Slot</th>
                  <th>Visit Type</th>
                  <th>Fee</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((appt) => (
                  <tr key={appt._id || appt.appointmentNo}>
                    <td style={{ fontWeight: 600, color: 'var(--primary)' }}>{appt.appointmentNo}</td>
                    <td>{appt.doctorId?.name || 'Doctor'}</td>
                    {role === 'doctor' && <td>{appt.patientId?.name || 'Patient'}</td>}
                    <td>{formatDate(appt.date)}</td>
                    <td>{appt.timeSlot}</td>
                    <td style={{ textTransform: 'capitalize' }}>{appt.visitType}</td>
                    <td style={{ fontWeight: 600 }}>₹{appt.fee}</td>
                    <td>
                      <StatusBadge status={appt.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportsPage;
