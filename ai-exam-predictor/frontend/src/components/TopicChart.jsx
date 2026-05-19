import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';

const COLORS = ['#6366f1', '#8b5cf6', '#06b6d4', '#f59e0b', '#10b981', '#ef4444', '#ec4899', '#84cc16'];

export const TopicProbabilityChart = ({ data }) => {
  const chartData = data?.map((item) => ({
    name: item.name.length > 15 ? item.name.substring(0, 15) + '...' : item.name,
    fullName: item.name,
    probability: item.probability,
    frequency: item.frequency,
  })) || [];

  return (
    <div className="chart-container">
      <h3 className="text-lg font-bold text-[var(--dark)] mb-4">Topic Probability Scores</h3>
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={chartData} layout="vertical" margin={{ left: 20, right: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis type="number" domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
          <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 12 }} />
          <Tooltip
            formatter={(value) => [`${value}%`, 'Probability']}
            labelFormatter={(label) => chartData.find((d) => d.name === label)?.fullName || label}
            contentStyle={{
              background: 'white',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
            }}
          />
          <Bar dataKey="probability" fill="#6366f1" radius={[0, 4, 4, 0]} barSize={20} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export const TopicFrequencyChart = ({ data }) => {
  const chartData = data?.slice(0, 8).map((item, index) => ({
    name: item.word.length > 12 ? item.word.substring(0, 12) + '...' : item.word,
    fullName: item.word,
    count: item.count,
  })) || [];

  return (
    <div className="chart-container">
      <h3 className="text-lg font-bold text-[var(--dark)] mb-4">Keyword Frequency</h3>
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={chartData} margin={{ left: 20, right: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="name" tick={{ fontSize: 11 }} angle={-30} textAnchor="end" height={60} />
          <YAxis />
          <Tooltip
            formatter={(value) => [value, 'Frequency']}
            labelFormatter={(label) => chartData.find((d) => d.name === label)?.fullName || label}
            contentStyle={{
              background: 'white',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
            }}
          />
          <Bar dataKey="count" radius={[4, 4, 0, 0]} barSize={32}>
            {chartData.map((_, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export const ProbabilityPieChart = ({ data }) => {
  const chartData = data?.slice(0, 6).map((item) => ({
    name: item.name.length > 15 ? item.name.substring(0, 15) + '...' : item.name,
    fullName: item.name,
    value: item.probability,
  })) || [];

  return (
    <div className="chart-container">
      <h3 className="text-lg font-bold text-[var(--dark)] mb-4">Topic Distribution</h3>
      <ResponsiveContainer width="100%" height={320}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={100}
            paddingAngle={4}
            dataKey="value"
            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
          >
            {chartData.map((_, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value) => [`${value}%`, 'Probability']}
            contentStyle={{
              background: 'white',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
            }}
          />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TopicProbabilityChart;
