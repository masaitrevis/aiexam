import React, { useState, useEffect } from 'react';
import { HelpCircle, Filter, AlertTriangle, Download, BookOpen } from 'lucide-react';
import { motion } from 'framer-motion';
import { getQuestions, getTopics } from '../services/api';
import QuestionCard from '../components/QuestionCard';
import LoadingScreen from '../components/LoadingScreen';

const Questions = () => {
  const [questions, setQuestions] = useState([]);
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterType, setFilterType] = useState('All');
  const [filterProb, setFilterProb] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [qsData, topicsData] = await Promise.all([
        getQuestions(30),
        getTopics(30),
      ]);
      setQuestions(qsData.questions || []);
      setTopics(topicsData.topics || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load questions. Please analyze papers first.');
    } finally {
      setLoading(false);
    }
  };

  const filteredQuestions = questions.filter((q) => {
    const matchesType = filterType === 'All' || q.type === filterType;
    const matchesProb = filterProb === 'All' || 
      (filterProb === 'High' && q.probability >= 70) ||
      (filterProb === 'Medium' && q.probability >= 40 && q.probability < 70) ||
      (filterProb === 'Low' && q.probability < 40);
    const matchesSearch = q.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.topic.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesType && matchesProb && matchesSearch;
  });

  const questionTypes = ['All', ...new Set(questions.map((q) => q.type))];

  const handleExport = () => {
    const content = filteredQuestions.map((q, i) => 
      `${i + 1}. [${q.type}] ${q.question}
   Topic: ${q.topic} | Probability: ${q.probability}% | Est. Marks: ${q.marks_estimate}
`
    ).join('
');

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'predicted-exam-questions.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="page">
        <div className="page-header">
          <div className="container">
            <h1 className="page-title">Predicted Questions</h1>
          </div>
        </div>
        <div className="section">
          <div className="container">
            <LoadingScreen message="Generating predicted exam questions..." />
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
            <h1 className="page-title">Predicted Questions</h1>
          </div>
        </div>
        <div className="section">
          <div className="container">
            <div className="alert alert-error">
              <AlertTriangle size={20} />
              <div>
                <p className="font-semibold">No Questions Available</p>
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
              <HelpCircle size={32} />
              Predicted Exam Questions
            </h1>
            <p className="page-subtitle">
              AI-generated likely exam questions based on pattern analysis of your uploaded papers.
            </p>
          </motion.div>
        </div>
      </div>

      <div className="section">
        <div className="container space-y-6">
          {/* Filters */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="card p-4"
          >
            <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center">
              <div className="flex items-center gap-2 text-[var(--gray)]">
                <Filter size={16} />
                <span className="text-sm font-medium">Filters:</span>
              </div>

              <div className="flex flex-wrap gap-3">
                <div>
                  <label className="text-xs text-[var(--gray)] mb-1 block">Question Type</label>
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="w-40"
                  >
                    {questionTypes.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs text-[var(--gray)] mb-1 block">Probability</label>
                  <select
                    value={filterProb}
                    onChange={(e) => setFilterProb(e.target.value)}
                    className="w-40"
                  >
                    <option value="All">All Probabilities</option>
                    <option value="High">High (≥70%)</option>
                    <option value="Medium">Medium (40-69%)</option>
                    <option value="Low">Low (&lt;40%)</option>
                  </select>
                </div>

                <div className="flex-1 min-w-[200px]">
                  <label className="text-xs text-[var(--gray)] mb-1 block">Search</label>
                  <input
                    type="text"
                    placeholder="Search questions or topics..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>

              <button
                onClick={handleExport}
                disabled={filteredQuestions.length === 0}
                className="btn btn-secondary ml-auto"
              >
                <Download size={16} />
                Export
              </button>
            </div>
          </motion.div>

          {/* Results Count */}
          <div className="flex items-center justify-between">
            <p className="text-sm text-[var(--gray)]">
              Showing <span className="font-semibold text-[var(--dark)]">{filteredQuestions.length}</span> of{' '}
              <span className="font-semibold text-[var(--dark)]">{questions.length}</span> predicted questions
            </p>
            <div className="flex items-center gap-2">
              <BookOpen size={14} className="text-[var(--primary)]" />
              <span className="text-sm text-[var(--gray)]">
                Based on {topics.length} detected topics
              </span>
            </div>
          </div>

          {/* Questions Grid */}
          <div className="grid grid-2">
            {filteredQuestions.map((question, index) => (
              <QuestionCard key={question.id} question={question} index={index} />
            ))}
          </div>

          {filteredQuestions.length === 0 && (
            <div className="empty-state py-12">
              <div className="empty-state-icon">❓</div>
              <p className="text-[var(--gray)] font-medium">No questions match your filters.</p>
              <p className="text-sm text-[var(--gray)] mt-1">Try adjusting your search or filter criteria.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Questions;
