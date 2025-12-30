import React from 'react';
import { Button, Form } from 'react-bootstrap';

const RuleCheckingStep = ({ rulesForm, onNext, onPrevious }) => {
  const COLORS = {
    border: '#e5e7eb',
    textMain: '#111827',
    textMuted: '#6b7280',
    primary: '#4f46e5',
    success: '#10b981',
    warning: '#f59e0b'
  };

  // Reusable component for rule result rows
  const RuleRow = ({ label, status, detail }) => (
    <div style={{ 
      display: 'flex', 
      padding: '14px 0', 
      borderBottom: `1px solid ${COLORS.border}`,
      fontSize: '0.9rem',
      alignItems: 'center'
    }}>
      <div style={{ width: '220px', color: COLORS.textMuted, fontWeight: '500' }}>
        {label}
      </div>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '12px' }}>
        <span style={{ 
          fontSize: '0.7rem', 
          fontWeight: '700', 
          padding: '2px 8px', 
          borderRadius: '4px',
          backgroundColor: status === 'Passed' ? '#ecfdf5' : '#fffbeb',
          color: status === 'Passed' ? COLORS.success : COLORS.warning,
          textTransform: 'uppercase'
        }}>
          {status}
        </span>
        <span style={{ color: COLORS.textMain, fontSize: '0.85rem' }}>{detail}</span>
      </div>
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
      <Form onSubmit={rulesForm.handleSubmit((data) => onNext('rules', 'documents', data))}>
        
        {/* Automated System Checks */}
        <SmallHeading title="System Validation Results" />
        <div className="mb-4">
          <RuleRow 
            label="Policy Status" 
            status="Passed" 
            detail="Active (Premium paid up to 2025)" 
          />
          <RuleRow 
            label="Coverage Period" 
            status="Passed" 
            detail="Incident date within active window" 
          />
          <RuleRow 
            label="Waiting Period" 
            status="Passed" 
            detail="Requirement met (30 days completed)" 
          />
          <RuleRow 
            label="Duplicate Check" 
            status="Passed" 
            detail="No matching Claim IDs found" 
          />
          <RuleRow 
            label="Sum Insured Balance" 
            status="Passed" 
            detail="Available: ₹7,55,000" 
          />
        </div>

        {/* Auditor Verification Section */}
        <div className="mt-5 mb-5" style={{ 
          backgroundColor: '#f9fafb', 
          padding: '24px', 
          borderRadius: '8px', 
          border: `1px solid ${COLORS.border}` 
        }}>
          <p style={{ 
            fontSize: '0.75rem', 
            fontWeight: '700', 
            color: COLORS.textMuted, 
            marginBottom: '16px', 
            textTransform: 'uppercase' 
          }}>
            Manual Rule Confirmation
          </p>
          
          <Form.Check
            type="checkbox"
            id="eligibility"
            label="Confirm policyholder meets all specific rider eligibility"
            className="mb-3"
            style={{ fontSize: '0.9rem' }}
            {...rulesForm.register('eligibilityCheck')}
          />
          <Form.Check
            type="checkbox"
            id="exclusion"
            label="I have verified this claim does not fall under policy exclusions"
            className="mb-3"
            style={{ fontSize: '0.9rem' }}
            {...rulesForm.register('coverageCheck')}
          />
          <Form.Check
            type="checkbox"
            id="duplicates"
            label="Confirm no related claims for same incident exist"
            style={{ fontSize: '0.9rem' }}
            {...rulesForm.register('duplicateCheck')}
          />
        </div>

        {/* Validation Notes */}
        <div className="mb-5">
          <Form.Label style={{ fontSize: '0.75rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase' }}>
            Validation Remarks
          </Form.Label>
          <Form.Control
            as="textarea"
            rows={3}
            {...rulesForm.register('rulesNotes')}
            placeholder="Add specific comments regarding any flags or rule overrides..."
            style={{ fontSize: '0.9rem', borderColor: COLORS.border, padding: '12px' }}
          />
        </div>

        {/* Action Footer */}
        <div className="d-flex justify-content-between align-items-center pt-4" style={{ borderTop: `1px solid ${COLORS.border}` }}>
          <Button 
            variant="link" 
            onClick={() => onPrevious('basic')}
            style={{ color: COLORS.textMuted, textDecoration: 'none', fontWeight: '600', fontSize: '0.9rem' }}
          >
            ← Previous Stage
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
            Continue to Documents
          </Button>
        </div>
      </Form>
    </div>
  );
};

export default RuleCheckingStep;