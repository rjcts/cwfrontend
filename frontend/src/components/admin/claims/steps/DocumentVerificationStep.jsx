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
      <Form onSubmit={documentsForm.handleSubmit(onNext)}>
        
        {/* Document List */}
        <SmallHeading title="Submitted Documents" />
        {documents.length > 0 ? (
          <div className="mb-4">
            {documents.map((doc, index) => (
              <DocumentRow key={index} doc={{
                name: doc.name,
                type: doc.type,
                size: formatFileSize(doc.size),
                date: formatDate(doc.uploadedDate)
              }} />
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
            Document Authenticity Check
          </p>
          
          <Form.Check
            type="checkbox"
            id="med-verify"
            label="All medical reports are signed and stamped by the hospital"
            className="mb-3"
            style={{ fontSize: '0.9rem' }}
            {...documentsForm.register('medicalReportVerified')}
          />
          <Form.Check
            type="checkbox"
            id="bill-verify"
            label="Original bills and tax invoices match requested amount"
            className="mb-3"
            style={{ fontSize: '0.9rem' }}
            {...documentsForm.register('billsVerified')}
          />
          <Form.Check
            type="checkbox"
            id="id-verify"
            label="Identity proof matches policyholder database"
            style={{ fontSize: '0.9rem' }}
            {...documentsForm.register('idVerified')}
          />
        </div>

        {/* Auditor Notes */}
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