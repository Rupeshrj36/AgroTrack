import React from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useTranslation } from 'react-i18next';

const COLORS = ['#12a454', '#f59e0b', '#0891b2', '#dc2626', '#8b5cf6', '#0d9488'];

// Pie chart: proportion of total yield contributed by each crop type.
export default function YieldChart({ data }) {
  const { t } = useTranslation();
  return (
    <div className="card fade-in-up">
      <h3>{t('yieldChart')}</h3>
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie
            data={data}
            dataKey="totalYield"
            nameKey="cropName"
            cx="50%"
            cy="50%"
            outerRadius={90}
            label={(entry) => `${entry.cropName}`}
            isAnimationActive
            animationDuration={1000}
            animationEasing="ease-out"
          >
            {data.map((entry, index) => (
              <Cell key={entry.cropName} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip formatter={(val) => `${val} quintal`} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
