import React from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Shared topbar shown on every authenticated page: page title, language switcher, logout.
export default function Topbar({ title }) {
  const { i18n, t } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const changeLanguage = (e) => {
    const lang = e.target.value;
    i18n.changeLanguage(lang);
    localStorage.setItem('agrotrack_lang', lang);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="topbar">
      <div>
        <h2 style={{ margin: 0 }}>{title}</h2>
        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: 13 }}>
          {user?.name} {user?.role === 'farmer' && user?.location?.district ? `· ${user.location.district}` : ''}
        </p>
      </div>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
        <select value={i18n.language} onChange={changeLanguage} style={{ padding: '6px 10px', borderRadius: 6 }}>
          <option value="en">English</option>
          <option value="hi">हिंदी</option>
        </select>
        <button className="btn btn-outline" onClick={handleLogout}>
          {t('logout')}
        </button>
      </div>
    </div>
  );
}
