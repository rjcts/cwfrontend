import React, { useState } from 'react';
import { useFormContext, Controller } from 'react-hook-form';
import { uploadFile } from '../../../../utils/fileUploadService';

const DocumentUpload = () => {
  const { setValue, watch, control, formState: { errors } } = useFormContext();
  const documents = watch("attachedDocuments") || [];
  const [dragActive, setDragActive] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [selectedDocType, setSelectedDocType] = useState('');

  const documentTypes = [
    { id: 'discharge', label: 'Discharge Summary', desc: 'Signed and stamped by the hospital', icon: 'bi-file-earmark-medical' },
    { id: 'finalBill', label: 'Final Hospital Bill', desc: 'Detailed breakup of all expenses', icon: 'bi-receipt' },
    { id: 'paymentReceipt', label: 'Payment Receipts', desc: 'Proof of payment to hospital', icon: 'bi-credit-card' },
    { id: 'medicalReports', label: 'Diagnostic Reports', desc: 'Lab reports, X-rays, or scans', icon: 'bi-clipboard2-pulse' },
    { id: 'prescription', label: 'Prescription', desc: 'Doctor\'s prescription', icon: 'bi-file-earmark-text' },
    { id: 'other', label: 'Other Documents', desc: 'Any other supporting documents', icon: 'bi-file-earmark' },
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

  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });
  };

  const updateFiles = async (newFiles) => {
    if (!selectedDocType) {
      setUploadError('Please select a document type first');
      setTimeout(() => setUploadError(''), 3000);
      return;
    }

    const validFiles = validateFiles(newFiles);
    if (validFiles.length > 0) {
      const docType = documentTypes.find(dt => dt.id === selectedDocType);
      
      // Create document objects with file upload
      const documentPromises = validFiles.map(async (file) => {
        try {
          // Convert file to base64
          const base64Data = await convertToBase64(file);
          
          const docObject = {
            name: file.name,
            type: docType.label,  // Use label instead of id (e.g., "Discharge Summary")
            size: file.size,
            uploadedDate: new Date().toISOString(),
            path: base64Data  // Store base64 data as path
          };
          
          return docObject;
        } catch (error) {
          console.error('Error processing file:', error);
          return null;
        }
      });

      const newDocuments = (await Promise.all(documentPromises)).filter(doc => doc !== null);
      
      if (newDocuments.length > 0) {
        const updatedList = [...documents, ...newDocuments];
        
        setValue("attachedDocuments", updatedList, { shouldValidate: true, shouldDirty: true });
        
        // Reset selected type
        setSelectedDocType('');
      }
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

  const removeDocument = (indexToRemove) => {
    const filtered = documents.filter((_, i) => i !== indexToRemove);
    setValue("attachedDocuments", filtered, { shouldValidate: true });
  };

  const getFileIcon = (fileName) => {
    const ext = fileName.split('.').pop().toLowerCase();
    if (ext === 'pdf') return 'bi-file-earmark-pdf text-danger';
    if (['jpg', 'jpeg', 'png', 'gif'].includes(ext)) return 'bi-file-earmark-image text-success';
    return 'bi-file-earmark text-secondary';
  };

  const groupedDocuments = documentTypes.map(docType => ({
    ...docType,
    docs: documents.filter(doc => doc.type === docType.label)
  }));

  return (
    <div className="container-fluid px-0">
      <h5 className="text-secondary fw-bold mb-4">
        <i className="bi bi-file-earmark-medical me-2 text-primary"></i>Supporting Documents
      </h5>

      {/* Validation Error */}
      {errors.attachedDocuments && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          <i className="bi bi-exclamation-triangle-fill me-2"></i>
          {errors.attachedDocuments.message}
          <button type="button" className="btn-close" onClick={() => {}}></button>
        </div>
      )}

      {/* Error Alert */}
      {uploadError && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          <i className="bi bi-exclamation-triangle-fill me-2"></i>
          {uploadError}
          <button type="button" className="btn-close" onClick={() => setUploadError('')}></button>
        </div>
      )}

      <div className="row g-4">
        {/* Wrap the entire upload section with Controller for validation */}
        <Controller
          name="attachedDocuments"
          control={control}
          rules={{
            validate: (value) => {
              if (!value || value.length === 0) {
                return "Please upload at least one supporting document";
              }
              // Check for required document types
              const hasDischarge = value.some(doc => doc.type === 'Discharge Summary');
              const hasBill = value.some(doc => doc.type === 'Final Hospital Bill');
              
              if (!hasDischarge && !hasBill) {
                return "Please upload at least a Discharge Summary or Final Hospital Bill";
              }
              
              return true;
            }
          }}
          render={({ field }) => (
            <>
        {/* Left Side: Upload Section */}
        <div className="col-lg-7">
          {/* Document Type Selection */}
          <div className="mb-4">
            <label className="form-label fw-bold">
              <i className="bi bi-tag me-2 text-primary"></i>
              Select Document Type <span className="text-danger">*</span>
            </label>
            <select 
              className="form-select form-select-lg shadow-sm"
              value={selectedDocType}
              onChange={(e) => setSelectedDocType(e.target.value)}
              style={{ borderRadius: '12px' }}
            >
              <option value="">Choose document type...</option>
              {documentTypes.map(docType => (
                <option key={docType.id} value={docType.id}>
                  {docType.label} - {docType.desc}
                </option>
              ))}
            </select>
          </div>

          {/* Drag & Drop Zone */}
          <div 
            className={`border border-2 border-dashed rounded-4 p-5 text-center transition-all ${
              dragActive ? 'bg-primary-subtle border-primary' : selectedDocType ? 'bg-light' : 'bg-light opacity-50'
            }`}
            onDragOver={(e) => e.preventDefault()}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDrop={handleFileDrop}
            style={{ 
              cursor: selectedDocType ? 'pointer' : 'not-allowed',
              transition: 'all 0.3s ease',
              minHeight: '250px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              pointerEvents: selectedDocType ? 'auto' : 'none'
            }}
          >
            <i className={`bi bi-cloud-arrow-up fs-1 mb-3 d-block ${dragActive ? 'text-primary' : selectedDocType ? 'text-primary' : 'text-muted'}`}></i>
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
              disabled={!selectedDocType}
            />
            
            <label 
              htmlFor="fileInput" 
              className={`btn btn-outline-primary btn-sm px-4 rounded-pill ${!selectedDocType ? 'disabled' : ''}`}
              style={{ cursor: selectedDocType ? 'pointer' : 'not-allowed' }}
            >
              <i className="bi bi-folder2-open me-2"></i>Select Files
            </label>
            <div className="mt-3 text-muted" style={{ fontSize: '11px' }}>
              <i className="bi bi-info-circle me-1"></i>
              Supported: PDF, JPG, PNG (Max 5MB per file)
            </div>
          </div>

          {/* Summary */}
              {documents.length > 0 && (
            <div className="mt-3 p-3 bg-success-subtle rounded-3 d-flex justify-content-between align-items-center">
              <span className="fw-semibold text-success">
                <i className="bi bi-check-circle-fill me-2"></i>
                {documents.length} document{documents.length !== 1 ? 's' : ''} uploaded
              </span>
              <span className="badge bg-success">
                {(documents.reduce((acc, doc) => acc + doc.size, 0) / 1024 / 1024).toFixed(2)} MB
              </span>
            </div>
          )}
        </div>

        {/* Right Side: Uploaded Documents by Type */}
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm" style={{ borderRadius: '12px', maxHeight: '600px', overflowY: 'auto' }}>
            <div className="card-body p-4">
              <h6 className="fw-bold mb-3" style={{ color: '#667eea' }}>
                <i className="bi bi-files me-2"></i>Uploaded Documents ({documents.length})
              </h6>
              
              {documents.length === 0 ? (
                <div className="text-center text-muted py-5">
                  <i className="bi bi-inbox fs-2 d-block mb-2"></i>
                  <p className="small">No documents uploaded yet</p>
                </div>
              ) : (
                <div className="accordion accordion-flush" id="documentsAccordion">
                  {groupedDocuments.filter(group => group.docs.length > 0).map((group, groupIdx) => (
                    <div key={group.id} className="accordion-item border-0 mb-2">
                      <h2 className="accordion-header">
                        <button 
                          className="accordion-button collapsed shadow-sm rounded-3 py-2 px-3 bg-light" 
                          type="button" 
                          data-bs-toggle="collapse" 
                          data-bs-target={`#collapse${group.id}`}
                        >
                          <i className={`bi ${group.icon} me-2 text-primary`}></i>
                          <strong className="small">{group.label}</strong>
                          <span className="badge bg-primary ms-auto me-2">{group.docs.length}</span>
                        </button>
                      </h2>
                      <div 
                        id={`collapse${group.id}`} 
                        className="accordion-collapse collapse" 
                        data-bs-parent="#documentsAccordion"
                      >
                        <div className="accordion-body p-2">
                          {group.docs.map((doc, docIdx) => {
                            const originalIndex = documents.findIndex(d => d === doc);
                            return (
                              <div key={docIdx} className="d-flex justify-content-between align-items-center border rounded-3 p-2 mb-2 bg-white">
                                <div className="d-flex align-items-center flex-grow-1" style={{ minWidth: 0 }}>
                                  <i className={`bi ${getFileIcon(doc.name)} me-2 fs-5`}></i>
                                  <div className="flex-grow-1" style={{ minWidth: 0 }}>
                                    <div className="small fw-semibold text-truncate">{doc.name}</div>
                                    <small className="text-muted">
                                      {(doc.size / 1024 / 1024).toFixed(2)} MB
                                    </small>
                                  </div>
                                </div>
                                <button 
                                  type="button" 
                                  className="btn btn-sm btn-outline-danger rounded-circle ms-2" 
                                  onClick={() => removeDocument(originalIndex)}
                                  style={{ width: '28px', height: '28px', padding: 0 }}
                                  title="Remove"
                                >
                                  <i className="bi bi-x"></i>
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Upload Tips */}
          <div className="mt-3 card border-0 shadow-sm" style={{ borderRadius: '12px' }}>
            <div className="card-body p-3" style={{ backgroundColor: '#fff3cd' }}>
              <h6 className="small fw-bold mb-2 text-warning-emphasis">
                <i className="bi bi-lightbulb me-2"></i>Upload Tips
              </h6>
              <ul className="small mb-0 ps-3" style={{ fontSize: '11px', color: '#856404' }}>
                <li>Select document type before uploading</li>
                <li>Ensure documents are clearly visible</li>
                <li>Upload signed and stamped copies</li>
                <li>Compress large files before uploading</li>
              </ul>
            </div>
          </div>
        </div>
            </>
          )}
        />
      </div>
    </div>
  );
  
};

export default DocumentUpload;