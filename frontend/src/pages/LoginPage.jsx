import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Temporary demonstration authentication helper.
 * Replace this function with a real POST /api/v1/auth/login API call in Task 3.
 */
function demoAuthenticate(email, password) {
  if (!email.trim() || !password.trim()) {
    return { success: false, message: 'Please enter both email and password.' };
  }

  return {
    success: true,
    user: { email: email.trim(), name: email.split('@')[0] },
    token: 'demo-jwt-token-task1',
    role: 'patient',
  };
}

function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const { user, token, role, login, logout } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const result = demoAuthenticate(email, password);
    if (!result.success) {
      setError(result.message);
      return;
    }

    login(result.user, result.token, result.role);
    navigate('/book');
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
              placeholder="patient@example.com"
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

          <button type="submit" className="btn-primary btn-full">
            Sign In
          </button>
        </form>
      </div>
    </section>
  );
}

export default LoginPage;
