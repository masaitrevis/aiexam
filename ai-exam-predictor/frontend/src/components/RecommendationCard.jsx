import React from 'react';
import { AlertTriangle, Zap, Lightbulb, CheckCircle2 } from 'lucide-react';

const RecommendationCard = ({ recommendation, index }) => {
  const getPriorityConfig = (priority) => {
    const configs = {
      'Critical': {
        icon: AlertTriangle,
        color: '#ef4444',
        bgClass: 'critical',
      },
      'Important': {
        icon: Zap,
        color: '#f59e0b',
        bgClass: 'important',
      },
      'Strategy': {
        icon: Lightbulb,
        color: '#06b6d4',
        bgClass: 'strategy',
      },
      'General': {
        icon: CheckCircle2,
        color: '#6366f1',
        bgClass: '',
      },
    };
    return configs[priority] || configs['General'];
  };

  const config = getPriorityConfig(recommendation.priority);
  const PriorityIcon = config.icon;

  return (
    <div
      className={`recommendation-card ${config.bgClass} animate-fade-in`}
      style={{ animationDelay: `${index * 0.1}s` }}
    >
      <div className="flex items-center gap-3 mb-3">
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center"
          style={{ background: `${config.color}15`, color: config.color }}
        >
          <PriorityIcon size={20} />
        </div>
        <div>
          <span
            className="text-xs font-bold px-2 py-0.5 rounded-md"
            style={{ background: `${config.color}15`, color: config.color }}
          >
            {recommendation.priority}
          </span>
          <h4 className="font-bold text-[var(--dark)] mt-1">{recommendation.title}</h4>
        </div>
      </div>

      <p className="text-sm text-[var(--gray)] mb-3 leading-relaxed">
        {recommendation.description}
      </p>

      <div className="bg-[var(--light)] rounded-lg p-3 mb-3">
        <p className="text-sm font-semibold text-[var(--dark)] mb-1">💡 Recommended Action:</p>
        <p className="text-sm text-[var(--gray)]">{recommendation.action}</p>
      </div>

      {recommendation.topics && recommendation.topics.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {recommendation.topics.map((topic, i) => (
            <span
              key={i}
              className="text-xs px-2.5 py-1 rounded-full bg-[var(--light)] text-[var(--gray)] font-medium"
            >
              {topic}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export default RecommendationCard;
