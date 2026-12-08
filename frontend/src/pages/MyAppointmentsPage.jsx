import { useState } from 'react';
import { Link } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard';

const STORAGE_KEY = 'medislot_appointments';

function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  const handleCancel = (appointmentNo) => {
    const updated = appointments.map((appt) =>
      appt.appointmentNo === appointmentNo ? { ...appt, status: 'cancelled' } : appt
    );
    setAppointments(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  return (
    <section className="page-container">
      <div className="page-header-row">
        <div>
          <h1>My Appointments</h1>
          <p className="subtitle">Track your scheduled visits and manage bookings.</p>
        </div>
        <span className="count-pill">{appointments.length} Total</span>
      </div>

      {appointments.length === 0 ? (
        <div className="card empty-state">
          <h3>No appointments yet</h3>
          <p>You have not booked any clinic appointments. Schedule your first visit now.</p>
          <Link to="/book" className="btn-primary">
            Book an Appointment
          </Link>
        </div>
      ) : (
        <div className="appointments-grid">
          {appointments.map((appt) => (
            <AppointmentCard
              key={appt.appointmentNo}
              appointmentNo={appt.appointmentNo}
              doctorName={appt.doctorName}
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
