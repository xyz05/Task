import React, { useState, useEffect } from 'react';
import apiClient from '../api/apiClient';
import { Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS, ArcElement, Tooltip as ChartTooltip, Legend,
  CategoryScale, LinearScale, PointElement, LineElement, Title
} from 'chart.js';
import { Shield, AlertCircle, CheckCircle, Flame, RefreshCw, Map as MapIcon } from 'lucide-react';
import MapContainer from '../components/MapContainer';

ChartJS.register(ArcElement, ChartTooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, Title);

const AdminDashboard = () => {
  const [resources, setResources] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [selectedRes, setSelectedRes] = useState(null);
  const [updateVal, setUpdateVal] = useState({ available: '', used: '' });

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

  const resolveAlert = async (id) => {
    try { await apiClient.post('/alerts/resolve', { id }); fetchData(); } catch (err) { console.error(err); }
  };

  const triggerCrisis = async () => {
    if (window.confirm('ARE YOU SURE? THIS WILL TRIGGER A SYSTEM-WIDE ALARM.')) {
      try {
        await apiClient.post('/alerts/crisis', { location: 'CITY-WIDE', message: 'CRITICAL SYSTEM FAILURE: EMERGENCY RESPONSE REQUIRED' });
        fetchData();
      } catch (err) { console.error(err); }
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await apiClient.post('/resources/update', {
        id: selectedRes._id,
        available: Number(updateVal.available),
        used: Number(updateVal.used),
      });
      fetchData(); setSelectedRes(null); setUpdateVal({ available: '', used: '' });
    } catch (err) { console.error(err); }
  };

  const runStressTest = async () => {
    try { await apiClient.post('/resources/demo/stress'); fetchData(); } catch (err) { console.error(err); }
  };

  const resetSystem = async () => {
    try { await apiClient.post('/resources/demo/reset'); fetchData(); } catch (err) { console.error(err); }
  };

  const donutData = {
    labels: resources.map(r => r.type.toUpperCase()),
    datasets: [{ data: resources.map(r => r.available), backgroundColor: ['#1a3a6b', '#2a5298', '#f47920', '#138808'], borderWidth: 2, borderColor: '#fff' }]
  };

  const activeAlerts = alerts.filter(a => a.status === 'active');

  return (
    <div>
      {/* ── Page Banner ── */}
      <div style={{ borderBottom: '3px solid var(--gov-navy)', paddingBottom: 16, marginBottom: 28, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
            <Shield size={22} color="var(--gov-navy)" />
            <h1 style={{ margin: 0, fontFamily: "'Noto Serif', Georgia, serif", fontSize: 22, fontWeight: 700, color: 'var(--gov-navy)' }}>
              Admin Control Panel
            </h1>
          </div>
          <p style={{ margin: 0, fontSize: 12, color: 'var(--gov-text-muted)' }}>
            Smart Resource Management Portal · Global Surveillance &amp; Override
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button onClick={runStressTest} className="gov-btn-secondary" style={{ fontSize: 11, padding: '6px 14px' }}>Start Demo</button>
          <button onClick={resetSystem} className="gov-btn-secondary" style={{ fontSize: 11, padding: '6px 14px' }}>Reset System</button>
          <button onClick={triggerCrisis} className="gov-btn-danger" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Flame size={15} /> Trigger Crisis Mode
          </button>
        </div>
      </div>

      {/* ── Summary Stats ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 16, marginBottom: 28 }}>
        <div className="gov-stat">
          <div className="gov-stat-value">{resources.length}</div>
          <div className="gov-stat-label">Total Resource Nodes</div>
        </div>
        <div className="gov-stat" style={{ borderTopColor: activeAlerts.length ? 'var(--gov-red)' : 'var(--gov-green)' }}>
          <div className="gov-stat-value" style={{ color: activeAlerts.length ? 'var(--gov-red)' : 'var(--gov-green)' }}>{activeAlerts.length}</div>
          <div className="gov-stat-label">Active Alerts</div>
        </div>
        <div className="gov-stat">
          <div className="gov-stat-value">{resources.reduce((s, r) => s + r.available, 0)}</div>
          <div className="gov-stat-label">Total Units Available</div>
        </div>
        <div className="gov-stat">
          <div className="gov-stat-value">{resources.filter(r => r.available < 10).length}</div>
          <div className="gov-stat-label">Critical Nodes</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24, alignItems: 'start' }}>
        {/* ── Resource Table ── */}
        <div>
          <div className="gov-section-title">Resource Inventory</div>
          <div className="gov-card" style={{ overflow: 'hidden' }}>
            <table className="gov-table">
              <thead>
                <tr>
                  <th>Location</th>
                  <th>Type</th>
                  <th>Available</th>
                  <th>Utilised</th>
                  <th>Status</th>
                  <th>Utilisation</th>
                  <th style={{ width: 60 }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {resources.map(res => {
                  const total = res.available + res.used;
                  const pct = total ? Math.round((res.available / total) * 100) : 0;
                  const isCrit = res.available < 10;
                  return (
                    <tr key={res._id}>
                      <td style={{ fontWeight: 600 }}>{res.location}</td>
                      <td><span className="gov-badge gov-badge-navy">{res.type.toUpperCase()}</span></td>
                      <td style={{ fontWeight: 700, color: isCrit ? 'var(--gov-red)' : 'var(--gov-navy)' }}>{res.available}</td>
                      <td>{res.used}</td>
                      <td>
                        <span className={`gov-badge ${isCrit ? 'gov-badge-crit' : 'gov-badge-ok'}`}>
                          {isCrit ? 'CRITICAL' : 'OPERATIONAL'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div className="gov-progress-track" style={{ flex: 1 }}>
                            <div className={`gov-progress-bar ${isCrit ? 'critical' : ''}`} style={{ width: `${pct}%` }} />
                          </div>
                          <span style={{ fontSize: 11, color: 'var(--gov-text-muted)', minWidth: 28 }}>{pct}%</span>
                        </div>
                      </td>
                      <td>
                        <button onClick={() => { setSelectedRes(res); setUpdateVal({ available: res.available, used: res.used }); }}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gov-navy-light)', padding: 4 }}
                          title="Override values">
                          <RefreshCw size={15} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* ── Distribution Chart ── */}
          <div className="gov-card" style={{ padding: 24, marginTop: 24 }}>
            <div className="gov-section-title">Resource Distribution by Type</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 32, flexWrap: 'wrap' }}>
              <div style={{ width: 200, height: 200 }}>
                <Doughnut data={donutData} options={{ cutout: '70%', plugins: { legend: { display: false } } }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 24px' }}>
                {resources.map((res, i) => (
                  <div key={res._id} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 12, height: 12, flexShrink: 0, borderRadius: 2, backgroundColor: donutData.datasets[0].backgroundColor[i] }} />
                    <div>
                      <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', color: 'var(--gov-text-muted)', letterSpacing: '0.06em' }}>{res.type}</div>
                      <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--gov-navy)' }}>{res.available}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── Alerts Sidebar ── */}
        <div>
          <div className="gov-section-title" style={{ borderBottomColor: activeAlerts.length ? 'var(--gov-red)' : 'var(--gov-green)' }}>
            <AlertCircle size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'middle' }} />
            System Alerts
          </div>
          <div className="gov-card" style={{ padding: 20 }}>
            {activeAlerts.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '32px 0' }}>
                <CheckCircle size={40} color="var(--gov-green)" style={{ margin: '0 auto 12px' }} />
                <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: 'var(--gov-green)', textTransform: 'uppercase' }}>
                  No Active Threats Detected
                </p>
                <p style={{ margin: '6px 0 0', fontSize: 11, color: 'var(--gov-text-muted)' }}>All systems operational</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {activeAlerts.map(alert => (
                  <div key={alert._id} style={{
                    border: `1px solid ${alert.severity === 'high' ? '#f5c6cb' : '#ffc107'}`,
                    background: alert.severity === 'high' ? '#fff5f5' : '#fffdf0',
                    borderLeft: `4px solid ${alert.severity === 'high' ? 'var(--gov-red)' : '#f0a500'}`,
                    padding: '12px 14px', borderRadius: 2,
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                      <span className={`gov-badge ${alert.severity === 'high' ? 'gov-badge-crit' : 'gov-badge-warn'}`}>
                        {alert.severity.toUpperCase()}
                      </span>
                      <button onClick={() => resolveAlert(alert._id)} title="Resolve alert"
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gov-green)', padding: 2 }}>
                        <CheckCircle size={16} />
                      </button>
                    </div>
                    <p style={{ margin: '4px 0', fontSize: 12, fontWeight: 600, color: 'var(--gov-text)' }}>{alert.message}</p>
                    <p style={{ margin: 0, fontSize: 10, fontWeight: 700, textTransform: 'uppercase', color: 'var(--gov-text-muted)', letterSpacing: '0.08em' }}>
                      📍 {alert.location}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Geospatial Map ── */}
      <div style={{ marginTop: 28 }}>
        <div className="gov-section-title">
          <MapIcon size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'middle' }} />
          Geospatial Overview
        </div>
        <div className="gov-card" style={{ padding: 20 }}>
          <p style={{ margin: '0 0 14px', fontSize: 11, color: 'var(--gov-text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Click any marker for resource or alert details. Red markers = Active Alerts.
          </p>
          <div style={{ height: 500, width: '100%' }}>
            <MapContainer resources={resources} alerts={alerts} />
          </div>
        </div>
      </div>

      {/* ── Override Modal ── */}
      {selectedRes && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(10,20,40,0.65)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: 24,
        }}>
          <div style={{ background: '#fff', border: '2px solid var(--gov-navy)', borderRadius: 4, width: '100%', maxWidth: 480, padding: 32 }}>
            <div style={{ borderBottom: '2px solid var(--gov-navy)', paddingBottom: 12, marginBottom: 24 }}>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--gov-navy)', fontFamily: "'Noto Serif', serif" }}>
                Manual Override — {selectedRes.location}
              </h3>
              <p style={{ margin: '4px 0 0', fontSize: 11, color: 'var(--gov-text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Authorised Personnel Only
              </p>
            </div>
            <form onSubmit={handleUpdate}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
                <div>
                  <label className="gov-label">Available Quantity</label>
                  <input type="number" className="gov-input" value={updateVal.available}
                    onChange={e => setUpdateVal({ ...updateVal, available: e.target.value })} placeholder={selectedRes.available} />
                </div>
                <div>
                  <label className="gov-label">Utilised Quantity</label>
                  <input type="number" className="gov-input" value={updateVal.used}
                    onChange={e => setUpdateVal({ ...updateVal, used: e.target.value })} placeholder={selectedRes.used} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button type="button" onClick={() => setSelectedRes(null)} className="gov-btn-secondary" style={{ flex: 1 }}>Discard</button>
                <button type="submit" className="gov-btn-primary" style={{ flex: 2 }}>Apply Override</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
