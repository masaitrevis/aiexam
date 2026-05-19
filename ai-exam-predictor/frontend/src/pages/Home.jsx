import React from 'react';
import { Link } from 'react-router-dom';
import { Brain, FileUp, BarChart3, HelpCircle, Sparkles, Target, Zap, Shield } from 'lucide-react';
import { motion } from 'framer-motion';

const Home = () => {
  const features = [
    {
      icon: FileUp,
      title: 'Upload Past Papers',
      description: 'Drag and drop PDF, DOCX, or TXT files containing past exam papers, CATs, and revision materials.',
    },
    {
      icon: Brain,
      title: 'AI-Powered Analysis',
      description: 'Advanced NLP and machine learning algorithms analyze text to detect recurring topics and patterns.',
    },
    {
      icon: BarChart3,
      title: 'Topic Probability Scoring',
      description: 'Get ranked topics with probability scores showing how likely each topic is to appear in the exam.',
    },
    {
      icon: HelpCircle,
      title: 'Question Generation',
      description: 'AI generates realistic exam questions based on detected patterns, topics, and lecturer trends.',
    },
    {
      icon: Target,
      title: 'Revision Strategy',
      description: 'Receive personalized revision recommendations prioritizing high-probability topics.',
    },
    {
      icon: Zap,
      title: 'Pattern Detection',
      description: 'Identify common question types like "Explain", "Discuss", "Compare" and prepare accordingly.',
    },
  ];

  const steps = [
    { step: '1', title: 'Upload Papers', desc: 'Upload your past exam papers and revision materials' },
    { step: '2', title: 'Run Analysis', desc: 'Let the AI analyze patterns, topics, and frequencies' },
    { step: '3', title: 'View Predictions', desc: 'See predicted topics, questions, and revision tips' },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="hero">
        <div className="container hero-content">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-6">
              <Sparkles size={16} className="text-[var(--accent)]" />
              <span className="text-sm font-medium text-white/90">AI-Powered Exam Preparation</span>
            </div>
            <h1 className="hero-title">
              Predict Your<br />
              <span className="gradient-text">Exam Questions</span>
            </h1>
            <p className="hero-subtitle">
              Upload past papers and let AI analyze patterns, detect recurring topics, 
              and generate likely exam questions to help you revise smarter.
            </p>
            <div className="hero-buttons">
              <Link to="/upload" className="btn btn-primary btn-lg">
                <FileUp size={20} />
                Start Uploading
              </Link>
              <Link to="/dashboard" className="btn btn-secondary btn-lg">
                <BarChart3 size={20} />
                View Dashboard
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section className="section">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-[var(--dark)] mb-3">How It Works</h2>
            <p className="text-[var(--gray)] max-w-xl mx-auto">
              Three simple steps to get AI-powered exam predictions
            </p>
          </div>
          <div className="grid grid-3">
            {steps.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15 }}
                className="text-center"
              >
                <div className="w-16 h-16 rounded-2xl gradient-bg flex items-center justify-center mx-auto mb-4 text-white text-2xl font-bold shadow-lg">
                  {item.step}
                </div>
                <h3 className="text-xl font-bold text-[var(--dark)] mb-2">{item.title}</h3>
                <p className="text-[var(--gray)]">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="section" style={{ background: 'var(--light)' }}>
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-[var(--dark)] mb-3">Powerful Features</h2>
            <p className="text-[var(--gray)] max-w-xl mx-auto">
              Everything you need to prepare smarter for your exams
            </p>
          </div>
          <div className="grid grid-3">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="feature-card"
              >
                <div className="feature-icon">
                  <feature.icon size={24} />
                </div>
                <h3 className="feature-title">{feature.title}</h3>
                <p className="feature-desc">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section">
        <div className="container">
          <div className="text-center py-12 px-6 rounded-2xl gradient-bg text-white">
            <h2 className="text-3xl font-bold mb-4">Ready to Ace Your Exams?</h2>
            <p className="text-white/80 max-w-lg mx-auto mb-6">
              Start by uploading your past papers and let our AI do the heavy lifting of prediction and analysis.
            </p>
            <Link to="/upload" className="btn bg-white text-[var(--primary)] hover:bg-white/90 font-bold">
              <Zap size={20} />
              Get Started Now
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
