import React from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid, ReferenceLine } from 'recharts';
import { useTranslation } from 'react-i18next';

// Line chart: tracks net profit/loss trend across years.
export default function ProfitLossChart({ data }) {
  const { t } = useTranslation();
  return (
    <div className="card fade-in-up">
      <h3>{t('profitLossChart')}</h3>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="year" />
          <YAxis />
          <Tooltip formatter={(val) => `₹${val.toLocaleString('en-IN')}`} />
          <Legend />
          <ReferenceLine y={0} stroke="#999" />
          <Line type="monotone" dataKey="netProfit" stroke="#0891b2" strokeWidth={3.5} name="Net Profit/Loss" dot={{ r: 5 }} isAnimationActive animationDuration={1300} animationEasing="ease-out" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
