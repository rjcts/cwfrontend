import React from 'react';
import { Button, Form } from 'react-bootstrap';

const DocumentVerificationStep = ({ claim, documentsForm, onNext, onPrevious, onReportFraud }) => {
  const COLORS = {
    border: '#e5e7eb',
    textMain: '#111827',
    textMuted: '#6b7280',
    primary: '#4f46e5',
    danger: '#dc2626',
  };

  // Custom checkbox styles
  const checkboxStyles = `
    .form-check-input {
      width: 1.25rem;
      height: 1.25rem;
      border: 2px solid #d1d5db;
      border-radius: 4px;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .form-check-input:checked {
      background-color: ${COLORS.primary};
      border-color: ${COLORS.primary};
    }
    .form-check-input:focus {
      box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
      border-color: ${COLORS.primary};
    }
    .form-check-label {
      cursor: pointer;
      margin-left: 0.5rem;
    }
  `;

  const formatFileSize = (bytes) => {
    if (!bytes) return 'N/A';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { 
      day: '2-digit', 
      month: 'short', 
      year: 'numeric' 
    });
  };

  const handleDownloadDocument = (doc) => {
    if (!doc.path) {
      console.error('No file data available');
      return;
    }

    try {
      // Create a temporary link element
      const link = document.createElement('a');
      link.href = doc.path; // base64 data URL
      link.download = doc.name || 'document';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Error downloading file:', error);
    }
  };

  const documents = claim?.attachedDocuments || [];

  const DocumentRow = ({ doc }) => (
    <div style={{ 
      display: 'flex', 
      padding: '12px 0', 
      borderBottom: `1px solid ${COLORS.border}`,
      fontSize: '0.9rem',
      alignItems: 'center'
    }}>
      <div style={{ width: '220px', color: COLORS.textMuted, fontWeight: '500' }}>
        {doc.type}
      </div>
      <div style={{ flex: 1, color: COLORS.textMain, fontWeight: '500' }}>
        {doc.name}
        <span style={{ fontSize: '0.75rem', color: COLORS.textMuted, marginLeft: '12px', fontWeight: '400' }}>
          ({doc.size})
        </span>
      </div>
      <Button 
        variant="link" 
        size="sm" 
        onClick={() => handleDownloadDocument(doc)}
        style={{ color: COLORS.primary, textDecoration: 'none', fontWeight: '600', fontSize: '0.85rem' }}
      >
        View File
      </Button>
    </div>
  );

  const SmallHeading = ({ title }) => (
    <div style={{ 
      fontSize: '0.75rem', 
      fontWeight: '700', 
      color: COLORS.primary, 
      textTransform: 'uppercase', 
      letterSpacing: '0.05em',
      marginTop: '2.5rem',
      marginBottom: '0.5rem'
    }}>
      {title}
    </div>
  );

  return (
    <div>
      <style>{checkboxStyles}</style>
      <Form onSubmit={documentsForm.handleSubmit(onNext)}>
        
        {/* Document List */}
        <SmallHeading title="Submitted Documents" />
        {documents.length > 0 ? (
          <div className="mb-4">
            {documents.map((doc, index) => (
              <DocumentRow key={index} doc={doc} />
            ))}
          </div>
        ) : (
          <div className="mb-4" style={{ 
            padding: '2rem', 
            textAlign: 'center', 
            backgroundColor: '#f9fafb', 
            borderRadius: '8px',
            border: `1px dashed ${COLORS.border}`
          }}>
            <p style={{ color: COLORS.textMuted, margin: 0 }}>No documents uploaded</p>
          </div>
        )}

        {/* Manual Checklist */}
        <div className="mt-5 mb-5" style={{ 
          backgroundColor: '#f9fafb', 
          padding: '24px', 
          borderRadius: '8px', 
          border: `1px solid ${COLORS.border}` 
        }}>
          <p style={{ fontSize: '0.75rem', fontWeight: '700', color: COLORS.textMuted, marginBottom: '16px', textTransform: 'uppercase' }}>
            Document Authenticity Check <span style={{ color: '#ef4444' }}>*</span>
          </p>
          
          <Form.Check
            type="checkbox"
            id="med-verify"
            label={<span>All medical reports are signed and stamped by the hospital <span style={{ color: '#ef4444' }}>*</span></span>}
            className="mb-3"
            style={{ fontSize: '0.9rem' }}
            {...documentsForm.register('medicalReportVerified', { required: true })}
          />
          {documentsForm.formState.errors.medicalReportVerified && (
            <p style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '-10px', marginBottom: '10px' }}>This field is required</p>
          )}
          
          <Form.Check
            type="checkbox"
            id="bill-verify"
            label={<span>Original bills and tax invoices match requested amount <span style={{ color: '#ef4444' }}>*</span></span>}
            className="mb-3"
            style={{ fontSize: '0.9rem' }}
            {...documentsForm.register('billsVerified', { required: true })}
          />
          {documentsForm.formState.errors.billsVerified && (
            <p style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '-10px', marginBottom: '10px' }}>This field is required</p>
          )}
          
          <Form.Check
            type="checkbox"
            id="id-verify"
            label={<span>Identity proof matches policyholder database <span style={{ color: '#ef4444' }}>*</span></span>}
            style={{ fontSize: '0.9rem' }}
            {...documentsForm.register('identityVerified', { required: true })}
          />
          {documentsForm.formState.errors.identityVerified && (
            <p style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '-10px' }}>This field is required</p>
          )}
        </div>

        {/* Auditor Notes - No Validation */}
        <div className="mb-5">
          <Form.Label style={{ fontSize: '0.75rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase' }}>
            Document Audit Remarks
          </Form.Label>
          <Form.Control
            as="textarea"
            rows={3}
            {...documentsForm.register('documentsNotes')}
            placeholder="Add notes about document clarity, missing pages, or verification results..."
            style={{ fontSize: '0.9rem', borderColor: COLORS.border, padding: '12px' }}
          />
        </div>

        {/* Action Footer */}
        <div className="d-flex justify-content-between align-items-center pt-4" style={{ borderTop: `1px solid ${COLORS.border}` }}>
          <Button 
            variant="link" 
            onClick={() => onPrevious('rules')}
            style={{ color: COLORS.textMuted, textDecoration: 'none', fontWeight: '600', fontSize: '0.9rem' }}
          >
            ← Previous Stage
          </Button>
          
          <div className="d-flex gap-3">
            <Button 
              variant="link" 
              onClick={onReportFraud}
              style={{ color: COLORS.danger, textDecoration: 'none', fontWeight: '600', fontSize: '0.9rem' }}
            >
              Flag for Fraud
            </Button>
            <Button 
              type="submit" 
              style={{ 
                backgroundColor: COLORS.primary, 
                border: 'none', 
                padding: '10px 32px', 
                fontWeight: '600', 
                borderRadius: '6px' 
              }}
            >
              Continue to Final Review
            </Button>
          </div>
        </div>
      </Form>
    </div>
  );
};

export default DocumentVerificationStep;