import React, { useState, useCallback } from 'react';
import { Upload, File, X, CheckCircle, AlertCircle, FileText } from 'lucide-react';

const FileUploader = ({ onUpload, uploading, uploadResult }) => {
  const [isDragActive, setIsDragActive] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    const files = Array.from(e.dataTransfer.files).filter((file) => {
      const ext = file.name.split('.').pop().toLowerCase();
      return ['pdf', 'docx', 'txt'].includes(ext);
    });

    if (files.length > 0) {
      setSelectedFiles((prev) => [...prev, ...files]);
    }
  }, []);

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      setSelectedFiles((prev) => [...prev, ...files]);
    }
  };

  const removeFile = (index) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpload = () => {
    if (selectedFiles.length > 0) {
      onUpload(selectedFiles);
      setSelectedFiles([]);
    }
  };

  const getFileIcon = (filename) => {
    const ext = filename.split('.').pop().toLowerCase();
    if (ext === 'pdf') return 'pdf';
    if (ext === 'docx') return 'docx';
    return 'txt';
  };

  return (
    <div className="space-y-4">
      {/* Drop Zone */}
      <div
        className={`upload-zone ${isDragActive ? 'active' : ''}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => document.getElementById('file-input').click()}
      >
        <input
          id="file-input"
          type="file"
          multiple
          accept=".pdf,.docx,.txt"
          className="hidden"
          onChange={handleFileSelect}
        />
        <div className="w-16 h-16 rounded-full bg-[var(--light)] flex items-center justify-center mx-auto mb-4">
          <Upload size={28} className="text-[var(--primary)]" />
        </div>
        <h3 className="text-lg font-semibold text-[var(--dark)] mb-2">
          Drop your exam papers here
        </h3>
        <p className="text-[var(--gray)] text-sm mb-4">
          Support for PDF, DOCX, and TXT files
        </p>
        <button className="btn btn-secondary text-sm">
          <FileText size={16} />
          Browse Files
        </button>
      </div>

      {/* Selected Files */}
      {selectedFiles.length > 0 && (
        <div className="space-y-2 animate-fade-in">
          <h4 className="font-semibold text-sm text-[var(--gray)]">
            Selected Files ({selectedFiles.length})
          </h4>
          {selectedFiles.map((file, index) => (
            <div key={index} className="file-list-item">
              <div className="file-info">
                <div className={`file-icon ${getFileIcon(file.name)}`}>
                  <File size={18} />
                </div>
                <div>
                  <p className="font-medium text-sm text-[var(--dark)]">{file.name}</p>
                  <p className="text-xs text-[var(--gray)]">
                    {(file.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              </div>
              <button
                onClick={() => removeFile(index)}
                className="p-1.5 rounded-lg hover:bg-[var(--light)] text-[var(--gray)] hover:text-[var(--danger)] transition-colors"
              >
                <X size={16} />
              </button>
            </div>
          ))}

          <button
            onClick={handleUpload}
            disabled={uploading}
            className="btn btn-primary w-full mt-4"
          >
            {uploading ? (
              <>
                <div className="loading-spinner" style={{ width: 20, height: 20, borderWidth: 2 }} />
                Uploading...
              </>
            ) : (
              <>
                <Upload size={18} />
                Upload {selectedFiles.length} File{selectedFiles.length > 1 ? 's' : ''}
              </>
            )}
          </button>
        </div>
      )}

      {/* Upload Result */}
      {uploadResult && (
        <div className={`alert ${uploadResult.success ? 'alert-success' : 'alert-error'} animate-fade-in`}>
          {uploadResult.success ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
          <span>{uploadResult.message}</span>
        </div>
      )}
    </div>
  );
};

export default FileUploader;
