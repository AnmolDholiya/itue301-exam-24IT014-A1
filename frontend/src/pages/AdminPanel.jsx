import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../api/apiConfig';

function AdminPanel() {
  const [name, setName] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [consultationFee, setConsultationFee] = useState('');
  const [isAvailable, setIsAvailable] = useState(true);

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDoctors = async () => {
      setLoadingDoctors(true);
      try {
        const response = await fetch(`${API_BASE_URL}/doctors`);
        if (response.ok) {
          const data = await response.json();
          setDoctors(data.doctors || []);
        }
      } catch (err) {
        setError('Unable to load doctors list.');
      } finally {
        setLoadingDoctors(false);
      }
    };

    fetchDoctors();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    setSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/doctors`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: name.trim(),
          specialization: specialization.trim(),
          consultationFee: Number(consultationFee),
          isAvailable,
        }),
      });

      if (response.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Unable to add doctor.');
        return;
      }

      setDoctors((prev) => [...prev, data.doctor]);
      setSuccessMessage(`Doctor "${data.doctor.name}" added successfully!`);
      setName('');
      setSpecialization('');
      setConsultationFee('');
      setIsAvailable(true);
    } catch (err) {
      setError('Unable to add doctor. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <span className="section-pill">Admin Workspace</span>
        <h1>Admin Panel</h1>
        <p className="subtitle">Add new doctors to the MediSlot clinic directory.</p>
      </div>

      {error && <div className="alert-error">{error}</div>}
      {successMessage && <div className="alert-success">{successMessage}</div>}

      <div className="booking-layout">
        <form className="card form-stack" onSubmit={handleSubmit}>
          <h2>Add New Doctor</h2>

          <label className="form-field">
            <span>Doctor Name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Dr. Sneha Joshi"
              required
            />
          </label>

          <label className="form-field">
            <span>Specialization</span>
            <input
              type="text"
              value={specialization}
              onChange={(e) => setSpecialization(e.target.value)}
              placeholder="Orthopedic"
              required
            />
          </label>

          <label className="form-field">
            <span>Consultation Fee (₹100 – ₹5000)</span>
            <input
              type="number"
              min={100}
              max={5000}
              value={consultationFee}
              onChange={(e) => setConsultationFee(e.target.value)}
              placeholder="800"
              required
            />
          </label>

          <label className="checkbox-field">
            <input
              type="checkbox"
              checked={isAvailable}
              onChange={(e) => setIsAvailable(e.target.checked)}
            />
            <span>Available for bookings</span>
          </label>

          <button type="submit" className="btn-primary btn-full" disabled={submitting}>
            {submitting ? 'Adding Doctor...' : 'Add Doctor'}
          </button>
        </form>

        <aside className="card summary-card">
          <h2>Clinic Doctors ({doctors.length})</h2>
          {loadingDoctors ? (
            <p className="subtitle">Loading doctors...</p>
          ) : doctors.length === 0 ? (
            <p className="subtitle">No doctors added yet.</p>
          ) : (
            <div className="doctor-list-mini">
              {doctors.map((doc) => (
                <div key={doc._id} className="summary-row">
                  <div>
                    <strong>{doc.name}</strong>
                    <div className="detail-label">{doc.specialization}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <strong>₹{doc.consultationFee}</strong>
                    <div className="detail-label">
                      {doc.isAvailable ? 'Available' : 'Unavailable'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}

export default AdminPanel;
