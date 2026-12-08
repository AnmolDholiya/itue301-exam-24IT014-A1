/**
 * Formats a date string (e.g. "2026-12-08" or ISO string) as DD/MM/YYYY.
 */
function formatDate(dateValue) {
  if (!dateValue) return '';

  // Handle YYYY-MM-DD directly to avoid timezone shift
  if (typeof dateValue === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
    const [year, month, day] = dateValue.split('-');
    return `${day}/${month}/${year}`;
  }

  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return String(dateValue);

  const day = String(parsed.getDate()).padStart(2, '0');
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const year = parsed.getFullYear();
  return `${day}/${month}/${year}`;
}

const STATUS_COLORS = {
  booked: '#2563eb',
  'checked-in': '#0d9488',
  'in-consultation': '#ea580c',
  completed: '#16a34a',
  cancelled: '#6b7280',
};

function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const badgeColor = STATUS_COLORS[status] || '#6b7280';

  return (
    <article className="appointment-card" style={{ borderLeftColor: badgeColor }}>
      <div className="card-header">
        <div>
          <span className="appointment-no">#{appointmentNo}</span>
          <h3 className="card-doctor">{doctorName}</h3>
        </div>
        <div className="card-tags">
          {visitType === 'video' && <span className="video-tag">VIDEO</span>}
          <span className="status-badge" style={{ backgroundColor: badgeColor }}>
            {status}
          </span>
        </div>
      </div>

      <div className="card-details-grid">
        <div className="detail-item">
          <span className="detail-label">Date</span>
          <span className="detail-value">{formatDate(date)}</span>
        </div>
        <div className="detail-item">
          <span className="detail-label">Time Slot</span>
          <span className="detail-value">{timeSlot}</span>
        </div>
        <div className="detail-item">
          <span className="detail-label">Visit Type</span>
          <span className="detail-value capitalize">{visitType}</span>
        </div>
        <div className="detail-item">
          <span className="detail-label">Payable Fee</span>
          <span className="detail-value fee-value">₹{fee}</span>
        </div>
      </div>

      {status === 'booked' && (
        <div className="card-actions">
          <button
            type="button"
            className="btn-danger-outline"
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel Appointment
          </button>
        </div>
      )}
    </article>
  );
}

export default AppointmentCard;
