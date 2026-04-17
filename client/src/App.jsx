import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import UserDashboard from './pages/UserDashboard';
import AnalyticsDashboard from './pages/AnalyticsDashboard';
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';

function App() {
  const user = JSON.parse(localStorage.getItem('user'));

  return (
    <Router>
      <div style={{ minHeight: '100vh', background: 'var(--gov-bg)', color: 'var(--gov-text)' }}>
        <Navbar />
        <main style={{ maxWidth: 1280, margin: '0 auto', padding: '32px 24px 48px' }}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route path="/admin" element={
              <PrivateRoute roles={['admin']}>
                <AdminDashboard />
              </PrivateRoute>
            } />

            <Route path="/user" element={
              <PrivateRoute roles={['admin', 'user']}>
                <UserDashboard />
              </PrivateRoute>
            } />

            <Route path="/analytics" element={
              <PrivateRoute roles={['admin', 'user', 'viewer']}>
                <AnalyticsDashboard />
              </PrivateRoute>
            } />

            <Route path="/" element={
              user ? (
                user.role === 'admin' ? <Navigate to="/admin" /> :
                user.role === 'viewer' ? <Navigate to="/analytics" /> :
                <Navigate to="/user" />
              ) : <Navigate to="/login" />
            } />
          </Routes>
        </main>

        {/* Government Footer */}
        <footer style={{
          background: 'var(--gov-navy-dark)',
          color: '#a0b0cc',
          padding: '20px 24px',
          fontSize: 12,
          textAlign: 'center',
          borderTop: '4px solid var(--gov-navy)'
        }}>
          <p style={{ margin: 0 }}>
            <strong style={{ color: '#fff' }}>Smart Resource Management Portal</strong> &nbsp;|&nbsp;
            Content on this website is published and managed by the Smart Resource Department &nbsp;|&nbsp;
            For queries: <span style={{ color: '#7db3ff' }}>helpdesk@smartres.gov.in</span>
          </p>
          <p style={{ margin: '6px 0 0', opacity: 0.6 }}>© 2026 Government Portal. All rights reserved.</p>
        </footer>
      </div>
    </Router>
  );
}

export default App;
