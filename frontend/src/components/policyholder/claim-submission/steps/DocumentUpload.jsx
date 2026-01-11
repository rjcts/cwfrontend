import React, { useState } from 'react';
import { useFormContext } from 'react-hook-form';

const DocumentUpload = () => {
  const { setValue, watch } = useFormContext();
  const files = watch("attachedDocuments") || [];
  const [dragActive, setDragActive] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const requiredDocs = [
    { id: 'discharge', label: 'Discharge Summary', desc: 'Must be signed and stamped by the hospital' },
    { id: 'finalBill', label: 'Final Hospital Bill', desc: 'Detailed breakup of all expenses' },
    { id: 'paymentReceipt', label: 'Payment Receipts', desc: 'Proof of payment made to the hospital' },
    { id: 'medicalReports', label: 'Diagnostic Reports', desc: 'Lab reports, X-rays, or Scan results' },
  ];

  const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
  const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];

  const validateFiles = (fileList) => {
    const validFiles = [];
    const errors = [];

    Array.from(fileList).forEach((file) => {
      if (!ALLOWED_TYPES.includes(file.type)) {
        errors.push(`${file.name}: Invalid file type. Only PDF, JPG, and PNG are allowed.`);
      } else if (file.size > MAX_FILE_SIZE) {
        errors.push(`${file.name}: File size exceeds 5MB limit.`);
      } else {
        validFiles.push(file);
      }
    });

    if (errors.length > 0) {
      setUploadError(errors[0]);
      setTimeout(() => setUploadError(''), 5000);
    }

    return validFiles;
  };

  const updateFiles = (newFiles) => {
    const validFiles = validateFiles(newFiles);
    if (validFiles.length > 0) {
      const updatedList = [...files, ...validFiles];
      setValue("attachedDocuments", updatedList, { shouldValidate: true });
    }
  };

  const handleFileDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    const droppedFiles = e.dataTransfer.files;
    updateFiles(droppedFiles);
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragActive(false);
  };

  const removeFile = (indexToRemove) => {
    const filtered = files.filter((_, i) => i !== indexToRemove);
    setValue("attachedDocuments", filtered, { shouldValidate: true });
  };

  const getFileIcon = (fileName) => {
    const ext = fileName.split('.').pop().toLowerCase();
    if (ext === 'pdf') return 'bi-file-earmark-pdf text-danger';
    if (['jpg', 'jpeg', 'png'].includes(ext)) return 'bi-file-earmark-image text-success';
    return 'bi-file-earmark text-secondary';
  };

  return (
    <div className="container-fluid px-0">
      <h5 className="text-secondary fw-bold mb-4">
        <i className="bi bi-file-earmark-medical me-2 text-primary"></i>Supporting Documents
      </h5>

      {/* Error Alert */}
      {uploadError && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          <i className="bi bi-exclamation-triangle-fill me-2"></i>
          {uploadError}
          <button type="button" className="btn-close" onClick={() => setUploadError('')}></button>
        </div>
      )}

      <div className="row g-4">
        {/* Left Side: Drag & Drop Zone */}
        <div className="col-lg-7">
          <div 
            className={`border border-2 border-dashed rounded-4 p-5 text-center transition-all ${
              dragActive ? 'bg-primary-subtle border-primary' : 'bg-light'
            }`}
            onDragOver={(e) => e.preventDefault()}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDrop={handleFileDrop}
            style={{ 
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              minHeight: '250px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center'
            }}
          >
            <i className={`bi bi-cloud-arrow-up fs-1 mb-3 d-block ${dragActive ? 'text-primary' : 'text-primary'}`}></i>
            <h6 className="fw-bold">{dragActive ? 'Drop files here' : 'Drag and drop files here'}</h6>
            <p className="text-muted small">or click to browse from your device</p>
            
            {/* Hidden Input connected to logic */}
            <input 
              type="file" 
              multiple 
              className="d-none" 
              id="fileInput"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => updateFiles(e.target.files)} 
            />
            
            <label htmlFor="fileInput" className="btn btn-outline-primary btn-sm px-4 rounded-pill" style={{ cursor: 'pointer' }}>
              <i className="bi bi-folder2-open me-2"></i>Select Files
            </label>
            <div className="mt-3 text-muted" style={{ fontSize: '11px' }}>
              <i className="bi bi-info-circle me-1"></i>
              Supported: PDF, JPG, PNG (Max 5MB per file)
            </div>
          </div>

          {/* Uploaded Files List */}
          {files.length > 0 && (
            <div className="mt-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h6 className="fw-bold small mb-0">
                  <i className="bi bi-file-earmark-check me-2 text-success"></i>
                  Uploaded Documents ({files.length})
                </h6>
                <span className="badge bg-success-subtle text-success">
                  {(files.reduce((acc, file) => acc + file.size, 0) / 1024 / 1024).toFixed(2)} MB Total
                </span>
              </div>
              <div className="list-group shadow-sm">
                {files.map((file, index) => (
                  <div key={index} className="list-group-item d-flex justify-content-between align-items-center border-0 bg-white mb-2 rounded-3 shadow-sm p-3">
                    <div className="d-flex align-items-center flex-grow-1">
                      <i className={`bi ${getFileIcon(file.name)} me-3 fs-4`}></i>
                      <div className="flex-grow-1" style={{ minWidth: 0 }}>
                        <div className="small fw-bold text-truncate">{file.name}</div>
                        <small className="text-muted">
                          <i className="bi bi-hdd me-1"></i>
                          {(file.size / 1024 / 1024).toFixed(2)} MB
                        </small>
                      </div>
                    </div>
                    <button 
                      type="button" 
                      className="btn btn-sm btn-outline-danger rounded-circle ms-3" 
                      onClick={() => removeFile(index)}
                      style={{ width: '32px', height: '32px', padding: 0 }}
                      title="Remove file"
                    >
                      <i className="bi bi-trash"></i>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {files.length === 0 && (
            <div className="mt-4 text-center text-muted">
              <i className="bi bi-inbox fs-2 d-block mb-2"></i>
              <p className="small">No documents uploaded yet</p>
            </div>
          )}
        </div>

        {/* Right Side: Required Checklist */}
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm p-4" style={{ borderRadius: '12px', backgroundColor: '#f8f9fa' }}>
            <h6 className="fw-bold mb-3" style={{ color: '#667eea' }}>
              <i className="bi bi-list-check me-2"></i>Document Checklist
            </h6>
            <div className="list-group list-group-flush bg-transparent">
              {requiredDocs.map((doc) => (
                <div key={doc.id} className="bg-transparent border-0 mb-3 pb-3 border-bottom">
                  <div className="d-flex align-items-start">
                    <div className="me-3 mt-1">
                      <i className="bi bi-check-circle-fill" style={{ color: '#667eea', fontSize: '1.1rem' }}></i>
                    </div>
                    <div className="flex-grow-1">
                      <div className="fw-bold small text-dark">{doc.label}</div>
                      <div className="text-muted" style={{ fontSize: '12px' }}>{doc.desc}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Upload Tips */}
            <div className="mt-3 p-3 rounded-3" style={{ backgroundColor: '#fff3cd' }}>
              <h6 className="small fw-bold mb-2 text-warning-emphasis">
                <i className="bi bi-lightbulb me-2"></i>Upload Tips
              </h6>
              <ul className="small mb-0 ps-3" style={{ fontSize: '11px', color: '#856404' }}>
                <li>Ensure all documents are clearly visible</li>
                <li>Upload original copies, not photocopies</li>
                <li>Files must be properly signed and stamped</li>
                <li>Compress large files before uploading</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
  
};

export default DocumentUpload;