import React from 'react';
import { Button, Form } from 'react-bootstrap';

const DocumentVerificationStep = ({ documentsForm, onNext, onPrevious, onReportFraud }) => {
  const COLORS = {
    border: '#e5e7eb',
    textMain: '#111827',
    textMuted: '#6b7280',
    primary: '#4f46e5',
    danger: '#dc2626',
  };

  // Static documents for the "Complete" look
  const staticDocs = [
    { name: "Discharge_Summary.pdf", type: "Medical Report", size: "1.2 MB", date: "15 May 2024" },
    { name: "Hospital_Final_Bill.pdf", type: "Invoice", size: "2.4 MB", date: "15 May 2024" },
    { name: "Diagnostic_Lab_Reports.pdf", type: "Medical Report", size: "4.1 MB", date: "14 May 2024" },
    { name: "Pharmacy_Receipts.zip", type: "Bills", size: "850 KB", date: "16 May 2024" },
    { name: "Government_ID_Proof.jpg", type: "KYC", size: "500 KB", date: "10 May 2024" }
  ];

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
      <Form onSubmit={documentsForm.handleSubmit((data) => onNext('documents', 'review', data))}>
        
        {/* Document List */}
        <SmallHeading title="Submitted Documents" />
        <div className="mb-4">
          {staticDocs.map((doc, index) => (
            <DocumentRow key={index} doc={doc} />
          ))}
        </div>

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