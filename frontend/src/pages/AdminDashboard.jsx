import React, { useEffect, useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import StatCard from '../components/StatCard';
import FarmerDetailsModal from '../components/FarmerDetailsModal';
import api from '../api/axios';

export default function AdminDashboard() {
  const { t } = useTranslation();
  const [stats, setStats] = useState(null);
  const [allFarmers, setAllFarmers] = useState([]);
  const [statusFilter, setStatusFilter] = useState(''); // '' = All, so active/approved farmers are visible by default
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [viewingFarmerId, setViewingFarmerId] = useState(null);
  const [rejectingId, setRejectingId] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [profileRequests, setProfileRequests] = useState([]);
  const [rejectingProfileId, setRejectingProfileId] = useState(null);
  const [profileRejectReason, setProfileRejectReason] = useState('');
  const [openingDoc, setOpeningDoc] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    // Always fetch the FULL farmer list (no status param) so pending vs.
    // all-farmers can be split and displayed independently in the UI,
    // instead of one dropdown hiding everyone else by default.
    const [statsRes, farmersRes, profileReqRes] = await Promise.all([
      api.get('/admin/stats'),
      api.get('/admin/farmers'),
      api.get('/admin/profile-requests'),
    ]);
    setStats(statsRes.data.data);
    setAllFarmers(farmersRes.data.data);
    setProfileRequests(profileReqRes.data.data);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const pendingFarmers = useMemo(() => allFarmers.filter((f) => f.approvalStatus === 'pending'), [allFarmers]);

  const visibleFarmers = useMemo(() => {
    let list = allFarmers;
    if (statusFilter) list = list.filter((f) => f.approvalStatus === statusFilter);
    if (searchTerm.trim()) {
      const q = searchTerm.trim().toLowerCase();
      list = list.filter(
        (f) =>
          f.name.toLowerCase().includes(q) ||
          f.email.toLowerCase().includes(q) ||
          f.location?.village?.toLowerCase().includes(q) ||
          f.location?.district?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [allFarmers, statusFilter, searchTerm]);

  const handleApprove = async (id) => {
    await api.put(`/admin/farmers/${id}/approve`);
    fetchData();
  };

  const handleReject = async (id) => {
    await api.put(`/admin/farmers/${id}/reject`, { reason: rejectReason });
    setRejectingId(null);
    setRejectReason('');
    fetchData();
  };

  const handleToggleActive = async (id) => {
    await api.put(`/admin/farmers/${id}/toggle-active`);
    fetchData();
  };

  const handleApproveProfileChange = async (id) => {
    await api.put(`/admin/profile-requests/${id}/approve`);
    fetchData();
  };

  const handleRejectProfileChange = async (id) => {
    await api.put(`/admin/profile-requests/${id}/reject`, { reason: profileRejectReason });
    setRejectingProfileId(null);
    setProfileRejectReason('');
    fetchData();
  };

  // Documents are private, so we can't use a plain <a href="/uploads/...">
  // (that has no auth header and previously fell through to the SPA's
  // catch-all route, redirecting to /login). Instead we fetch the file as
  // an authenticated blob and open it in a new tab.
  const handleViewDocument = async (filename) => {
    setOpeningDoc(filename);
    try {
      const response = await api.get(`/admin/documents/${filename}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(response.data);
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      alert('Could not open document. It may have been removed.');
    } finally {
      setOpeningDoc(null);
    }
  };

  const renderDocButtons = (f) => (
    <>
      {f.documents?.landProofUrl ? (
        <button className="btn-link" disabled={openingDoc === f.documents.landProofUrl} onClick={() => handleViewDocument(f.documents.landProofUrl)}>
          {openingDoc === f.documents.landProofUrl ? 'Opening...' : 'View Land Proof'}
        </button>
      ) : 'No land proof'}
      <br />
      {f.documents?.idProofUrl ? (
        <button className="btn-link" disabled={openingDoc === f.documents.idProofUrl} onClick={() => handleViewDocument(f.documents.idProofUrl)}>
          {openingDoc === f.documents.idProofUrl ? 'Opening...' : 'View ID Proof'}
        </button>
      ) : 'No ID proof'}
    </>
  );

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">
        <Topbar title={t('adminPanel')} />

        {stats && (
          <div className="card-grid">
            <StatCard label="Total Farmers" value={stats.totalFarmers} type="investment" currency={false} />
            <StatCard label="Pending Approvals" value={stats.pendingApprovals} type="loss" currency={false} />
            <StatCard label="Approved Farmers" value={stats.approvedFarmers} type="profit" currency={false} />
            <StatCard label="Total Crop Records" value={stats.totalCropRecords} type="revenue" currency={false} />
          </div>
        )}

        {profileRequests.length > 0 && (
          <div className="card fade-in-up" style={{ marginBottom: 20, borderLeft: '4px solid var(--amber)' }}>
            <h3 style={{ marginTop: 0 }}>⚠️ Pending Profile Change Requests ({profileRequests.length})</h3>
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              Farmers cannot edit their personal information directly — review and approve changes below.
            </p>
            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr><th>Farmer</th><th>Requested Changes</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {profileRequests.map((f) => (
                    <tr key={f._id}>
                      <td>{f.name}<br /><span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{f.email}</span></td>
                      <td style={{ fontSize: 12 }}>
                        {Object.entries(f.pendingProfileChanges || {}).map(([key, val]) => (
                          <div key={key}><strong>{key}:</strong> {typeof val === 'object' ? JSON.stringify(val) : String(val)}</div>
                        ))}
                      </td>
                      <td>
                        <button className="btn btn-primary" style={{ padding: '6px 10px', marginRight: 6 }} onClick={() => handleApproveProfileChange(f._id)}>Approve</button>
                        <button className="btn btn-danger" style={{ padding: '6px 10px' }} onClick={() => setRejectingProfileId(f._id)}>Reject</button>
                        {rejectingProfileId === f._id && (
                          <div style={{ marginTop: 8 }}>
                            <input
                              placeholder="Reason for rejection"
                              value={profileRejectReason}
                              onChange={(e) => setProfileRejectReason(e.target.value)}
                              style={{ padding: 6, borderRadius: 6, border: '1px solid var(--border)', marginRight: 6 }}
                            />
                            <button className="btn btn-danger" style={{ padding: '6px 10px' }} onClick={() => handleRejectProfileChange(f._id)}>Confirm</button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {pendingFarmers.length > 0 && (
          <div className="card fade-in-up" style={{ marginBottom: 20, borderLeft: '4px solid var(--sky)' }}>
            <h3 style={{ marginTop: 0 }}>🆕 New Farmer Registrations Awaiting Verification ({pendingFarmers.length})</h3>
            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr><th>Name</th><th>Location</th><th>Documents</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {pendingFarmers.map((f) => (
                    <tr key={f._id}>
                      <td>{f.name}<br /><span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{f.email}</span></td>
                      <td>{f.location?.village}, {f.location?.district}</td>
                      <td>{renderDocButtons(f)}</td>
                      <td>
                        <button className="btn btn-primary" style={{ padding: '6px 10px', marginRight: 6 }} onClick={() => handleApprove(f._id)}>Approve</button>
                        <button className="btn btn-danger" style={{ padding: '6px 10px' }} onClick={() => setRejectingId(f._id)}>Reject</button>
                        <button className="btn btn-outline" style={{ padding: '6px 10px', marginLeft: 6 }} onClick={() => setViewingFarmerId(f._id)}>View Record</button>
                        {rejectingId === f._id && (
                          <div style={{ marginTop: 8 }}>
                            <input
                              placeholder="Reason for rejection"
                              value={rejectReason}
                              onChange={(e) => setRejectReason(e.target.value)}
                              style={{ padding: 6, borderRadius: 6, border: '1px solid var(--border)', marginRight: 6 }}
                            />
                            <button className="btn btn-danger" style={{ padding: '6px 10px' }} onClick={() => handleReject(f._id)}>Confirm</button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="card fade-in-up">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
            <h3 style={{ margin: 0 }}>All Farmers ({visibleFarmers.length})</h3>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <input
                placeholder="Search by name, email, village..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ padding: 8, borderRadius: 8, border: '1px solid var(--border)', minWidth: 220 }}
              />
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ padding: 8, borderRadius: 8 }}>
                <option value="">All Statuses</option>
                <option value="approved">Approved</option>
                <option value="pending">Pending</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>

          {loading && <p>Loading...</p>}
          {!loading && visibleFarmers.length === 0 && <p>No farmers match this filter/search.</p>}

          {!loading && visibleFarmers.length > 0 && (
            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th><th>Location</th><th>Land Size</th><th>Documents</th><th>Status</th><th>Account</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleFarmers.map((f) => (
                    <tr key={f._id}>
                      <td>{f.name}<br /><span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{f.email}</span></td>
                      <td>{f.location?.village}, {f.location?.district}</td>
                      <td>{f.landSize || '-'} acres</td>
                      <td>{renderDocButtons(f)}</td>
                      <td><span className={`badge ${f.approvalStatus}`}>{f.approvalStatus}</span></td>
                      <td><span className={`badge ${f.isActive ? 'active-badge' : 'inactive-badge'}`}>{f.isActive ? 'Active' : 'Deactivated'}</span></td>
                      <td>
                        {f.approvalStatus === 'pending' && (
                          <>
                            <button className="btn btn-primary" style={{ padding: '6px 10px', marginRight: 6 }} onClick={() => handleApprove(f._id)}>Approve</button>
                            <button className="btn btn-danger" style={{ padding: '6px 10px' }} onClick={() => setRejectingId(f._id)}>Reject</button>
                          </>
                        )}
                        {f.approvalStatus !== 'pending' && (
                          <button className="btn btn-outline" style={{ padding: '6px 10px', marginRight: 6 }} onClick={() => handleToggleActive(f._id)}>
                            {f.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                        )}
                        <button className="btn btn-outline" style={{ padding: '6px 10px', marginTop: 6 }} onClick={() => setViewingFarmerId(f._id)}>
                          View Full Record
                        </button>
                        {rejectingId === f._id && (
                          <div style={{ marginTop: 8 }}>
                            <input
                              placeholder="Reason for rejection"
                              value={rejectReason}
                              onChange={(e) => setRejectReason(e.target.value)}
                              style={{ padding: 6, borderRadius: 6, border: '1px solid var(--border)', marginRight: 6 }}
                            />
                            <button className="btn btn-danger" style={{ padding: '6px 10px' }} onClick={() => handleReject(f._id)}>Confirm</button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {viewingFarmerId && (
          <FarmerDetailsModal farmerId={viewingFarmerId} onClose={() => setViewingFarmerId(null)} />
        )}
      </main>
    </div>
  );
}
