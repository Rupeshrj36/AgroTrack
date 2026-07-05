import React from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { FaTimesCircle, FaTractor } from 'react-icons/fa';

/**
 * Shown when a farmer tries to log in but their registration was rejected.
 * The reason (set by the admin) is passed via router state from Login.jsx -
 * if the page is reached directly without state (e.g. a bookmark), it falls
 * back to a generic message instead of crashing.
 */
export default function RegistrationRejected() {
  const location = useLocation();
  const navigate = useNavigate();
  const reason = location.state?.reason || 'No specific reason was provided.';

  return (
    <div className="auth-wrapper">
      <div className="auth-blob blob-1" />
      <div className="auth-blob blob-2" />
      <div className="auth-card fade-in-up" style={{ textAlign: 'center', maxWidth: 480 }}>
        <FaTimesCircle className="status-page-icon" color="var(--red)" />
        <h1><FaTractor /> AgroTrack</h1>
        <h2 style={{ color: 'var(--red)', margin: '4px 0 16px' }}>Registration Rejected</h2>

        <div className="card" style={{ textAlign: 'left', background: '#fff5f5', border: '1px solid #fecaca', marginBottom: 20 }}>
          <strong>Reason given by admin:</strong>
          <p style={{ margin: '8px 0 0' }}>{reason}</p>
        </div>

        <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 24 }}>
          You can fix the issue mentioned above (for example, re-uploading a clearer land/ID proof
          document) and submit a fresh registration, or contact your local AgroTrack administrator
          for help.
        </p>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/register" className="btn btn-primary">Register Again</Link>
          <button className="btn btn-outline" onClick={() => navigate('/login')}>Back to Login</button>
        </div>
      </div>
    </div>
  );
}
