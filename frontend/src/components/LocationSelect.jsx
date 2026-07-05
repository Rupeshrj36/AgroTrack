import React, { useEffect, useState } from 'react';
import { states, getDistricts, getTalukas, getVillages } from '../data/locationData';

const OTHER = '__other__';

/**
 * Cascading State -> District -> Taluka -> Village dropdowns, with an
 * "Other (type manually)" option at every level. The dataset is a curated
 * starter set (see locationData.js for why it can't be a literal exhaustive
 * census list) - the "Other" escape hatch guarantees a farmer from any
 * village, however small or unlisted, can still register.
 *
 * Props:
 *   value: { state, district, taluka, village }
 *   onChange: (updatedValue) => void
 */
export default function LocationSelect({ value, onChange }) {
  const { state = '', district = '', taluka = '', village = '' } = value || {};

  // Tracks which fields are currently in "manual free-text" mode
  const [manual, setManual] = useState({ state: false, district: false, taluka: false, village: false });

  const districts = getDistricts(state);
  const talukas = getTalukas(state, district);
  const villages = getVillages(state, district, taluka);

  // Reset dependent fields whenever a parent selection changes and no
  // longer matches an existing child (keeps the data always consistent).
  useEffect(() => {
    if (!manual.state && district && !districts.includes(district)) {
      onChange({ ...value, district: '', taluka: '', village: '' });
    }
  }, [state]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!manual.district && taluka && !talukas.includes(taluka)) {
      onChange({ ...value, taluka: '', village: '' });
    }
  }, [district]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!manual.taluka && village && !villages.includes(village)) {
      onChange({ ...value, village: '' });
    }
  }, [taluka]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSelectChange = (field, resetFields) => (e) => {
    const val = e.target.value;
    if (val === OTHER) {
      setManual((m) => ({ ...m, [field]: true }));
      onChange({ ...value, [field]: '', ...resetFields });
    } else {
      setManual((m) => ({ ...m, [field]: false }));
      onChange({ ...value, [field]: val, ...resetFields });
    }
  };

  const renderField = (label, field, options, disabled, placeholder, resetFields) => (
    <div className="form-group">
      <label>{label}</label>
      {manual[field] ? (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <input
            autoFocus
            placeholder={`Type your ${label.toLowerCase()}`}
            value={value[field]}
            onChange={(e) => onChange({ ...value, [field]: e.target.value })}
            required
          />
          <button
            type="button"
            className="btn-link"
            style={{ whiteSpace: 'nowrap' }}
            onClick={() => {
              setManual((m) => ({ ...m, [field]: false }));
              onChange({ ...value, [field]: '', ...resetFields });
            }}
          >
            Use list
          </button>
        </div>
      ) : (
        <select value={value[field]} onChange={handleSelectChange(field, resetFields)} disabled={disabled} required>
          <option value="">{disabled ? placeholder : `Select ${label}`}</option>
          {options.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
          <option value={OTHER}>Other (not listed / type manually)</option>
        </select>
      )}
    </div>
  );

  return (
    <div className="grid-2">
      {renderField('State', 'state', states, false, '', { district: '', taluka: '', village: '' })}
      {renderField(
        'District',
        'district',
        districts,
        !state && !manual.state,
        'Select state first',
        { taluka: '', village: '' }
      )}
      {renderField(
        'Taluka',
        'taluka',
        talukas,
        !district && !manual.district,
        'Select district first',
        { village: '' }
      )}
      {renderField(
        'Village',
        'village',
        villages,
        !taluka && !manual.taluka,
        'Select taluka first',
        {}
      )}
    </div>
  );
}
