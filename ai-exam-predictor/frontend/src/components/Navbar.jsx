import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Brain, Menu, X, FileUp, BarChart3, HelpCircle, Home } from 'lucide-react';
import { healthCheck } from '../services/api';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [backendStatus, setBackendStatus] = useState('checking');
  const location = useLocation();

  useEffect(() => {
    const checkHealth = async () => {
      try {
        await healthCheck();
        setBackendStatus('online');
      } catch {
        setBackendStatus('offline');
      }
    };
    checkHealth();
    const interval = setInterval(checkHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  const navLinks = [
    { path: '/', label: 'Home', icon: Home },
    { path: '/upload', label: 'Upload', icon: FileUp },
    { path: '/dashboard', label: 'Dashboard', icon: BarChart3 },
    { path: '/questions', label: 'Questions', icon: HelpCircle },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass">
      <div className="container">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg gradient-bg flex items-center justify-center">
              <Brain size={20} className="text-white" />
            </div>
            <span className="font-bold text-lg text-[var(--dark)] hidden sm:block">
              AI Exam<span className="gradient-text">Predictor</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  isActive(link.path)
                    ? 'bg-[var(--primary)] text-white'
                    : 'text-[var(--gray)] hover:text-[var(--dark)] hover:bg-[var(--light)]'
                }`}
              >
                <link.icon size={16} />
                {link.label}
              </Link>
            ))}
          </div>

          {/* Status + Mobile Toggle */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 text-xs font-medium">
              <span className={`status-dot ${backendStatus}`}></span>
              <span className={backendStatus === 'online' ? 'text-[var(--success)]' : 'text-[var(--danger)]'}>
                {backendStatus === 'online' ? 'Backend Online' : backendStatus === 'checking' ? 'Checking...' : 'Backend Offline'}
              </span>
            </div>
            <button
              className="md:hidden p-2 rounded-lg hover:bg-[var(--light)]"
              onClick={() => setIsOpen(!isOpen)}
            >
              {isOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden border-t border-[var(--gray-lighter)] bg-white/95 backdrop-blur-lg">
          <div className="container py-3 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                  isActive(link.path)
                    ? 'bg-[var(--primary)] text-white'
                    : 'text-[var(--gray)] hover:bg-[var(--light)]'
                }`}
              >
                <link.icon size={18} />
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
