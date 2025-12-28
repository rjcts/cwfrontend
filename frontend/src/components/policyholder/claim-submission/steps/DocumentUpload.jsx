import React, { useState } from 'react';
import { useFormContext } from 'react-hook-form';

const DocumentUpload = () => {
  const { setValue, watch } = useFormContext();
  const files = watch("documents") || [];

  const requiredDocs = [
    { id: 'discharge', label: 'Discharge Summary', desc: 'Must be signed and stamped by the hospital' },
    { id: 'finalBill', label: 'Final Hospital Bill', desc: 'Detailed breakup of all expenses' },
    { id: 'paymentReceipt', label: 'Payment Receipts', desc: 'Proof of payment made to the hospital' },
    { id: 'medicalReports', label: 'Diagnostic Reports', desc: 'Lab reports, X-rays, or Scan results' },
  ];

  const updateFiles = (newFiles) => {
    const updatedList = [...files, ...Array.from(newFiles)];
    setValue("documents", updatedList, { shouldValidate: true });
  };

  const handleFileDrop = (e) => {
    e.preventDefault();
    const uploadedFiles = Array.from(e.dataTransfer.files);
    setFiles((prev) => [...prev, ...uploadedFiles]);
  };

  const removeFile = (indexToRemove) => {
    const filtered = files.filter((_, i) => i !== indexToRemove);
    setValue("documents", filtered, { shouldValidate: true });
  };

  return (
    <div className="container-fluid px-0">
      <h5 className="text-secondary fw-bold mb-4">
        <i className="bi bi-file-earmark-medical me-2 text-primary"></i>Supporting Documents
      </h5>

      <div className="row g-4">
        {/* Left Side: Drag & Drop Zone */}
        <div className="col-lg-7">
          <div 
            className="border border-2 border-dashed rounded-4 p-5 text-center bg-light transition-all"
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleFileDrop}
            style={{ cursor: 'pointer', borderStyle: 'dashed !important' }}
          >
            <i className="bi bi-cloud-arrow-up fs-1 text-primary mb-3 d-block"></i>
            <h6 className="fw-bold">Drag and drop files here</h6>
            <p className="text-muted small">or click to browse from your device</p>
            
            {/* Hidden Input connected to logic */}
            <input 
              type="file" 
              multiple 
              className="d-none" 
              id="fileInput" 
              onChange={(e) => updateFiles(e.target.files)} 
            />
            
            <label htmlFor="fileInput" className="btn btn-outline-primary btn-sm px-4 rounded-pill">Select Files</label>
            <div className="mt-3 text-muted" style={{ fontSize: '11px' }}>
              Supported: PDF, JPG, PNG (Max 5MB per file)
            </div>
          </div>

          {/* Uploaded Files List */}
          {files.length > 0 && (
            <div className="mt-4">
              <h6 className="fw-bold mb-3 small">Uploaded ({files.length})</h6>
              <ul className="list-group shadow-sm">
                {files.map((file, index) => (
                  <li key={index} className="list-group-item d-flex justify-content-between align-items-center border-0 bg-white mb-2 rounded shadow-sm">
                    <div className="d-flex align-items-center">
                      <i className="bi bi-file-earmark-pdf text-danger me-3 fs-5"></i>
                      <div>
                        <div className="small fw-bold text-truncate" style={{ maxWidth: '200px' }}>{file.name}</div>
                        <small className="text-muted">{(file.size / 1024 / 1024).toFixed(2)} MB</small>
                      </div>
                    </div>
                    <button type="button" className="btn btn-link text-danger p-0" onClick={() => removeFile(index)}>
                      <i className="bi bi-trash"></i>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Right Side: Required Checklist */}
        <div className="col-lg-5">
          <div className="card border-0 bg-primary-subtle p-4" style={{ borderRadius: '15px' }}>
            <h6 className="fw-bold text-primary mb-3">Document Checklist</h6>
            <div className="list-group list-group-flush bg-transparent">
              {requiredDocs.map((doc) => (
                <div key={doc.id} className="bg-transparent border-0 mb-3">
                  <div className="d-flex align-items-start">
                    <div className="me-3 mt-1">
                      <i className="bi bi-check-circle-fill text-primary"></i>
                    </div>
                    <div>
                      <div className="fw-bold small text-dark">{doc.label}</div>
                      <div className="text-muted" style={{ fontSize: '12px' }}>{doc.desc}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
  
};

export default DocumentUpload;