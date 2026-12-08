import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../api/apiConfig';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled',
];

const VISIT_TYPE_OPTIONS = ['All', 'in-person', 'video'];

function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [statusFilter, setStatusFilter] = useState('All');
  const [visitTypeFilter, setVisitTypeFilter] = useState('All');
  const [actionMessage, setActionMessage] = useState('');

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAppointments = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await fetch(`${API_BASE_URL}/appointments/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }

        if (!response.ok) {
          throw new Error('Failed to fetch appointments');
        }

        const data = await response.json();
        const list = Array.isArray(data) ? data : data.appointments || data.data || [];
        setAppointments(list);
      } catch (err) {
        setError('Unable to load your appointments. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, [token, logout, navigate]);

  const handleCancel = async (appointmentNo) => {
    setActionMessage('');
    setError('');

    const target = appointments.find((appt) => appt.appointmentNo === appointmentNo);
    const appointmentId = target?._id || appointmentNo;

    try {
      const response = await fetch(`${API_BASE_URL}/appointments/${appointmentId}/cancel`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Unable to cancel the appointment.');
        return;
      }

      const updatedAppointment = data.appointment || data.data;

      setAppointments((prev) =>
        prev.map((appt) => {
          if (appt.appointmentNo !== appointmentNo) return appt;
          return updatedAppointment ? updatedAppointment : { ...appt, status: 'cancelled' };
        })
      );

      setActionMessage(`Appointment #${appointmentNo} has been cancelled.`);
    } catch (err) {
      setError('Unable to cancel the appointment. Please try again.');
    }
  };

  // Client-side filtering on already-fetched appointments
  const filteredAppointments = appointments.filter((appt) => {
    const matchesStatus = statusFilter === 'All' || appt.status === statusFilter;
    const matchesVisitType = visitTypeFilter === 'All' || appt.visitType === visitTypeFilter;
    return matchesStatus && matchesVisitType;
  });

  return (
    <section className="page-container">
      <div className="page-header-row">
        <div>
          <h1>My Appointments</h1>
          <p className="subtitle">Track your scheduled visits and manage bookings.</p>
        </div>
        <span className="count-pill">{filteredAppointments.length} Shown</span>
      </div>

      <div className="card filters-bar">
        <label className="form-field">
          <span>Status</span>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>

        <label className="form-field">
          <span>Visit Type</span>
          <select value={visitTypeFilter} onChange={(e) => setVisitTypeFilter(e.target.value)}>
            {VISIT_TYPE_OPTIONS.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </label>
      </div>

      {actionMessage && <div className="alert-success">{actionMessage}</div>}
      {error && <div className="alert-error">{error}</div>}

      {loading ? (
        <div className="card loading-box">Loading your appointments...</div>
      ) : filteredAppointments.length === 0 ? (
        <div className="card empty-state">
          <h3>No matching appointments</h3>
          <p>
            {appointments.length === 0
              ? 'You have not booked any clinic appointments yet.'
              : 'No appointments match the selected filters.'}
          </p>
          <Link to="/book" className="btn-primary">
            Book an Appointment
          </Link>
        </div>
      ) : (
        <div className="appointments-grid">
          {filteredAppointments.map((appt) => (
            <AppointmentCard
              key={appt._id || appt.appointmentNo}
              appointmentNo={appt.appointmentNo}
              doctorName={appt.doctorName || appt.doctorId?.name || appt.doctor?.name || 'Doctor'}
              date={appt.date}
              timeSlot={appt.timeSlot}
              visitType={appt.visitType}
              status={appt.status}
              fee={appt.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default MyAppointmentsPage;

