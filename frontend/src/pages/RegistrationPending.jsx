import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaHourglassHalf, FaTractor } from 'react-icons/fa';

/**
 * Shown when a farmer whose account is still awaiting admin verification
 * tries to log in - gives clear next-step expectations instead of a bare
 * error message.
 */
export default function RegistrationPending() {
  const navigate = useNavigate();

  return (
    <div className="auth-wrapper">
      <div className="auth-blob blob-1" />
      <div className="auth-blob blob-2" />
      <div className="auth-card fade-in-up" style={{ textAlign: 'center', maxWidth: 460 }}>
        <FaHourglassHalf className="status-page-icon" color="var(--amber)" />
        <h1><FaTractor /> AgroTrack</h1>
        <h2 style={{ color: '#b45309', margin: '4px 0 16px' }}>Verification In Progress</h2>

        <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 24 }}>
          Your registration was received and is waiting for an admin to verify your land and ID
          documents. This usually takes a short while - please check back later and try logging
          in again once you've been approved.
        </p>

        <button className="btn btn-primary" onClick={() => navigate('/login')}>Back to Login</button>
      </div>
    </div>
  );
}
