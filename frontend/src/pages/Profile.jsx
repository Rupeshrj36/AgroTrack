import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaEdit, FaTimes } from 'react-icons/fa';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import LocationSelect from '../components/LocationSelect';
import api from '../api/axios';

const normalizeLocation = (loc) => ({
  state: loc?.state || '',
  district: loc?.district || '',
  taluka: loc?.taluka || '',
  village: loc?.village || '',
  pincode: loc?.pincode || '',
});

export default function Profile() {
  const { t } = useTranslation();
  const [profile, setProfile] = useState(null); // the saved/current profile - always shown by default
  const [form, setForm] = useState(null); // draft edits, only used while isEditing
  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadProfile = async () => {
    const { data } = await api.get('/farmers/profile');
    setProfile({ ...data.data, location: normalizeLocation(data.data.location) });
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const startEditing = () => {
    setForm({ ...profile, location: { ...profile.location } });
    setIsEditing(true);
    setMessage('');
    setError('');
  };

  const cancelEditing = () => {
    setIsEditing(false);
    setForm(null);
    setError('');
  };

  const handleChange = (path, value) => {
    setForm((prev) => {
      const updated = { ...prev };
      if (path.includes('.')) {
        const [parent, child] = path.split('.');
        updated[parent] = { ...updated[parent], [child]: value };
      } else {
        updated[path] = value;
      }
      return updated;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      const { data } = await api.put('/farmers/profile', {
        name: form.name,
        landSize: form.landSize,
        familyMembers: form.familyMembers,
        location: form.location,
      });
      setProfile({ ...data.data, location: normalizeLocation(data.data.location) });
      setMessage(data.message);
      setIsEditing(false);
      setForm(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit profile change request');
    }
  };

  if (!profile) return <p style={{ padding: 24 }}>Loading...</p>;

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">
        <Topbar title={t('profile')} />

        {profile.profileChangeStatus === 'pending' && (
          <div className="card fade-in-up" style={{ marginBottom: 16, borderLeft: '4px solid var(--amber)', background: '#fff8e1' }}>
            <strong>Your profile changes are pending admin approval.</strong>
            <p style={{ margin: '6px 0 0', fontSize: 13, color: 'var(--text-muted)' }}>
              You'll see the updated details here once an admin reviews the request.
            </p>
          </div>
        )}
        {profile.profileChangeStatus === 'rejected' && (
          <div className="card fade-in-up" style={{ marginBottom: 16, borderLeft: '4px solid var(--red)', background: '#ffebee' }}>
            <strong>Your last profile change request was rejected.</strong>
            <p style={{ margin: '6px 0 0', fontSize: 13 }}>Reason: {profile.profileChangeRejectionReason || 'Not specified'}</p>
          </div>
        )}

        <div className="card fade-in-up" style={{ maxWidth: 640 }}>
          {!isEditing ? (
            // ---------- VIEW MODE (default): show current info, read-only ----------
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
                <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 0, maxWidth: 420 }}>
                  🔒 This is your current information on file. Personal details require admin approval to change.
                </p>
                <button className="btn btn-primary" onClick={startEditing}><FaEdit /> Edit Information</button>
              </div>

              {message && <p style={{ color: 'var(--green-primary)', fontSize: 13 }}>{message}</p>}

              <table className="data-table" style={{ marginTop: 10 }}>
                <tbody>
                  <tr><td>{t('name')}</td><td><strong>{profile.name}</strong></td></tr>
                  <tr><td>Email</td><td>{profile.email}</td></tr>
                  <tr><td>{t('phone')}</td><td>{profile.phone}</td></tr>
                  <tr><td>{t('landSize')}</td><td>{profile.landSize || '-'} acres</td></tr>
                  <tr><td>{t('familyMembers')}</td><td>{profile.familyMembers || '-'}</td></tr>
                  <tr><td>{t('village')}</td><td>{profile.location.village || '-'}</td></tr>
                  <tr><td>Taluka</td><td>{profile.location.taluka || '-'}</td></tr>
                  <tr><td>{t('district')}</td><td>{profile.location.district || '-'}</td></tr>
                  <tr><td>{t('state')}</td><td>{profile.location.state || '-'}</td></tr>
                  <tr><td>Pincode</td><td>{profile.location.pincode || '-'}</td></tr>
                </tbody>
              </table>
            </>
          ) : (
            // ---------- EDIT MODE: only entered when the farmer clicks "Edit Information" ----------
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 10 }}>
                <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>
                  Editing your information. Changes are submitted for admin approval, not applied instantly.
                </p>
                <button type="button" className="btn btn-outline" onClick={cancelEditing}><FaTimes /> Cancel</button>
              </div>

              <div className="form-group">
                <label>{t('name')}</label>
                <input value={form.name} onChange={(e) => handleChange('name', e.target.value)} />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label>{t('landSize')}</label>
                  <input type="number" step="0.1" value={form.landSize || ''} onChange={(e) => handleChange('landSize', Number(e.target.value))} />
                </div>
                <div className="form-group">
                  <label>{t('familyMembers')}</label>
                  <input type="number" value={form.familyMembers || ''} onChange={(e) => handleChange('familyMembers', Number(e.target.value))} />
                </div>
              </div>

              <h4 style={{ margin: '10px 0' }}>Location</h4>
              <LocationSelect value={form.location} onChange={(loc) => handleChange('location', loc)} />

              <div className="form-group">
                <label>Pincode</label>
                <input value={form.location?.pincode || ''} onChange={(e) => handleChange('location.pincode', e.target.value)} />
              </div>

              {error && <p className="error-text">{error}</p>}

              <button className="btn btn-primary" type="submit">Submit for Approval</button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
