import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileUp, CheckCircle, AlertTriangle, ArrowRight, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';
import FileUploader from '../components/FileUploader';
import { uploadFiles, analyzePapers, getFiles, resetAnalysis } from '../services/api';
import LoadingScreen from '../components/LoadingScreen';

const Upload = () => {
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);
  const [existingFiles, setExistingFiles] = useState([]);
  const [analysisResult, setAnalysisResult] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchFiles();
  }, []);

  const fetchFiles = async () => {
    try {
      const data = await getFiles();
      setExistingFiles(data.files || []);
    } catch {
      setExistingFiles([]);
    }
  };

  const handleUpload = async (files) => {
    setUploading(true);
    setUploadResult(null);
    try {
      const data = await uploadFiles(files);
      setUploadResult({
        success: data.total_uploaded > 0,
        message: data.message,
      });
      if (data.total_uploaded > 0) {
        await fetchFiles();
      }
    } catch (error) {
      setUploadResult({
        success: false,
        message: error.response?.data?.error || 'Upload failed. Please try again.',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleAnalyze = async () => {
    if (existingFiles.length === 0) {
      setUploadResult({
        success: false,
        message: 'Please upload at least one file before analyzing.',
      });
      return;
    }

    setAnalyzing(true);
    setAnalysisResult(null);
    try {
      const data = await analyzePapers();
      setAnalysisResult({
        success: true,
        topicsDetected: data.topics_detected,
        documentsAnalyzed: data.documents_analyzed,
      });
      // Auto-navigate to dashboard after 2 seconds
      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);
    } catch (error) {
      setAnalysisResult({
        success: false,
        message: error.response?.data?.error || 'Analysis failed. Please try again.',
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const handleReset = async () => {
    try {
      await resetAnalysis();
      setExistingFiles([]);
      setUploadResult(null);
      setAnalysisResult(null);
    } catch (error) {
      console.error('Reset failed:', error);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="page-title">Upload Exam Papers</h1>
            <p className="page-subtitle">
              Upload past exam papers, CATs, and revision materials to get AI-powered predictions.
            </p>
          </motion.div>
        </div>
      </div>

      <div className="section">
        <div className="container">
          <div className="grid grid-2">
            {/* Upload Section */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
            >
              <div className="card p-6">
                <h2 className="text-xl font-bold text-[var(--dark)] mb-1 flex items-center gap-2">
                  <FileUp size={20} className="text-[var(--primary)]" />
                  Upload Files
                </h2>
                <p className="text-sm text-[var(--gray)] mb-6">
                  Supported formats: PDF, DOCX, TXT
                </p>
                <FileUploader
                  onUpload={handleUpload}
                  uploading={uploading}
                  uploadResult={uploadResult}
                />
              </div>
            </motion.div>

            {/* Analysis Section */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="space-y-4"
            >
              {/* Existing Files */}
              <div className="card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-[var(--dark)]">
                    Uploaded Files ({existingFiles.length})
                  </h2>
                  {existingFiles.length > 0 && (
                    <button
                      onClick={handleReset}
                      className="text-sm text-[var(--danger)] hover:text-red-700 flex items-center gap-1"
                    >
                      <Trash2 size={14} />
                      Reset All
                    </button>
                  )}
                </div>

                {existingFiles.length === 0 ? (
                  <div className="empty-state py-8">
                    <div className="empty-state-icon">📄</div>
                    <p className="text-[var(--gray)]">No files uploaded yet</p>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {existingFiles.map((file, index) => (
                      <div key={index} className="file-list-item">
                        <div className="file-info">
                          <div className="file-icon txt">
                            <FileUp size={16} />
                          </div>
                          <div>
                            <p className="font-medium text-sm text-[var(--dark)]">{file.filename}</p>
                            <p className="text-xs text-[var(--gray)]">
                              {file.word_count?.toLocaleString()} words · {file.sentence_count} sentences
                            </p>
                          </div>
                        </div>
                        <CheckCircle size={16} className="text-[var(--success)]" />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Analyze Button */}
              <div className="card p-6">
                <h2 className="text-xl font-bold text-[var(--dark)] mb-3">Run Analysis</h2>
                <p className="text-sm text-[var(--gray)] mb-4">
                  Click below to analyze all uploaded papers using NLP and machine learning.
                </p>

                {analyzing ? (
                  <LoadingScreen message="Analyzing your papers with AI..." />
                ) : (
                  <>
                    <button
                      onClick={handleAnalyze}
                      disabled={existingFiles.length === 0}
                      className="btn btn-primary w-full"
                    >
                      <ArrowRight size={18} />
                      Run AI Analysis
                    </button>

                    {analysisResult && (
                      <div className={`mt-4 alert ${analysisResult.success ? 'alert-success' : 'alert-error'}`}>
                        {analysisResult.success ? <CheckCircle size={20} /> : <AlertTriangle size={20} />}
                        <div>
                          {analysisResult.success ? (
                            <>
                              <p className="font-semibold">Analysis Complete!</p>
                              <p className="text-sm">
                                Detected {analysisResult.topicsDetected} topics from {analysisResult.documentsAnalyzed} documents.
                                Redirecting to dashboard...
                              </p>
                            </>
                          ) : (
                            <p>{analysisResult.message}</p>
                          )}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Upload;
