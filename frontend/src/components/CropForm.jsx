import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

const CURRENT_YEAR = new Date().getFullYear();

const emptyForm = {
  cropName: '',
  season: 'Kharif',
  year: CURRENT_YEAR,
  landUsed: '',
  investment: { seeds: '', fertilizers: '', pesticides: '', labor: '', irrigation: '', machinery: '', other: '' },
  yieldProduced: { value: '', unit: 'quintal' },
  sellingPricePerUnit: '',
  notes: '',
};

// Reusable form used both for "Add Crop" and "Edit Crop". Parent passes onSubmit + optional initialData.
// farmerLandSize (total acres owned, from the farmer's profile) is used to show a
// helpful hint and do a quick client-side sanity check; the authoritative,
// season-aware check always happens on the backend (a farmer can reuse the
// same land across different seasons, so a simple client-side sum would be wrong).
export default function CropForm({ initialData, onSubmit, onCancel, farmerLandSize }) {
  const { t } = useTranslation();
  const [form, setForm] = useState(initialData || emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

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
    setError('');

    if (Number(form.year) > CURRENT_YEAR) {
      setError(`Year cannot be later than ${CURRENT_YEAR}.`);
      return;
    }
    if (farmerLandSize && Number(form.landUsed) > farmerLandSize) {
      setError(`Land used (${form.landUsed} acres) cannot exceed your total registered land size (${farmerLandSize} acres).`);
      return;
    }

    setSaving(true);
    try {
      await onSubmit(form);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save crop record');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid-2">
        <div className="form-group">
          <label>{t('cropName')}</label>
          <input value={form.cropName} onChange={(e) => handleChange('cropName', e.target.value)} required />
        </div>
        <div className="form-group">
          <label>{t('season')}</label>
          <select value={form.season} onChange={(e) => handleChange('season', e.target.value)}>
            <option>Kharif</option>
            <option>Rabi</option>
            <option>Zaid</option>
            <option>Perennial</option>
          </select>
        </div>
        <div className="form-group">
          <label>{t('year')}</label>
          <input
            type="number"
            min="2000"
            max={CURRENT_YEAR}
            value={form.year}
            onChange={(e) => handleChange('year', Number(e.target.value))}
            required
          />
        </div>
        <div className="form-group">
          <label>Land Used (acres)</label>
          <input
            type="number"
            step="0.1"
            min="0"
            max={farmerLandSize || undefined}
            value={form.landUsed}
            onChange={(e) => handleChange('landUsed', Number(e.target.value))}
          />
          {farmerLandSize ? (
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>You own {farmerLandSize} acre(s) total.</span>
          ) : null}
        </div>
      </div>

      <h4>Investment Breakdown (₹)</h4>
      <div className="card-grid" style={{ marginBottom: 8 }}>
        {['seeds', 'fertilizers', 'pesticides', 'labor', 'irrigation', 'machinery', 'other'].map((field) => (
          <div className="form-group" key={field}>
            <label style={{ textTransform: 'capitalize' }}>{field}</label>
            <input
              type="number"
              min="0"
              value={form.investment[field]}
              onChange={(e) => handleChange(`investment.${field}`, Number(e.target.value))}
            />
          </div>
        ))}
      </div>

      <div className="grid-2">
        <div className="form-group">
          <label>{t('yield')}</label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <input
              type="number"
              min="0"
              value={form.yieldProduced.value}
              onChange={(e) => handleChange('yieldProduced.value', Number(e.target.value))}
              required
            />
            <select
              value={form.yieldProduced.unit}
              onChange={(e) => handleChange('yieldProduced.unit', e.target.value)}
            >
              <option value="quintal">quintal</option>
              <option value="kg">kg</option>
              <option value="ton">ton</option>
            </select>
          </div>
        </div>
        <div className="form-group">
          <label>{t('sellingPrice')} (₹)</label>
          <input
            type="number"
            min="0"
            value={form.sellingPricePerUnit}
            onChange={(e) => handleChange('sellingPricePerUnit', Number(e.target.value))}
            required
          />
        </div>
      </div>

      <div className="form-group">
        <label>Notes (optional)</label>
        <textarea rows={2} value={form.notes} onChange={(e) => handleChange('notes', e.target.value)} />
      </div>

      {error && <p className="error-text">{error}</p>}

      <div style={{ display: 'flex', gap: 10, marginTop: 10, flexWrap: 'wrap' }}>
        <button type="submit" className="btn btn-primary btn-stack-mobile" disabled={saving}>
          {saving ? 'Saving...' : 'Save Record'}
        </button>
        {onCancel && (
          <button type="button" className="btn btn-outline btn-stack-mobile" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
