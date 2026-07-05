import React, { useEffect, useState } from 'react';
import { FaTimes } from 'react-icons/fa';
import api from '../api/axios';

/**
 * Full-screen overlay modal an admin uses to inspect everything about one
 * farmer: profile details + every crop/financial record they've submitted +
 * aggregated totals. Fetches GET /api/admin/farmers/:id/details on open.
 */
export default function FarmerDetailsModal({ farmerId, onClose }) {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    const fetchDetails = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/admin/farmers/${farmerId}/details`);
        if (!cancelled) setDetails(data.data);
      } catch (err) {
        if (!cancelled) setError(err.response?.data?.message || 'Failed to load farmer details');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchDetails();
    return () => { cancelled = true; };
  }, [farmerId]);

  return (
    <div className="modal-backdrop fade-in" onClick={onClose}>
      <div className="modal-panel pop-in" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}><FaTimes /></button>

        {loading && <p>Loading farmer record...</p>}
        {error && <p className="error-text">{error}</p>}

        {details && (
          <>
            <h2 style={{ marginTop: 0 }}>{details.farmer.name}</h2>
            <p style={{ color: 'var(--text-muted)', marginTop: -8 }}>{details.farmer.email} · {details.farmer.phone}</p>

            <div className="grid-2" style={{ marginBottom: 20 }}>
              <div>
                <h4>Profile</h4>
                <table className="data-table">
                  <tbody>
                    <tr><td>Land Size</td><td>{details.farmer.landSize || '-'} acres</td></tr>
                    <tr><td>Family Members</td><td>{details.farmer.familyMembers || '-'}</td></tr>
                    <tr><td>Village</td><td>{details.farmer.location?.village || '-'}</td></tr>
                    <tr><td>Taluka</td><td>{details.farmer.location?.taluka || '-'}</td></tr>
                    <tr><td>District</td><td>{details.farmer.location?.district || '-'}</td></tr>
                    <tr><td>State</td><td>{details.farmer.location?.state || '-'}</td></tr>
                    <tr><td>Pincode</td><td>{details.farmer.location?.pincode || '-'}</td></tr>
                    <tr><td>Approval Status</td><td><span className={`badge ${details.farmer.approvalStatus}`}>{details.farmer.approvalStatus}</span></td></tr>
                    <tr><td>Account</td><td>{details.farmer.isActive ? 'Active' : 'Deactivated'}</td></tr>
                    <tr><td>Registered On</td><td>{new Date(details.farmer.createdAt).toLocaleDateString()}</td></tr>
                  </tbody>
                </table>
              </div>

              <div>
                <h4>Financial Summary</h4>
                <div className="card-grid" style={{ marginBottom: 0 }}>
                  <div className="stat-card investment"><div className="label">Total Investment</div><div className="value">₹{details.summary.totalInvestment.toLocaleString('en-IN')}</div></div>
                  <div className="stat-card revenue"><div className="label">Total Revenue</div><div className="value">₹{details.summary.totalRevenue.toLocaleString('en-IN')}</div></div>
                  <div className="stat-card profit"><div className="label">Net Profit</div><div className="value">₹{details.summary.netProfit.toLocaleString('en-IN')}</div></div>
                  <div className="stat-card revenue"><div className="label">Total Records</div><div className="value">{details.summary.recordCount}</div></div>
                </div>
              </div>
            </div>

            <h4>All Crop Records ({details.crops.length})</h4>
            {details.crops.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>This farmer hasn't added any crop records yet.</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Year</th><th>Crop</th><th>Season</th><th>Investment</th><th>Revenue</th><th>Net</th><th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {details.crops.map((c) => (
                      <tr key={c._id}>
                        <td>{c.year}</td>
                        <td>{c.cropName}</td>
                        <td>{c.season}</td>
                        <td>₹{c.totalInvestment.toLocaleString('en-IN')}</td>
                        <td>₹{c.totalRevenue.toLocaleString('en-IN')}</td>
                        <td>₹{c.netProfit.toLocaleString('en-IN')}</td>
                        <td><span className={`badge ${c.status === 'profit' ? 'profit' : c.status === 'loss' ? 'loss' : ''}`}>{c.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
