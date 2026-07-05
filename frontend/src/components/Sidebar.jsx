import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FaTractor, FaChartLine, FaSeedling, FaLightbulb, FaUserCircle, FaUsersCog, FaBookOpen, FaBars, FaTimes } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';

// Reusable sidebar - renders different links depending on role (farmer vs admin).
// On mobile widths it collapses into a hamburger-triggered slide-in drawer
// instead of a fixed 220px column, so the app is actually usable on a phone.
export default function Sidebar() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close the drawer automatically whenever the route changes
  useEffect(() => setMobileOpen(false), [location.pathname]);

  const farmerLinks = [
    { to: '/dashboard', label: t('dashboard'), icon: <FaChartLine /> },
    { to: '/crops', label: t('crops'), icon: <FaSeedling /> },
    { to: '/recommendations', label: t('recommendations'), icon: <FaLightbulb /> },
    { to: '/krishi-gyan', label: 'कृषी ज्ञान', icon: <FaBookOpen /> },
    { to: '/profile', label: t('profile'), icon: <FaUserCircle /> },
  ];

  const adminLinks = [{ to: '/admin', label: t('adminPanel'), icon: <FaUsersCog /> }];

  const links = user?.role === 'admin' ? adminLinks : farmerLinks;

  return (
    <>
      {/* Mobile top bar with hamburger toggle - only visible on small screens */}
      <div className="mobile-topbar">
        <div className="logo"><FaTractor /> {t('appName')}</div>
        <button className="hamburger-btn" onClick={() => setMobileOpen((o) => !o)} aria-label="Toggle menu">
          {mobileOpen ? <FaTimes /> : <FaBars />}
        </button>
      </div>

      {/* Backdrop shown only while the mobile drawer is open */}
      {mobileOpen && <div className="sidebar-backdrop" onClick={() => setMobileOpen(false)} />}

      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="logo desktop-only">
          <FaTractor /> {t('appName')}
        </div>
        <nav>
          {links.map((link, i) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => (isActive ? 'active' : '')}
              style={{ animationDelay: `${i * 0.05}s` }}
            >
              {link.icon} &nbsp; {link.label}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}
