/**
 * API Service for AI Exam Question Predictor
 * Handles all communication with the Flask backend
 */
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Upload files
export const uploadFiles = async (files) => {
  const formData = new FormData();
  files.forEach((file) => {
    formData.append('files', file);
  });

  const response = await api.post('/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

// Run analysis
export const analyzePapers = async () => {
  const response = await api.post('/analyze');
  return response.data;
};

// Get topics
export const getTopics = async (limit = 20) => {
  const response = await api.get(`/topics?limit=${limit}`);
  return response.data;
};

// Get questions
export const getQuestions = async (limit = 15) => {
  const response = await api.get(`/questions?limit=${limit}`);
  return response.data;
};

// Get statistics
export const getStatistics = async () => {
  const response = await api.get('/statistics');
  return response.data;
};

// Get patterns
export const getPatterns = async () => {
  const response = await api.get('/patterns');
  return response.data;
};

// Get recommendations
export const getRecommendations = async () => {
  const response = await api.get('/recommendations');
  return response.data;
};

// Get uploaded files
export const getFiles = async () => {
  const response = await api.get('/files');
  return response.data;
};

// Reset analysis
export const resetAnalysis = async () => {
  const response = await api.post('/reset');
  return response.data;
};

// Health check
export const healthCheck = async () => {
  const response = await api.get('/health');
  return response.data;
};

export default api;
