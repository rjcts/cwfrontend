import React from 'react';
import { Button, Form } from 'react-bootstrap';

const BasicDetailsStep = ({ basicForm, onNext, onBack }) => {
  const COLORS = {
    border: '#e5e7eb',
    textMain: '#111827',
    textMuted: '#6b7280',
    primary: '#4f46e5',
  };

  // Reusable component for clean, linear data rows
  const InfoRow = ({ label, value }) => (
    <div style={{ 
      display: 'flex', 
      padding: '10px 0', 
      borderBottom: `1px solid ${COLORS.border}`,
      fontSize: '0.9rem'
    }}>
      <div style={{ width: '220px', color: COLORS.textMuted, fontWeight: '500' }}>
        {label}
      </div>
      <div style={{ color: COLORS.textMain, fontWeight: '500', flex: 1 }}>
        {value || '—'}
      </div>
    </div>
  );

  // Small heading component
  const SmallHeading = ({ title }) => (
    <div style={{ 
      fontSize: '0.75rem', 
      fontWeight: '700', 
      color: COLORS.primary, 
      textTransform: 'uppercase', 
      letterSpacing: '0.05em',
      marginTop: '2rem',
      marginBottom: '0.5rem'
    }}>
      {title}
    </div>
  );

  return (
    <div>
      <Form onSubmit={basicForm.handleSubmit((data) => onNext('basic', 'rules', data))}>
        
        {/* Policy Details */}
        <SmallHeading title="Policy Details" />
        <div className="mb-4">
          <InfoRow label="Policy Number" value="POL-7722-X9" />
          <InfoRow label="Policy Type" value="Comprehensive Health - Family Floater" />
          <InfoRow label="Sum Insured" value="₹10,00,000" />
        </div>

        {/* Policyholder Details */}
        <SmallHeading title="Policyholder Details" />
        <div className="mb-4">
          <InfoRow label="Full Name" value="John Alexander Doe" />
          <InfoRow label="Age / Gender" value="42 / Male" />
          <InfoRow label="Contact Number" value="+91 98765 43210" />
          <InfoRow label="Residential Address" value="123, Park Avenue, Sector 15, Gurgaon, HR 122001" />
        </div>

        {/* Hospital Details */}
        <SmallHeading title="Hospital Details" />
        <div className="mb-4">
          <InfoRow label="Hospital Name" value="City Life Superspeciality Hospital" />
          <InfoRow label="Hospital ID" value="HOSP-IND-902" />
          <InfoRow label="Attending Doctor" value="Dr. Sarah D'Souza" />
        </div>

        {/* Treatment Details */}
        <SmallHeading title="Treatment Details" />
        <div className="mb-4">
          <InfoRow label="Diagnosis" value="Acute Myocardial Infarction" />
          <InfoRow label="Treatment" value="Emergency Angioplasty and Stenting" />
          <InfoRow label="Admission Date" value="10 May 2024" />
          <InfoRow label="Discharge Date" value="14 May 2024" />
          <InfoRow label="Requested Amount" value="₹2,45,000" />
        </div>

        {/* Verification Checklist Section */}
        <div className="mt-5 mb-5" style={{ backgroundColor: '#f9fafb', padding: '24px', borderRadius: '8px', border: `1px solid ${COLORS.border}` }}>
          <p style={{ fontSize: '0.75rem', fontWeight: '700', color: COLORS.textMuted, marginBottom: '16px', textTransform: 'uppercase' }}>
            Verification Checklist
          </p>
          <Form.Check
            type="checkbox"
            id="v1"
            label="Policyholder identity and enrollment status verified"
            className="mb-3"
            style={{ fontSize: '0.9rem' }}
            {...basicForm.register('policyholderVerified')}
          />
          <Form.Check
            type="checkbox"
            id="v2"
            label="Claim amount matches the hospital bill summary"
            className="mb-3"
            style={{ fontSize: '0.9rem' }}
            {...basicForm.register('amountVerified')}
          />
          <Form.Check
            type="checkbox"
            id="v3"
            label="Incident date falls within the policy coverage period"
            style={{ fontSize: '0.9rem' }}
            {...basicForm.register('dateVerified')}
          />
        </div>

        {/* Auditor Notes */}
        <div className="mb-5">
          <Form.Label style={{ fontSize: '0.75rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase' }}>
            Notes / Observations
          </Form.Label>
          <Form.Control
            as="textarea"
            rows={3}
            {...basicForm.register('basicNotes')}
            placeholder="Enter any discrepancies or remarks here..."
            style={{ fontSize: '0.9rem', borderColor: COLORS.border }}
          />
        </div>

        {/* Action Buttons */}
        <div className="d-flex justify-content-between align-items-center pt-4" style={{ borderTop: `1px solid ${COLORS.border}` }}>
          <Button 
            variant="link" 
            onClick={onBack}
            style={{ color: COLORS.textMuted, textDecoration: 'none', fontWeight: '600', fontSize: '0.9rem' }}
          >
            ← Cancel Review
          </Button>
          <Button 
            type="submit" 
            style={{ backgroundColor: COLORS.primary, border: 'none', padding: '10px 32px', fontWeight: '600', borderRadius: '6px' }}
          >
            Save & Continue
          </Button>
        </div>
      </Form>
    </div>
  );
};

export default BasicDetailsStep;