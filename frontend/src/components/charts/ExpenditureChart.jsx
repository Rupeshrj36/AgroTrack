import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useTranslation } from 'react-i18next';

// Bar chart: compares investment vs revenue per year.
export default function ExpenditureChart({ data }) {
  const { t } = useTranslation();
  return (
    <div className="card fade-in-up">
      <h3>{t('expenditureChart')}</h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="year" />
          <YAxis />
          <Tooltip formatter={(val) => `₹${val.toLocaleString('en-IN')}`} />
          <Legend />
          <Bar dataKey="investment" fill="#f59e0b" name="Investment" radius={[6, 6, 0, 0]} isAnimationActive animationDuration={1100} animationEasing="ease-out" />
          <Bar dataKey="revenue" fill="#12a454" name="Revenue" radius={[6, 6, 0, 0]} isAnimationActive animationDuration={1100} animationBegin={150} animationEasing="ease-out" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
