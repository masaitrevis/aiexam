import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';

const PatternChart = ({ patterns, loading }) => {
  const chartData = patterns?.patterns?.map((p) => ({
    pattern: p.pattern,
    count: p.count,
  })) || [];

  if (loading) {
    return (
      <div className="chart-container animate-pulse">
        <div className="w-48 h-6 bg-[var(--gray-lighter)] rounded mb-4"></div>
        <div className="w-full h-64 bg-[var(--gray-lighter)] rounded"></div>
      </div>
    );
  }

  if (!patterns || chartData.length === 0) {
    return (
      <div className="chart-container">
        <h3 className="text-lg font-bold text-[var(--dark)] mb-4">Question Patterns</h3>
        <div className="empty-state py-8">
          <p className="text-[var(--gray)]">No patterns detected yet. Upload and analyze papers first.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="chart-container">
      <h3 className="text-lg font-bold text-[var(--dark)] mb-4">Question Patterns Detected</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData} margin={{ left: 20, right: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="pattern" tick={{ fontSize: 12 }} />
          <YAxis />
          <Tooltip
            formatter={(value) => [value, 'Occurrences']}
            contentStyle={{
              background: 'white',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
            }}
          />
          <Bar dataKey="count" fill="#8b5cf6" radius={[4, 4, 0, 0]} barSize={36} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default PatternChart;
