import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../api/apiConfig';

const NEXT_STATUS_ACTION = {
  booked: { next: 'checked-in', label: 'Mark Checked-In' },
  'checked-in': { next: 'in-consultation', label: 'Start Consultation' },
  'in-consultation': { next: 'completed', label: 'Mark Completed' },
};

const STATUS_COLORS = {
  booked: '#2563eb',
  'checked-in': '#0d9488',
  'in-consultation': '#ea580c',
  completed: '#16a34a',
  cancelled: '#6b7280',
};

function formatDate(dateValue) {
  if (!dateValue) return '';
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return String(dateValue);
  const day = String(parsed.getUTCDate()).padStart(2, '0');
  const month = String(parsed.getUTCMonth() + 1).padStart(2, '0');
  const year = parsed.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

function DoctorPanel() {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError('');

      try {
        const [apptRes, docRes] = await Promise.all([
          fetch(`${API_BASE_URL}/appointments`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${API_BASE_URL}/doctors`),
        ]);

        if (apptRes.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }

        if (!apptRes.ok || !docRes.ok) {
          throw new Error('Failed to load doctor panel data');
        }

        const apptData = await apptRes.json();
        const docData = await docRes.json();

        setAppointments(apptData.appointments || []);
        setDoctors(docData.doctors || []);
      } catch (err) {
        setError('Unable to load appointments or doctors. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token, logout, navigate]);

  const handleAdvanceStatus = async (appointment) => {
    const action = NEXT_STATUS_ACTION[appointment.status];
    if (!action) return;

    setError('');
    setMessage('');

    try {
      const response = await fetch(`${API_BASE_URL}/appointments/${appointment._id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: action.next }),
      });

      if (response.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        setError(data.message || 'Unable to update status.');
        return;
      }

      setAppointments((prev) =>
        prev.map((item) =>
          item._id === appointment._id ? { ...item, status: data.appointment.status } : item
        )
      );
      setMessage(`Appointment #${appointment.appointmentNo} updated to "${action.next}".`);
    } catch (err) {
      setError('Unable to update appointment status.');
    }
  };

  const handleToggleAvailability = async (doctor) => {
    setError('');
    setMessage('');

    try {
      const response = await fetch(`${API_BASE_URL}/doctors/${doctor._id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isAvailable: !doctor.isAvailable }),
      });

      if (response.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        setError(data.message || 'Unable to update doctor availability.');
        return;
      }

      setDoctors((prev) =>
        prev.map((d) => (d._id === doctor._id ? { ...d, isAvailable: data.doctor.isAvailable } : d))
      );
      setMessage(
        `${doctor.name} is now ${data.doctor.isAvailable ? 'Available' : 'Unavailable'}.`
      );
    } catch (err) {
      setError('Unable to update doctor availability.');
    }
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <span className="section-pill">Doctor Workspace</span>
        <h1>Doctor Panel</h1>
        <p className="subtitle">Manage patient queue, forward status transitions, and doctor availability.</p>
      </div>

      {error && <div className="alert-error">{error}</div>}
      {message && <div className="alert-success">{message}</div>}

      {loading ? (
        <div className="card loading-box">Loading doctor panel...</div>
      ) : (
        <>
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.15rem', marginBottom: '0.85rem' }}>Doctor Availability</h2>
            <div className="doctor-list-mini">
              {doctors.map((doc) => (
                <div key={doc._id} className="summary-row" style={{ alignItems: 'center' }}>
                  <div>
                    <strong>{doc.name}</strong>
                    <div className="detail-label">{doc.specialization} • ₹{doc.consultationFee}</div>
                  </div>
                  <button
                    type="button"
                    className={doc.isAvailable ? 'btn-secondary' : 'btn-primary'}
                    onClick={() => handleToggleAvailability(doc)}
                  >
                    {doc.isAvailable ? 'Set Unavailable' : 'Set Available'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <h2 style={{ fontSize: '1.25rem', marginBottom: '0.85rem' }}>
            Patient Appointments ({appointments.length})
          </h2>

          {appointments.length === 0 ? (
            <div className="card empty-state">
              <h3>No appointments scheduled</h3>
              <p>Booked patient appointments will appear here.</p>
            </div>
          ) : (
            <div className="appointments-grid">
              {appointments.map((appt) => {
                const action = NEXT_STATUS_ACTION[appt.status];
                const badgeColor = STATUS_COLORS[appt.status] || '#6b7280';

                return (
                  <article
                    key={appt._id}
                    className="appointment-card"
                    style={{ borderLeftColor: badgeColor }}
                  >
                    <div className="card-header">
                      <div>
                        <span className="appointment-no">#{appt.appointmentNo}</span>
                        <h3 className="card-doctor">{appt.patientId?.name || 'Patient'}</h3>
                        <div className="detail-label">{appt.doctorId?.name || 'Doctor'}</div>
                      </div>
                      <span className="status-badge" style={{ backgroundColor: badgeColor }}>
                        {appt.status}
                      </span>
                    </div>

                    <div className="card-details-grid">
                      <div className="detail-item">
                        <span className="detail-label">Date</span>
                        <span className="detail-value">{formatDate(appt.date)}</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">Time Slot</span>
                        <span className="detail-value">{appt.timeSlot}</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">Visit Type</span>
                        <span className="detail-value capitalize">{appt.visitType}</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">Fee</span>
                        <span className="detail-value fee-value">₹{appt.fee}</span>
                      </div>
                    </div>

                    {action && (
                      <div className="card-actions">
                        <button
                          type="button"
                          className="btn-primary"
                          onClick={() => handleAdvanceStatus(appt)}
                        >
                          {action.label}
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default DoctorPanel;
