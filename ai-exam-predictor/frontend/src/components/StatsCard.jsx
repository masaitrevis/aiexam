import React from 'react';
import { FileText, Hash, BookOpen, BarChart3 } from 'lucide-react';

const StatsCard = ({ stats, loading }) => {
  if (loading) {
    return (
      <div className="grid grid-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="stat-card animate-pulse">
            <div className="w-10 h-10 rounded-lg bg-[var(--gray-lighter)] mb-3"></div>
            <div className="w-20 h-8 bg-[var(--gray-lighter)] rounded mb-2"></div>
            <div className="w-32 h-4 bg-[var(--gray-lighter)] rounded"></div>
          </div>
        ))}
      </div>
    );
  }

  if (!stats) return null;

  const cards = [
    {
      icon: FileText,
      label: 'Documents Analyzed',
      value: stats.total_documents || 0,
      color: '#6366f1',
    },
    {
      icon: Hash,
      label: 'Total Words',
      value: stats.total_words?.toLocaleString() || 0,
      color: '#06b6d4',
    },
    {
      icon: BookOpen,
      label: 'Unique Keywords',
      value: stats.unique_words || 0,
      color: '#10b981',
    },
    {
      icon: BarChart3,
      label: 'Avg Words/Doc',
      value: stats.average_words_per_doc || 0,
      color: '#f59e0b',
    },
  ];

  return (
    <div className="grid grid-4">
      {cards.map((card, index) => (
        <div
          key={index}
          className="stat-card animate-fade-in"
          style={{ animationDelay: `${index * 0.1}s`, borderLeftColor: card.color }}
        >
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center mb-3"
            style={{ background: `${card.color}15`, color: card.color }}
          >
            <card.icon size={20} />
          </div>
          <div className="stat-value">{card.value}</div>
          <div className="stat-label">{card.label}</div>
        </div>
      ))}
    </div>
  );
};

export default StatsCard;
