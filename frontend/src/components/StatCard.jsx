import React, { useEffect, useRef, useState } from 'react';

/**
 * Reusable colored KPI card used across dashboard & reports.
 * Numeric values animate with a quick count-up on mount/change instead of
 * just appearing, which makes the dashboard feel alive rather than static.
 */
export default function StatCard({ label, value, type = 'investment', currency = true }) {
  const isNumeric = typeof value === 'number';
  const [displayValue, setDisplayValue] = useState(isNumeric ? 0 : value);
  const frameRef = useRef();

  useEffect(() => {
    if (!isNumeric) {
      setDisplayValue(value);
      return;
    }
    const duration = 700; // ms
    const start = performance.now();
    const from = 0;
    const to = value;

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      // ease-out cubic for a natural deceleration
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(from + (to - from) * eased));
      if (progress < 1) frameRef.current = requestAnimationFrame(tick);
    };
    frameRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameRef.current);
  }, [value, isNumeric]);

  const formatted = isNumeric
    ? currency ? `₹${displayValue.toLocaleString('en-IN')}` : displayValue.toLocaleString('en-IN')
    : displayValue;

  return (
    <div className={`stat-card ${type}`}>
      <div className="label">{label}</div>
      <div className="value">{formatted}</div>
    </div>
  );
}
