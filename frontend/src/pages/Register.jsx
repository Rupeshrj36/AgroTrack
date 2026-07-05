import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FaTractor } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import LocationSelect from '../components/LocationSelect';

export default function Register() {
  const { t } = useTranslation();
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '',
    landSize: '', familyMembers: '',
    pincode: '',
  });
  const [location, setLocation] = useState({ state: '', district: '', taluka: '', village: '' });
  const [landProof, setLandProof] = useState(null);
  const [idProof, setIdProof] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!location.state || !location.district || !location.taluka || !location.village) {
      setError('Please select your full location (State, District, Taluka and Village).');
      return;
    }

    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('email', form.email);
      fd.append('phone', form.phone);
      fd.append('password', form.password);
      fd.append('landSize', form.landSize);
      fd.append('familyMembers', form.familyMembers);
      fd.append('location[village]', location.village);
      fd.append('location[taluka]', location.taluka);
      fd.append('location[district]', location.district);
      fd.append('location[state]', location.state);
      fd.append('location[pincode]', form.pincode);
      if (landProof) fd.append('landProof', landProof);
      if (idProof) fd.append('idProof', idProof);

      await register(fd);
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2500);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please check your details.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="auth-wrapper">
        <div className="auth-card" style={{ textAlign: 'center' }}>
          <h2>Registration Submitted!</h2>
          <p>{t('pendingApproval')}. You will be able to log in once an admin verifies your documents.</p>
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Redirecting to login...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-blob blob-1" />
      <div className="auth-blob blob-2" />
      <div className="auth-card fade-in-up" style={{ maxWidth: 560 }}>
        <h1><FaTractor /> {t('appName')}</h1>
        <p className="subtitle">{t('register')} — {t('tagline')}</p>

        <form onSubmit={handleSubmit}>
          <div className="grid-2">
            <div className="form-group">
              <label>{t('name')}</label>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="form-group">
              <label>{t('phone')}</label>
              <input required pattern="[0-9]{10}" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="form-group">
              <label>{t('email')}</label>
              <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="form-group">
              <label>{t('password')}</label>
              <input type="password" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>
            <div className="form-group">
              <label>{t('landSize')}</label>
              <input type="number" step="0.1" value={form.landSize} onChange={(e) => setForm({ ...form, landSize: e.target.value })} />
            </div>
            <div className="form-group">
              <label>{t('familyMembers')}</label>
              <input type="number" value={form.familyMembers} onChange={(e) => setForm({ ...form, familyMembers: e.target.value })} />
            </div>
          </div>

          <h4 style={{ margin: '10px 0' }}>Location</h4>
          <LocationSelect value={location} onChange={setLocation} />

          <div className="form-group">
            <label>Pincode</label>
            <input value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} />
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label>{t('landProof')}</label>
              <input type="file" accept=".jpg,.jpeg,.png,.pdf" onChange={(e) => setLandProof(e.target.files[0])} />
            </div>
            <div className="form-group">
              <label>{t('idProof')}</label>
              <input type="file" accept=".jpg,.jpeg,.png,.pdf" onChange={(e) => setIdProof(e.target.files[0])} />
            </div>
          </div>

          {error && <p className="error-text">{error}</p>}
          <button className="btn btn-primary btn-glow" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Submitting...' : t('register')}
          </button>
        </form>

        <p style={{ marginTop: 16, fontSize: 14 }}>
          {t('haveAccount')} <Link to="/login" style={{ color: 'var(--green-primary)', fontWeight: 600 }}>{t('login')}</Link>
        </p>
      </div>
    </div>
  );
}
