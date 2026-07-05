import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaTractor, FaFilePdf } from 'react-icons/fa';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import StatCard from '../components/StatCard';
import ExpenditureChart from '../components/charts/ExpenditureChart';
import ProfitLossChart from '../components/charts/ProfitLossChart';
import YieldChart from '../components/charts/YieldChart';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function FarmerDashboard() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    const fetchSummary = async () => {
      const start = Date.now();
      try {
        const { data } = await api.get('/reports/summary');
        // Keep the branded loader visible for at least ~500ms so the
        // dashboard genuinely feels like it "arrives" rather than flicker-
        // swapping instantly - this is what makes the chart reveal land.
        const elapsed = Date.now() - start;
        if (elapsed < 500) await new Promise((r) => setTimeout(r, 500 - elapsed));
        setSummary(data.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, []);

  // PDF export (this used to live on a separate Reports page, which was
  // just a duplicate of this dashboard - it's now available directly here).
  const handleExportPDF = async () => {
    setExporting(true);
    try {
      const response = await api.get('/reports/export/pdf', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      // Matches the backend's Content-Disposition filename format: <name>_report.pdf
      const nameSlug = (user?.name || 'user').trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
      link.setAttribute('download', `${nameSlug}_report.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to export PDF. Add at least one crop record first.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">
        <div className="topbar">
          <div>
            <h2 style={{ margin: 0 }}>{t('dashboard')}</h2>
          </div>
          {summary && summary.recordCount > 0 && (
            <button className="btn btn-primary" onClick={handleExportPDF} disabled={exporting}>
              <FaFilePdf /> {exporting ? 'Generating...' : t('exportPDF')}
            </button>
          )}
        </div>

        {loading && (
          <div className="brand-loader">
            <FaTractor className="spinner-icon" />
            <p>Bringing your farm data to life...</p>
          </div>
        )}
        {error && <p className="error-text">{error}</p>}

        {summary && (
          <>
            <div className="card-grid">
              <StatCard label={t('totalInvestment')} value={summary.totalInvestment} type="investment" />
              <StatCard label={t('totalRevenue')} value={summary.totalRevenue} type="revenue" />
              <StatCard
                label={t('netProfit')}
                value={summary.netProfit}
                type={summary.netProfit >= 0 ? 'profit' : 'loss'}
              />
              <StatCard label="Crop Records" value={summary.recordCount} type="investment" currency={false} />
            </div>

            {summary.recordCount === 0 ? (
              <div className="card fade-in-up">
                <p>No crop records yet. Head to "{t('crops')}" to add your first yearly record and unlock analytics.</p>
              </div>
            ) : (
              <>
                <div className="fade-in-up reveal-2" style={{ marginBottom: 20 }}>
                  <ExpenditureChart data={summary.yearWise} />
                </div>
                <div className="grid-2">
                  <div className="fade-in-up reveal-3">
                    <ProfitLossChart data={summary.yearWise} />
                  </div>
                  <div className="fade-in-up reveal-4">
                    <YieldChart data={summary.cropWise} />
                  </div>
                </div>
              </>
            )}
          </>
        )}
      </main>
    </div>
  );
}
