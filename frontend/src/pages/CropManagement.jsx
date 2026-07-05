import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import CropForm from '../components/CropForm';
import api from '../api/axios';

export default function CropManagement() {
  const { t } = useTranslation();
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingCrop, setEditingCrop] = useState(null);
  const [yearFilter, setYearFilter] = useState('');
  const [farmerLandSize, setFarmerLandSize] = useState(null);

  const fetchCrops = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/crops', { params: yearFilter ? { year: yearFilter } : {} });
      setCrops(data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load crop records');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCrops();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [yearFilter]);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await api.get('/farmers/profile');
        setFarmerLandSize(data.data.landSize || null);
      } catch {
        // non-critical - CropForm just won't show the land size hint
      }
    };
    fetchProfile();
  }, []);

  const handleAdd = async (form) => {
    await api.post('/crops', form);
    setShowForm(false);
    fetchCrops();
  };

  const handleUpdate = async (form) => {
    await api.put(`/crops/${editingCrop._id}`, form);
    setEditingCrop(null);
    fetchCrops();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this crop record? This cannot be undone.')) return;
    await api.delete(`/crops/${id}`);
    fetchCrops();
  };

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">
        <Topbar title={t('crops')} />

        <div className="card fade-in-up" style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
              <label style={{ fontSize: 13 }}>Filter by year:</label>
              <input
                type="number"
                placeholder="e.g. 2024"
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
                style={{ width: 120, padding: 8, borderRadius: 6, border: '1px solid var(--border)' }}
              />
            </div>
            <button className="btn btn-primary" onClick={() => { setShowForm(!showForm); setEditingCrop(null); }}>
              {showForm ? 'Close Form' : `+ ${t('addCrop')}`}
            </button>
          </div>

          {showForm && (
            <div style={{ marginTop: 20, borderTop: '1px solid var(--border)', paddingTop: 20 }}>
              <CropForm onSubmit={handleAdd} onCancel={() => setShowForm(false)} farmerLandSize={farmerLandSize} />
            </div>
          )}
        </div>

        {editingCrop && (
          <div className="card fade-in-up" style={{ marginBottom: 20 }}>
            <h3>Edit Crop Record</h3>
            <CropForm initialData={editingCrop} onSubmit={handleUpdate} onCancel={() => setEditingCrop(null)} farmerLandSize={farmerLandSize} />
          </div>
        )}

        <div className="card fade-in-up">
          {loading && <p>Loading...</p>}
          {error && <p className="error-text">{error}</p>}
          {!loading && crops.length === 0 && <p>No crop records found. Add your first record above.</p>}

          {!loading && crops.length > 0 && (
            <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t('year')}</th>
                  <th>{t('cropName')}</th>
                  <th>{t('season')}</th>
                  <th>{t('totalInvestment')}</th>
                  <th>{t('totalRevenue')}</th>
                  <th>{t('netProfit')}</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {crops.map((c) => (
                  <tr key={c._id}>
                    <td>{c.year}</td>
                    <td>{c.cropName}</td>
                    <td>{c.season}</td>
                    <td>₹{c.totalInvestment.toLocaleString('en-IN')}</td>
                    <td>₹{c.totalRevenue.toLocaleString('en-IN')}</td>
                    <td>₹{c.netProfit.toLocaleString('en-IN')}</td>
                    <td>
                      <span className={`badge ${c.status === 'profit' ? 'profit' : c.status === 'loss' ? 'loss' : ''}`}>
                        {c.status}
                      </span>
                    </td>
                    <td>
                      <button className="btn btn-outline" style={{ marginRight: 6, padding: '6px 10px' }} onClick={() => { setEditingCrop(c); setShowForm(false); }}>
                        Edit
                      </button>
                      <button className="btn btn-danger" style={{ padding: '6px 10px' }} onClick={() => handleDelete(c._id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
