import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FaTractor } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { t } = useTranslation();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      navigate(user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      const code = err.response?.data?.code;
      if (code === 'ACCOUNT_REJECTED') {
        navigate('/registration-rejected', { state: { reason: err.response.data.rejectionReason } });
      } else if (code === 'ACCOUNT_PENDING') {
        navigate('/registration-pending');
      } else {
        setError(err.response?.data?.message || 'Login failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-blob blob-1" />
      <div className="auth-blob blob-2" />
      <div className="auth-card fade-in-up">
        <h1>
          <FaTractor /> {t('appName')}
        </h1>
        <p className="subtitle">{t('tagline')}</p>
        <h3>{t('welcomeBack')}</h3>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>{t('email')}</label>
            <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="form-group">
            <label>{t('password')}</label>
            <input type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          {error && <p className="error-text">{error}</p>}
          <button className="btn btn-primary btn-glow" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Logging in...' : t('login')}
          </button>
        </form>

        <p style={{ marginTop: 16, fontSize: 14 }}>
          {t('noAccount')} <Link to="/register" style={{ color: 'var(--green-primary)', fontWeight: 600 }}>{t('register')}</Link>
        </p>
      </div>
    </div>
  );
}
