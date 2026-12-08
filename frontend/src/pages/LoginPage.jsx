import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../api/apiConfig';

function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { user, token, role, login, logout } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Invalid email or password.');
        return;
      }

      login(data.user, data.token, data.user.role);
      if (data.user.role === 'admin') {
        navigate('/admin');
      } else if (data.user.role === 'doctor') {
        navigate('/doctor');
      } else {
        navigate('/book');
      }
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
          <h1>Welcome back, {user?.name || 'Patient'}</h1>
          <p className="subtitle">You are signed in and ready to manage clinic appointments.</p>

          <div className="session-info">
            <div>
              <span className="detail-label">Email</span>
              <p className="detail-value">{user?.email}</p>
            </div>
            <div>
              <span className="detail-label">Role</span>
              <p className="detail-value capitalize">{role}</p>
            </div>
          </div>

          <div className="button-row">
            <button type="button" className="btn-primary" onClick={() => navigate('/book')}>
              Book Appointment
            </button>
            <button type="button" className="btn-secondary" onClick={() => navigate('/my-appointments')}>
              My Appointments
            </button>
            <button type="button" className="btn-outline-dark" onClick={logout}>
              Logout
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="auth-wrapper">
      <div className="card auth-card">
        <span className="section-pill">Clinic Portal</span>
        <h1>Sign in to MediSlot</h1>
        <p className="subtitle">Book in-person or video consultations in seconds.</p>

        <form className="form-stack" onSubmit={handleSubmit}>
          {error && <div className="alert-error">{error}</div>}

          <label className="form-field">
            <span>Email Address</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="patient@medislot.com"
              required
            />
          </label>

          <label className="form-field">
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </label>

          <button type="submit" className="btn-primary btn-full" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="auth-switch">
          New to MediSlot? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </section>
  );
}

export default LoginPage;
