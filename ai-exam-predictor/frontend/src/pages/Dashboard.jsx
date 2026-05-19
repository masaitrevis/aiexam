import React, { useState, useEffect } from 'react';
import { LayoutDashboard, TrendingUp, AlertTriangle, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { getTopics, getStatistics, getPatterns, getRecommendations } from '../services/api';
import StatsCard from '../components/StatsCard';
import TopicList from '../components/TopicList';
import { TopicProbabilityChart, TopicFrequencyChart, ProbabilityPieChart } from '../components/TopicChart';
import PatternChart from '../components/PatternChart';
import RecommendationCard from '../components/RecommendationCard';
import LoadingScreen from '../components/LoadingScreen';

const Dashboard = () => {
  const [topics, setTopics] = useState([]);
  const [stats, setStats] = useState(null);
  const [patterns, setPatterns] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [topicsData, statsData, patternsData, recsData] = await Promise.all([
        getTopics(30),
        getStatistics(),
        getPatterns(),
        getRecommendations(),
      ]);

      setTopics(topicsData.topics || []);
      setStats(statsData.statistics || null);
      setPatterns(patternsData.patterns || null);
      setRecommendations(recsData.recommendations || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load dashboard data. Please upload and analyze papers first.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page">
        <div className="page-header">
          <div className="container">
            <h1 className="page-title">Analysis Dashboard</h1>
          </div>
        </div>
        <div className="section">
          <div className="container">
            <LoadingScreen message="Loading your analysis dashboard..." />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page">
        <div className="page-header">
          <div className="container">
            <h1 className="page-title">Analysis Dashboard</h1>
          </div>
        </div>
        <div className="section">
          <div className="container">
            <div className="alert alert-error">
              <AlertTriangle size={20} />
              <div>
                <p className="font-semibold">No Data Available</p>
                <p className="text-sm">{error}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-header">
        <div className="container">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="page-title flex items-center gap-3">
              <LayoutDashboard size={32} />
              Analysis Dashboard
            </h1>
            <p className="page-subtitle">
              Comprehensive analytics and predictions based on your uploaded exam materials.
            </p>
          </motion.div>
        </div>
      </div>

      <div className="section">
        <div className="container space-y-8">
          {/* Stats */}
          <StatsCard stats={stats} loading={false} />

          {/* Charts Row */}
          <div className="grid grid-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <TopicProbabilityChart data={stats?.topic_probabilities} />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <TopicFrequencyChart data={stats?.word_frequency} />
            </motion.div>
          </div>

          {/* Pie Chart + Patterns */}
          <div className="grid grid-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <ProbabilityPieChart data={stats?.topic_probabilities} />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <PatternChart patterns={patterns} loading={false} />
            </motion.div>
          </div>

          {/* Topics List */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <div className="card p-6">
              <h2 className="section-title">
                <TrendingUp size={22} className="text-[var(--primary)]" />
                Predicted Topics
              </h2>
              <TopicList topics={topics} loading={false} />
            </div>
          </motion.div>

          {/* Recommendations */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <div className="card p-6">
              <h2 className="section-title">
                <ArrowRight size={22} className="text-[var(--primary)]" />
                Revision Recommendations
              </h2>
              <div className="grid grid-2">
                {recommendations.map((rec, index) => (
                  <RecommendationCard
                    key={index}
                    recommendation={rec}
                    index={index}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
