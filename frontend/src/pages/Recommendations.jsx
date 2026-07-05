import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaLightbulb, FaTrophy, FaUsers, FaUser } from 'react-icons/fa';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import api from '../api/axios';

function RecommendationGrid({ recommendations }) {
  return (
    <div className="card-grid">
      {recommendations.map((rec) => (
        <div className="card fade-in-up" key={rec.cropName}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
            {rec.rank === 1 ? <FaTrophy color="var(--amber)" /> : <FaLightbulb color="var(--green-primary)" />}
            <strong>#{rec.rank} {rec.cropName}</strong>
          </div>
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>{rec.reason}</p>
          <p style={{ fontSize: 13 }}>Score: <strong>{rec.score}</strong></p>
        </div>
      ))}
    </div>
  );
}

export default function Recommendations() {
  const { t } = useTranslation();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchRecs = async () => {
      try {
        const { data } = await api.get('/crops/recommendations');
        setResult(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load recommendations');
      } finally {
        setLoading(false);
      }
    };
    fetchRecs();
  }, []);

  const hasPersonal = result?.personal?.recommendations?.length > 0;
  const hasCommunity = result?.community?.recommendations?.length > 0;

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">
        <Topbar title={t('recommendations')} />

        {loading && (
          <div className="brand-loader">
            <FaLightbulb className="spinner-icon" />
            <p>Analyzing crop records in the database...</p>
          </div>
        )}
        {error && <p className="error-text">{error}</p>}

        {result && (
          <>
            <div className="card fade-in-up" style={{ marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <FaUser color="var(--green-primary)" />
                <h3 style={{ margin: 0 }}>Based on Your Farm History</h3>
              </div>
              <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: 13 }}>{result.personal.message}</p>
            </div>

            {hasPersonal ? (
              <div style={{ marginBottom: 28 }}>
                <RecommendationGrid recommendations={result.personal.recommendations} />
              </div>
            ) : (
              <div className="card fade-in-up" style={{ marginBottom: 28 }}>
                <p style={{ margin: 0 }}>Add a year or two of your own crop records to unlock personalized recommendations.</p>
              </div>
            )}

            <div className="card fade-in-up" style={{ marginBottom: 20, borderLeft: '4px solid var(--sky)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <FaUsers color="var(--sky)" />
                <h3 style={{ margin: 0 }}>Trending Among {result.community.scopeLabel}</h3>
              </div>
              <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: 13 }}>
                Computed live from {result.community.farmerCount} farmer{result.community.farmerCount === 1 ? '' : 's'}' current
                crop records in the database - updates automatically as more records are added.
              </p>
            </div>

            {hasCommunity ? (
              <RecommendationGrid recommendations={result.community.recommendations} />
            ) : (
              <div className="card fade-in-up">
                <p style={{ margin: 0 }}>No community crop data available yet for this area - be the first to add records!</p>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
