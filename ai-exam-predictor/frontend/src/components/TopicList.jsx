import React, { useState } from 'react';
import { Search, TrendingUp, Flame, Filter } from 'lucide-react';

const TopicList = ({ topics, loading }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMinProb, setFilterMinProb] = useState(0);

  const filteredTopics = topics?.filter((topic) => {
    const matchesSearch = topic.topic.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesProb = topic.probability >= filterMinProb;
    return matchesSearch && matchesProb;
  }) || [];

  const getRankStyle = (index) => {
    if (index === 0) return 'topic-rank-1';
    if (index === 1) return 'topic-rank-2';
    if (index === 2) return 'topic-rank-3';
    return 'topic-rank-other';
  };

  const getProbabilityColor = (prob) => {
    if (prob >= 80) return 'text-[var(--danger)]';
    if (prob >= 60) return 'text-[var(--warning)]';
    if (prob >= 40) return 'text-[var(--primary)]';
    return 'text-[var(--gray)]';
  };

  const getProbabilityBadge = (prob) => {
    if (prob >= 80) return 'badge-danger';
    if (prob >= 60) return 'badge-warning';
    if (prob >= 40) return 'badge-primary';
    return 'badge-success';
  };

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="topic-item animate-pulse">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[var(--gray-lighter)]"></div>
              <div className="w-48 h-4 bg-[var(--gray-lighter)] rounded"></div>
            </div>
            <div className="w-16 h-4 bg-[var(--gray-lighter)] rounded"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--gray)]" />
          <input
            type="text"
            placeholder="Search topics..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={16} className="text-[var(--gray)]" />
          <select
            value={filterMinProb}
            onChange={(e) => setFilterMinProb(Number(e.target.value))}
            className="w-40"
          >
            <option value={0}>All Probabilities</option>
            <option value={50}>Above 50%</option>
            <option value={70}>Above 70%</option>
            <option value={85}>Above 85%</option>
          </select>
        </div>
      </div>

      {/* Topic Count */}
      <p className="text-sm text-[var(--gray)]">
        Showing {filteredTopics.length} of {topics?.length || 0} topics
      </p>

      {/* Topics */}
      <div className="space-y-2">
        {filteredTopics.map((topic, index) => (
          <div key={topic.topic} className="topic-item animate-fade-in" style={{ animationDelay: `${index * 0.05}s` }}>
            <div className="flex items-center gap-3">
              <div className={`topic-rank ${getRankStyle(index)}`}>
                {index + 1}
              </div>
              <div>
                <p className="font-semibold text-[var(--dark)] capitalize">
                  {topic.topic.replace(/_/g, ' ')}
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-xs text-[var(--gray)]">
                    Appeared in {topic.documents_appeared} document{topic.documents_appeared > 1 ? 's' : ''}
                  </span>
                  {topic.probability >= 80 && (
                    <Flame size={12} className="text-[var(--danger)]" />
                  )}
                  {topic.probability >= 60 && topic.probability < 80 && (
                    <TrendingUp size={12} className="text-[var(--warning)]" />
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-24">
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${topic.probability}%` }}
                  ></div>
                </div>
              </div>
              <span className={`font-bold text-sm ${getProbabilityColor(topic.probability)}`}>
                {topic.probability}%
              </span>
              <span className={`badge ${getProbabilityBadge(topic.probability)}`}>
                {topic.probability >= 80 ? 'Hot' : topic.probability >= 60 ? 'High' : topic.probability >= 40 ? 'Med' : 'Low'}
              </span>
            </div>
          </div>
        ))}
      </div>

      {filteredTopics.length === 0 && (
        <div className="empty-state">
          <p className="text-[var(--gray)]">No topics match your filters.</p>
        </div>
      )}
    </div>
  );
};

export default TopicList;
