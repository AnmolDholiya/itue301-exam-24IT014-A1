import { useState } from 'react';
import AppointmentCard from '../components/AppointmentCard';

// Temporary local doctor list for Task 1 UI demonstration.
// Replace with GET /api/v1/doctors API call in Task 2.
const TEMP_DOCTORS = [
  { id: 'doc-1', name: 'Dr. Aarav Sharma', specialization: 'General Physician', consultationFee: 500 },
  { id: 'doc-2', name: 'Dr. Priya Patel', specialization: 'Dermatologist', consultationFee: 700 },
  { id: 'doc-3', name: 'Dr. Rohan Mehta', specialization: 'Pediatrician', consultationFee: 650 },
];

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

const STORAGE_KEY = 'medislot_appointments';

function BookAppointmentPage() {
  const [doctorId, setDoctorId] = useState(TEMP_DOCTORS[0].id);
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');
  const [bookedAppointment, setBookedAppointment] = useState(null);

  // Find selected doctor and calculate payable fee directly during rendering
  const selectedDoctor = TEMP_DOCTORS.find((doc) => doc.id === doctorId) || TEMP_DOCTORS[0];
  const payableFee =
    visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!date) return;

    const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    const newAppointment = {
      appointmentNo: `MS-${1001 + existing.length}`,
      doctorName: selectedDoctor.name,
      date,
      timeSlot,
      visitType,
      status: 'booked',
      fee: payableFee,
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify([...existing, newAppointment]));
    setBookedAppointment(newAppointment);
  };

  const handleCancelPreview = (appointmentNo) => {
    const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    const updated = existing.map((item) =>
      item.appointmentNo === appointmentNo ? { ...item, status: 'cancelled' } : item
    );
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setBookedAppointment((prev) =>
      prev && prev.appointmentNo === appointmentNo ? { ...prev, status: 'cancelled' } : prev
    );
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <h1>Book Appointment</h1>
        <p className="subtitle">Choose your doctor, preferred date, time slot, and consultation mode.</p>
      </div>

      <div className="booking-layout">
        <form className="card form-stack" onSubmit={handleSubmit}>
          <label className="form-field">
            <span>Select Doctor</span>
            <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)}>
              {TEMP_DOCTORS.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  {doc.name} — {doc.specialization} (₹{doc.consultationFee})
                </option>
              ))}
            </select>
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

          <button type="submit" className="btn-primary btn-full">
            Confirm Booking
          </button>
        </form>

        <aside className="card summary-card">
          <h2>Fee Summary</h2>
          <div className="summary-row">
            <span>Doctor</span>
            <strong>{selectedDoctor.name}</strong>
          </div>
          <div className="summary-row">
            <span>Specialization</span>
            <span>{selectedDoctor.specialization}</span>
          </div>
          <div className="summary-row">
            <span>Consultation Fee</span>
            <span>₹{selectedDoctor.consultationFee}</span>
          </div>
          <div className="summary-row">
            <span>Visit Type</span>
            <span className="capitalize">{visitType}</span>
          </div>
          {visitType === 'video' && (
            <div className="summary-row discount-row">
              <span>Video Discount (20%)</span>
              <span>-₹{selectedDoctor.consultationFee - payableFee}</span>
            </div>
          )}
          <div className="summary-total">
            <span>Payable Fee</span>
            <strong>₹{payableFee}</strong>
          </div>
        </aside>
      </div>

      {bookedAppointment && (
        <div className="confirmation-box">
          <h2>Appointment Confirmed</h2>
          <AppointmentCard
            appointmentNo={bookedAppointment.appointmentNo}
            doctorName={bookedAppointment.doctorName}
            date={bookedAppointment.date}
            timeSlot={bookedAppointment.timeSlot}
            visitType={bookedAppointment.visitType}
            status={bookedAppointment.status}
            fee={bookedAppointment.fee}
            onCancel={handleCancelPreview}
          />
        </div>
      )}
    </section>
  );
}

export default BookAppointmentPage;
