import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import apiClient from '../api/apiClient';
import { UserPlus, Shield } from 'lucide-react';

const Register = () => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await apiClient.post('/auth/register', formData);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      navigate('/');
      window.location.reload();
    } catch (err) {
      console.error('Registration error:', err.response?.data || err.message);
      setError(err.response?.data?.msg || 'Registration failed. Please try again.');
    }
  };

  return (
    <div style={{ maxWidth: 460, margin: '48px auto' }}>
      {/* Header plaque */}
      <div style={{
        background: 'var(--gov-navy)', color: '#fff',
        padding: '20px 32px', display: 'flex', alignItems: 'center', gap: 16,
        borderRadius: '4px 4px 0 0',
      }}>
        <div style={{
          width: 48, height: 48, background: 'rgba(255,255,255,0.12)',
          border: '2px solid rgba(255,255,255,0.2)', borderRadius: 4,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Shield size={26} color="#ffd700" />
        </div>
        <div>
          <div style={{ fontFamily: "'Noto Serif', Georgia, serif", fontSize: 17, fontWeight: 700 }}>New User Registration</div>
          <div style={{ fontSize: 10, color: '#a0c4ff', letterSpacing: '0.10em', marginTop: 2 }}>SMART RESOURCE PORTAL</div>
        </div>
      </div>

      {/* Tricolour accent */}
      <div className="tricolour-bar" />

      {/* Form card */}
      <div style={{ background: '#fff', border: '1px solid var(--gov-border)', borderTop: 'none', padding: '32px' }}>
        {error && (
          <div style={{
            background: 'var(--gov-red-light)', border: '1px solid #f5c6cb',
            color: 'var(--gov-red)', padding: '10px 14px', borderRadius: 2,
            fontSize: 13, marginBottom: 20,
          }}>{error}</div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 18 }}>
            <label className="gov-label">Full Name (as per official records)</label>
            <input
              type="text"
              className="gov-input"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              placeholder="Enter full name"
            />
          </div>
          <div style={{ marginBottom: 18 }}>
            <label className="gov-label">Official Email Address</label>
            <input
              type="email"
              className="gov-input"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
              placeholder="username@department.gov.in"
            />
          </div>
          <div style={{ marginBottom: 28 }}>
            <label className="gov-label">Create Password</label>
            <input
              type="password"
              className="gov-input"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
              placeholder="Min. 8 characters"
            />
          </div>
          <button type="submit" className="gov-btn-primary" style={{ width: '100%', padding: '12px', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <UserPlus size={16} /> SUBMIT REGISTRATION
          </button>
        </form>

        <p style={{ marginTop: 24, textAlign: 'center', fontSize: 13, color: 'var(--gov-text-muted)' }}>
          Already registered?{' '}
          <Link to="/login" style={{ color: 'var(--gov-navy-light)', fontWeight: 600 }}>Login here</Link>
        </p>
      </div>

      {/* Official notice */}
      <div style={{
        background: '#fffbea', border: '1px solid #dec550', borderTop: 'none',
        padding: '10px 16px', fontSize: 11, color: '#7a6000', borderRadius: '0 0 4px 4px',
      }}>
        ⚠ This is a restricted government portal. Unauthorized access is a criminal offence under the IT Act, 2000.
      </div>
    </div>
  );
};

export default Register;
