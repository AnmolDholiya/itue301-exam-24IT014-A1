import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../api/apiConfig';

const TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

function BookAppointmentPage() {
  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);

  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedAppointmentNo, setBookedAppointmentNo] = useState('');

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDoctors = async () => {
      setLoadingDoctors(true);
      setError('');

      try {
        const response = await fetch(`${API_BASE_URL}/doctors`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });

        if (response.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }

        if (!response.ok) {
          throw new Error('Failed to load doctors');
        }

        const data = await response.json();
        const list = Array.isArray(data) ? data : data.doctors || data.data || [];
        setDoctors(list);

        if (list.length > 0) {
          setDoctorId(list[0]._id || list[0].id);
        }
      } catch (err) {
        setError('Unable to load doctors list. Please try again.');
      } finally {
        setLoadingDoctors(false);
      }
    };

    fetchDoctors();
  }, [token, logout, navigate]);

  const selectedDoctor = doctors.find((doc) => (doc._id || doc.id) === doctorId);
  const estimatedFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!doctorId || !date) return;

    setSubmitting(true);
    setError('');
    setBookedAppointmentNo('');

    try {
      const response = await fetch(`${API_BASE_URL}/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          doctorId,
          date,
          timeSlot,
          visitType,
        }),
      });

      if (response.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Unable to book appointment. Please try again.');
        return;
      }

      const appointmentNo = data.appointment?.appointmentNo || data.appointmentNo;
      setBookedAppointmentNo(appointmentNo || 'Confirmed');
    } catch (err) {
      setError('Unable to book appointment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <h1>Book Appointment</h1>
        <p className="subtitle">Choose your doctor, preferred date, time slot, and consultation mode.</p>
      </div>

      {error && <div className="alert-error">{error}</div>}
      {bookedAppointmentNo && (
        <div className="alert-success">
          Appointment booked successfully! Your Appointment Number is{' '}
          <strong>#{bookedAppointmentNo}</strong>.
        </div>
      )}

      <div className="booking-layout">
        <form className="card form-stack" onSubmit={handleSubmit}>
          <label className="form-field">
            <span>Select Doctor</span>
            {loadingDoctors ? (
              <p className="subtitle">Loading doctors...</p>
            ) : (
              <select
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
                disabled={doctors.length === 0}
                required
              >
                {doctors.length === 0 ? (
                  <option value="">No doctors available</option>
                ) : (
                  doctors.map((doc) => {
                    const id = doc._id || doc.id;
                    return (
                      <option key={id} value={id}>
                        {doc.name} — {doc.specialization} (₹{doc.consultationFee})
                      </option>
                    );
                  })
                )}
              </select>
            )}
          </label>

          <div className="form-row-2">
            <label className="form-field">
              <span>Appointment Date</span>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </label>

            <label className="form-field">
              <span>Time Slot</span>
              <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)}>
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="form-field">
            <span>Visit Type</span>
            <div className="visit-type-cards">
              <label className={`visit-option ${visitType === 'in-person' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="visitType"
                  value="in-person"
                  checked={visitType === 'in-person'}
                  onChange={(e) => setVisitType(e.target.value)}
                />
                <div>
                  <strong>In-Person Visit</strong>
                  <small>Standard clinic visit (100% fee)</small>
                </div>
              </label>

              <label className={`visit-option ${visitType === 'video' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="visitType"
                  value="video"
                  checked={visitType === 'video'}
                  onChange={(e) => setVisitType(e.target.value)}
                />
                <div>
                  <strong>Video Consultation</strong>
                  <small>Online call (80% fee • 20% off)</small>
                </div>
              </label>
            </div>
          </div>

          <button
            type="submit"
            className="btn-primary btn-full"
            disabled={submitting || loadingDoctors || !doctorId}
          >
            {submitting ? 'Booking...' : 'Confirm Booking'}
          </button>
        </form>

        <aside className="card summary-card">
          <h2>Fee Summary</h2>
          <div className="summary-row">
            <span>Doctor</span>
            <strong>{selectedDoctor ? selectedDoctor.name : '—'}</strong>
          </div>
          <div className="summary-row">
            <span>Specialization</span>
            <span>{selectedDoctor ? selectedDoctor.specialization : '—'}</span>
          </div>
          <div className="summary-row">
            <span>Consultation Fee</span>
            <span>{selectedDoctor ? `₹${selectedDoctor.consultationFee}` : '—'}</span>
          </div>
          <div className="summary-row">
            <span>Visit Type</span>
            <span className="capitalize">{visitType}</span>
          </div>
          <div className="summary-total">
            <span>Estimated Fee</span>
            <strong>{estimatedFee !== null ? `₹${estimatedFee}` : '—'}</strong>
          </div>
          <p className="panel-note">Final payable fee is verified by the server.</p>
        </aside>
      </div>
    </section>
  );
}

export default BookAppointmentPage;
