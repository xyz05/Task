import React, { useState, useEffect } from 'react';
import apiClient from '../api/apiClient';
import { ShieldAlert, AlertCircle, Info, Send, CheckCircle2, Phone } from 'lucide-react';

const UserDashboard = () => {
  const [resources, setResources] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [reportForm, setReportForm] = useState({ type: 'shortage', message: '', location: '' });
  const [isReporting, setIsReporting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [resData, alertData] = await Promise.all([
        apiClient.get('/resources'),
        apiClient.get('/alerts'),
      ]);
      setResources(resData.data);
      setAlerts(alertData.data);
    } catch (err) { console.error(err); }
  };

  const handleEmergency = async () => {
    if (window.confirm('CONFIRM EMERGENCY: This will alert all system administrators immediately.')) {
      try {
        await apiClient.post('/alerts/create', {
          type: 'emergency', severity: 'high', location: 'USER_CURRENT_LOC',
          message: 'USER-INITIATED EMERGENCY SIGNAL: IMMEDIATE ATTENTION REQUIRED.',
        });
        alert('Emergency signal sent. Stay where you are.');
        fetchData();
      } catch (err) { console.error(err); }
    }
  };

  const handleReport = async (e) => {
    e.preventDefault();
    try {
      await apiClient.post('/alerts/create', { ...reportForm, severity: 'medium', status: 'active' });
      setIsReporting(false);
      setReportForm({ type: 'shortage', message: '', location: '' });
      fetchData();
      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 4000);
    } catch (err) { console.error(err); }
  };

  const activeAlerts = alerts.filter(a => a.status === 'active');

  return (
    <div style={{ maxWidth: 760, margin: '0 auto' }}>
      {/* ── Page Banner ── */}
      <div style={{ borderBottom: '3px solid var(--gov-navy)', paddingBottom: 14, marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontFamily: "'Noto Serif', Georgia, serif", fontSize: 20, fontWeight: 700, color: 'var(--gov-navy)' }}>
          Citizen Resource Portal
        </h1>
        <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--gov-text-muted)' }}>
          Smart Resource Management System · Real-time monitoring and emergency reporting
        </p>
      </div>

      {/* ── Success Banner ── */}
      {submitted && (
        <div style={{
          background: '#d4edda', border: '1px solid #c3e6cb', borderLeft: '4px solid var(--gov-green)',
          color: '#155724', padding: '12px 16px', marginBottom: 20, borderRadius: 2,
          fontWeight: 600, fontSize: 13,
        }}>
          ✓ Report submitted successfully. Our team will review it shortly.
        </div>
      )}

      {/* ── SOS Emergency Section ── */}
      <div className="gov-card" style={{ marginBottom: 24, overflow: 'hidden' }}>
        <div style={{ background: 'var(--gov-red)', padding: '10px 20px', display: 'flex', alignItems: 'center', gap: 8 }}>
          <ShieldAlert size={16} color="#fff" />
          <span style={{ color: '#fff', fontWeight: 700, fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            Emergency Services
          </span>
        </div>
        <div style={{ padding: '20px 20px', display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ flex: 1, minWidth: 220 }}>
            <p style={{ margin: '0 0 8px', fontWeight: 700, fontSize: 14, color: 'var(--gov-text)' }}>
              Send SOS Emergency Signal
            </p>
            <p style={{ margin: 0, fontSize: 12, color: 'var(--gov-text-muted)', lineHeight: 1.5 }}>
              Use this only in a genuine emergency. Activating this will immediately alert all system administrators and emergency services.
            </p>
          </div>
          <button onClick={handleEmergency} style={{
            background: 'var(--gov-red)', color: '#fff', border: '3px solid #8b0000',
            borderRadius: 4, padding: '18px 32px', fontWeight: 700, fontSize: 15,
            cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
            minWidth: 160, transition: 'background 0.2s',
            fontFamily: "'Noto Sans', sans-serif", letterSpacing: '0.06em', textTransform: 'uppercase',
          }}
          onMouseOver={e => e.currentTarget.style.background = '#8b0000'}
          onMouseOut={e => e.currentTarget.style.background = 'var(--gov-red)'}
          >
            <ShieldAlert size={28} />
            SOS Emergency
          </button>
        </div>
        <div style={{ background: '#fff8f8', borderTop: '1px solid #f5c6cb', padding: '8px 20px', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Phone size={13} color="var(--gov-red)" />
          <span style={{ fontSize: 11, color: 'var(--gov-red)', fontWeight: 600 }}>
            Emergency Helpline: 112 · Disaster Management: 1070 · Police: 100
          </span>
        </div>
      </div>

      {/* ── Resource Availability ── */}
      <div style={{ marginBottom: 24 }}>
        <div className="gov-section-title">
          <Info size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'middle' }} />
          Resource Availability Status
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12 }}>
          {resources.map(res => {
            const isCrit = res.available < 10;
            return (
              <div key={res._id} className="gov-stat" style={{ borderTopColor: isCrit ? 'var(--gov-red)' : 'var(--gov-navy)' }}>
                <div style={{ marginBottom: 4 }}>
                  <span className={`gov-badge ${isCrit ? 'gov-badge-crit' : 'gov-badge-navy'}`}>{res.type.toUpperCase()}</span>
                </div>
                <div className="gov-stat-value" style={{ color: isCrit ? 'var(--gov-red)' : 'var(--gov-navy)' }}>
                  {res.available}
                </div>
                <div className="gov-stat-label">Units Available</div>
                <div style={{ marginTop: 6 }} className="gov-progress-track">
                  <div className={`gov-progress-bar ${isCrit ? 'critical' : ''}`}
                    style={{ width: `${Math.min(100, (res.available / (res.available + res.used || 1)) * 100)}%` }} />
                </div>
                <div style={{ fontSize: 10, color: 'var(--gov-text-muted)', marginTop: 4 }}>{res.location}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Active Alerts ── */}
      <div style={{ marginBottom: 24 }}>
        <div className="gov-section-title" style={{ borderBottomColor: activeAlerts.length ? '#f0a500' : 'var(--gov-green)' }}>
          <AlertCircle size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'middle' }} />
          Active System Alerts
        </div>
        {activeAlerts.length === 0 ? (
          <div className="gov-card" style={{ padding: 24, textAlign: 'center' }}>
            <CheckCircle2 size={36} color="var(--gov-green)" style={{ margin: '0 auto 10px' }} />
            <p style={{ margin: 0, fontWeight: 700, color: 'var(--gov-green)', fontSize: 13, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              All Systems Operational
            </p>
            <p style={{ margin: '4px 0 0', fontSize: 11, color: 'var(--gov-text-muted)' }}>No active alerts at this time</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {activeAlerts.slice(0, 3).map(alert => (
              <div key={alert._id} style={{
                borderLeft: '4px solid #f0a500', background: '#fffdf0',
                border: '1px solid #ffe89a', borderLeft: '4px solid #f0a500',
                padding: '12px 16px', borderRadius: 2, display: 'flex', gap: 12, alignItems: 'flex-start',
              }}>
                <AlertCircle size={16} color="#c08000" style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <p style={{ margin: '0 0 4px', fontWeight: 600, fontSize: 13, color: 'var(--gov-text)' }}>{alert.message}</p>
                  <p style={{ margin: 0, fontSize: 10, color: 'var(--gov-text-muted)', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.06em' }}>
                    Location: {alert.location}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Report Issue ── */}
      <div>
        <div className="gov-section-title">
          <Send size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'middle' }} />
          Report Facility Issue
        </div>
        {!isReporting ? (
          <button onClick={() => setIsReporting(true)} className="gov-btn-secondary"
            style={{ width: '100%', padding: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontSize: 13 }}>
            <Send size={15} /> Submit Issue Report
          </button>
        ) : (
          <div className="gov-card" style={{ padding: 24 }}>
            <form onSubmit={handleReport}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                <div>
                  <label className="gov-label">Issue Type</label>
                  <select className="gov-input" value={reportForm.type} onChange={e => setReportForm({ ...reportForm, type: e.target.value })}>
                    <option value="shortage">Resource Shortage</option>
                    <option value="emergency">Maintenance Required</option>
                  </select>
                </div>
                <div>
                  <label className="gov-label">Locality / Location</label>
                  <input type="text" className="gov-input" value={reportForm.location}
                    onChange={e => setReportForm({ ...reportForm, location: e.target.value })}
                    placeholder="Enter locality" required />
                </div>
              </div>
              <div style={{ marginBottom: 20 }}>
                <label className="gov-label">Detailed Description</label>
                <textarea className="gov-input" style={{ height: 90, resize: 'vertical' }}
                  value={reportForm.message} onChange={e => setReportForm({ ...reportForm, message: e.target.value })}
                  placeholder="Describe the issue in detail..." required />
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button type="button" onClick={() => setIsReporting(false)} className="gov-btn-secondary" style={{ flex: 1 }}>Cancel</button>
                <button type="submit" className="gov-btn-primary" style={{ flex: 2 }}>Submit Report</button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;
