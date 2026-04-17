import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Shield, BarChart3, Database, AlertCircle, LogOut } from 'lucide-react';
import axios from 'axios';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem('user'));
  const isAuthenticated = !!localStorage.getItem('token');
  const [crisis, setCrisis] = React.useState({ active: false, message: '' });

  React.useEffect(() => {
    const checkStatus = async () => {
      try {
        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
        const res = await axios.get(`${API_URL}/api/status`);
        setCrisis({ active: res.data.crisisMode, message: res.data.message });
      } catch (err) {
        console.error(err);
      }
    };
    checkStatus();
    const interval = setInterval(checkStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
    window.location.reload();
  };

  const navLinks = [
    { path: '/admin',     label: 'Admin Control',    roles: ['admin'],              icon: Shield },
    { path: '/user',      label: 'Resources',         roles: ['admin', 'user'],      icon: Database },
    { path: '/analytics', label: 'Analytics',         roles: ['admin', 'user', 'viewer'], icon: BarChart3 },
  ];

  return (
    <>
      {/* ── Crisis Banner ── */}
      {crisis.active && (
        <div style={{
          background: '#b02020',
          color: '#fff',
          padding: '8px 16px',
          textAlign: 'center',
          fontWeight: 700,
          fontSize: 13,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
          animation: 'pulse 1.5s ease-in-out infinite',
        }}>
          <AlertCircle size={16} />
          CRISIS MODE ACTIVE: {crisis.message}
          <AlertCircle size={16} />
        </div>
      )}

      {/* ── Top Utility Bar ── */}
      <div style={{
        background: 'var(--gov-navy-dark)',
        color: '#a0b8d8',
        fontSize: 11,
        padding: '5px 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <span>🇮🇳 &nbsp;NATIONAL RESOURCE MANAGEMENT SYSTEM</span>
        <span>
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </span>
      </div>

      {/* ── Tricolour stripe ── */}
      <div className="tricolour-bar" />

      {/* ── Main Header ── */}
      <header style={{
        background: 'var(--gov-navy)',
        color: '#fff',
        padding: '0 24px',
      }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0' }}>
          {/* Logo & Title */}
          <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{
              width: 54, height: 54,
              background: 'rgba(255,255,255,0.12)',
              border: '2px solid rgba(255,255,255,0.25)',
              borderRadius: 4,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Shield size={28} color="#ffd700" />
            </div>
            <div>
              <div style={{ fontFamily: "'Noto Serif', Georgia, serif", fontSize: 18, fontWeight: 700, color: '#fff', lineHeight: 1.2 }}>
                Smart Resource Management Portal
              </div>
              <div style={{ fontSize: 11, color: '#a0c4ff', letterSpacing: '0.1em', marginTop: 3 }}>
                GOVERNMENT OF INDIA · MINISTRY OF RESOURCE MANAGEMENT
              </div>
            </div>
          </Link>

          {/* User info & logout */}
          {isAuthenticated && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>{user?.name}</div>
                <div style={{
                  fontSize: 10, color: '#a0c4ff', textTransform: 'uppercase',
                  letterSpacing: '0.12em', padding: '1px 8px',
                  background: 'rgba(255,255,255,0.1)', borderRadius: 2, display: 'inline-block', marginTop: 2
                }}>
                  {user?.role}
                </div>
              </div>
              <button onClick={handleLogout} style={{
                background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)',
                color: '#fff', padding: '8px 12px', borderRadius: 2,
                cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600,
                transition: 'background 0.2s',
              }}
              onMouseOver={e => e.currentTarget.style.background = 'rgba(192,57,43,0.6)'}
              onMouseOut={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
              title="Logout">
                <LogOut size={15} /> Logout
              </button>
            </div>
          )}

          {!isAuthenticated && (
            <div style={{ display: 'flex', gap: 8 }}>
              <Link to="/login" style={{
                color: '#a0c4ff', textDecoration: 'none', padding: '7px 16px',
                border: '1px solid rgba(255,255,255,0.2)', borderRadius: 2, fontSize: 12, fontWeight: 600,
              }}>Login</Link>
              <Link to="/register" style={{
                background: 'var(--gov-saffron)', color: '#fff', textDecoration: 'none',
                padding: '7px 16px', borderRadius: 2, fontSize: 12, fontWeight: 700,
              }}>Register</Link>
            </div>
          )}
        </div>
      </header>

      {/* ── Navigation Strip ── */}
      {isAuthenticated && (
        <nav style={{
          background: '#1e4a8a',
          borderBottom: '3px solid var(--gov-accent)',
        }}>
          <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px', display: 'flex' }}>
            {navLinks.filter(link => link.roles.includes(user?.role)).map(link => {
              const active = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 7,
                    padding: '11px 20px',
                    color: active ? '#ffd700' : '#c5d8f0',
                    textDecoration: 'none',
                    fontWeight: 600, fontSize: 13,
                    borderBottom: active ? '3px solid #ffd700' : '3px solid transparent',
                    marginBottom: -3,
                    transition: 'color 0.2s, border-color 0.2s',
                    letterSpacing: '0.03em',
                  }}
                  onMouseOver={e => { if (!active) { e.currentTarget.style.color = '#fff'; e.currentTarget.style.borderBottomColor = 'rgba(255,215,0,0.4)'; }}}
                  onMouseOut={e => { if (!active) { e.currentTarget.style.color = '#c5d8f0'; e.currentTarget.style.borderBottomColor = 'transparent'; }}}
                >
                  <link.icon size={15} />
                  {link.label}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </>
  );
};

export default Navbar;
