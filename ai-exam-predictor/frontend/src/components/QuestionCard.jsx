import React from 'react';
import { HelpCircle, Target, Clock, BookOpen, Zap, BarChart3 } from 'lucide-react';

const QuestionCard = ({ question, index }) => {
  const getTypeIcon = (type) => {
    const typeMap = {
      'Explain': BookOpen,
      'Discuss': BarChart3,
      'Define': Target,
      'Compare': Zap,
      'Analyze': BarChart3,
      'Implement': Zap,
      'Apply': Target,
      'How': HelpCircle,
      'Why': HelpCircle,
      'List': BookOpen,
    };
    return typeMap[type] || HelpCircle;
  };

  const getTypeColor = (type) => {
    const colors = {
      'Explain': '#6366f1',
      'Discuss': '#8b5cf6',
      'Define': '#10b981',
      'Compare': '#f59e0b',
      'Analyze': '#06b6d4',
      'Implement': '#ef4444',
      'Apply': '#ec4899',
      'How': '#6366f1',
      'Why': '#8b5cf6',
      'List': '#10b981',
    };
    return colors[type] || '#6366f1';
  };

  const getProbabilityColor = (prob) => {
    if (prob >= 80) return 'bg-red-50 border-red-200 text-red-700';
    if (prob >= 60) return 'bg-amber-50 border-amber-200 text-amber-700';
    if (prob >= 40) return 'bg-blue-50 border-blue-200 text-blue-700';
    return 'bg-gray-50 border-gray-200 text-gray-700';
  };

  const TypeIcon = getTypeIcon(question.type);

  return (
    <div
      className="question-card animate-fade-in"
      style={{ animationDelay: `${index * 0.08}s` }}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: `${getTypeColor(question.type)}15`, color: getTypeColor(question.type) }}
          >
            <TypeIcon size={16} />
          </div>
          <span
            className="text-xs font-semibold px-2 py-1 rounded-md"
            style={{ background: `${getTypeColor(question.type)}15`, color: getTypeColor(question.type) }}
          >
            {question.type}
          </span>
        </div>
        <div className={`px-2.5 py-1 rounded-md text-xs font-bold border ${getProbabilityColor(question.probability)}`}>
          {question.probability}% Likely
        </div>
      </div>

      <p className="question-text">{question.question}</p>

      <div className="question-meta">
        <span className="text-xs text-[var(--gray)] flex items-center gap-1">
          <Target size={12} />
          Topic: {question.topic}
        </span>
        {question.secondary_topic && (
          <span className="text-xs text-[var(--gray)] flex items-center gap-1">
            <Zap size={12} />
            vs {question.secondary_topic}
          </span>
        )}
        <span className="text-xs text-[var(--gray)] flex items-center gap-1">
          <Clock size={12} />
          ~{question.marks_estimate} marks
        </span>
        <span className="text-xs font-medium text-[var(--primary)]">
          {question.revision_priority}
        </span>
      </div>
    </div>
  );
};

export default QuestionCard;
