import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../api/apiConfig';

function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const { token } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Unable to register. Please try again.');
        return;
      }

      setSuccessMessage('Account created successfully! Redirecting to login...');
      setTimeout(() => {
        navigate('/');
      }, 1200);
    } catch (err) {
      setError('Unable to connect to server. Please make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  if (token) {
    return (
      <section className="auth-wrapper">
        <div className="card auth-card">
          <span className="section-pill">Active Session</span>
          <h1>You are already signed in</h1>
          <p className="subtitle">Go to your appointments or book a new visit.</p>
          <div className="button-row">
            <button type="button" className="btn-primary" onClick={() => navigate('/book')}>
              Book Appointment
            </button>
            <button type="button" className="btn-secondary" onClick={() => navigate('/my-appointments')}>
              My Appointments
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="auth-wrapper">
      <div className="card auth-card">
        <span className="section-pill">Patient Registration</span>
        <h1>Create MediSlot Account</h1>
        <p className="subtitle">Register as a patient to book and manage clinic appointments.</p>

        <form className="form-stack" onSubmit={handleSubmit}>
          {error && <div className="alert-error">{error}</div>}
          {successMessage && <div className="alert-success">{successMessage}</div>}

          <label className="form-field">
            <span>Full Name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Anmol Dholiya"
              required
            />
          </label>

          <label className="form-field">
            <span>Email Address</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="patient@example.com"
              required
            />
          </label>

          <label className="form-field">
            <span>Phone Number (10 digits)</span>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="9876543210"
              pattern="\d{10}"
              title="Phone number must be exactly 10 digits"
              required
            />
          </label>

          <label className="form-field">
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a password"
              minLength={6}
              required
            />
          </label>

          <button type="submit" className="btn-primary btn-full" disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/">Sign In</Link>
        </p>
      </div>
    </section>
  );
}

export default RegisterPage;
