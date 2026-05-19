import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Upload from './pages/Upload';
import Dashboard from './pages/Dashboard';
import Questions from './pages/Questions';

const App = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/upload" element={<Upload />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/questions" element={<Questions />} />
        </Routes>
      </main>
      <footer className="footer">
        <div className="container">
          <p className="text-sm">
            AI Exam Question Predictor — Built with React, Flask, scikit-learn & NLP
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
