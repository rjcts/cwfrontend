import React from 'react';
import { Button, Form, Row, Col } from 'react-bootstrap';

const FinalReviewStep = ({ claim, policy, approvalData, reviewForm, onSubmit, onPrevious }) => {
  const COLORS = {
    border: '#e5e7eb',
    textMain: '#111827',
    textMuted: '#6b7280',
    primary: '#4f46e5',
    success: '#10b981',
    bgLight: '#f9fafb'
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const InfoRow = ({ label, value, isSuccess = false }) => (
    <div style={{ 
      display: 'flex', 
      padding: '10px 0', 
      borderBottom: `1px solid ${COLORS.border}`,
      fontSize: '0.9rem'
    }}>
      <div style={{ width: '220px', color: COLORS.textMuted, fontWeight: '500' }}>
        {label}
      </div>
      <div style={{ 
        color: isSuccess ? COLORS.success : COLORS.textMain, 
        fontWeight: '600', 
        flex: 1 
      }}>
        {isSuccess && <span style={{ marginRight: '8px' }}>✓</span>}
        {value || '—'}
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
      marginTop: '2rem',
      marginBottom: '0.5rem'
    }}>
      {title}
    </div>
  );

  return (
    <div>
      <Form onSubmit={reviewForm.handleSubmit(onSubmit)}>
        
        {/* Verification Summary */}
        <SmallHeading title="Process Completion Summary" />
        <div className="mb-4">
          <InfoRow label="Patient & Policy Info" value={approvalData.basic ? "Verified" : "Pending"} isSuccess={!!approvalData.basic} />
          <InfoRow label="Coverage & Rules" value={approvalData.rules ? "Validated" : "Pending"} isSuccess={!!approvalData.rules} />
          <InfoRow label="Supporting Documents" value={approvalData.documents ? "Authenticated" : "Pending"} isSuccess={!!approvalData.documents} />
        </div>

        {/* Claim Recap */}
        <SmallHeading title="Final Claim Recap" />
        <div className="mb-5">
          <InfoRow label="Claim Reference" value={claim?.claimId || 'N/A'} />
          <InfoRow label="Total Billed Amount" value={claim ? formatCurrency(claim.billing?.totalBillAmount) : 'N/A'} />
          <InfoRow label="Claimed Amount" value={claim ? formatCurrency(claim.billing?.claimedAmount) : 'N/A'} />
          <InfoRow label="Hospital" value={claim?.hospitalDetails?.name || 'N/A'} />
          <InfoRow label="Diagnosis" value={claim?.treatmentDetails?.diagnosis || 'N/A'} />
          <InfoRow label="Patient Name" value={claim?.patientName || 'N/A'} />
        </div>

        {/* Decision Section */}
        <div style={{ 
          backgroundColor: COLORS.bgLight, 
          padding: '24px', 
          borderRadius: '12px', 
          border: `1px solid ${COLORS.border}` 
        }}>
          <p style={{ fontSize: '0.75rem', fontWeight: '700', color: COLORS.textMuted, marginBottom: '20px', textTransform: 'uppercase' }}>
            Final Adjudication
          </p>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-4">
                <Form.Label style={{ fontSize: '0.85rem', fontWeight: '600' }}>Decision</Form.Label>
                <Form.Select 
                  style={{ fontSize: '0.9rem', borderColor: COLORS.border }}
                  {...reviewForm.register('finalDecision', { required: 'Please select a decision' })}
                >
                  <option value="">Select Action...</option>
                  <option value="approve">Approve Claim</option>
                  <option value="reject">Reject Claim</option>
                  <option value="pending">Hold for Information</option>
                </Form.Select>
                {reviewForm.formState.errors.finalDecision && (
                  <span style={{ fontSize: '0.75rem', color: 'red' }}>{reviewForm.formState.errors.finalDecision.message}</span>
                )}
              </Form.Group>
            </Col>
            
            <Col md={6}>
              <Form.Group className="mb-4">
                <Form.Label style={{ fontSize: '0.85rem', fontWeight: '600' }}>Approved Amount (₹)</Form.Label>
                <Form.Control
                  type="number"
                  placeholder="0.00"
                  defaultValue={claim?.billing?.claimedAmount || 0}
                  style={{ fontSize: '0.9rem', borderColor: COLORS.border }}
                  {...reviewForm.register('approvalAmount', {
                    required: 'Amount is required',
                    min: { value: 0, message: 'Must be positive' }
                  })}
                />
              </Form.Group>
            </Col>
          </Row>

          <Form.Group>
            <Form.Label style={{ fontSize: '0.85rem', fontWeight: '600' }}>Final Remarks to Claimant</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              style={{ fontSize: '0.9rem', borderColor: COLORS.border }}
              {...reviewForm.register('finalNotes')}
              placeholder="Provide a detailed reason for the decision..."
            />
          </Form.Group>
        </div>

        {/* Action Footer */}
        <div className="d-flex justify-content-between align-items-center mt-5 pt-4" style={{ borderTop: `1px solid ${COLORS.border}` }}>
          <Button 
            variant="link" 
            onClick={onPrevious}
            style={{ color: COLORS.textMuted, textDecoration: 'none', fontWeight: '600', fontSize: '0.9rem' }}
          >
            ← Back to Documents
          </Button>
          <Button 
            type="submit" 
            style={{ 
              backgroundColor: COLORS.success, 
              border: 'none', 
              padding: '12px 40px', 
              fontWeight: '700', 
              borderRadius: '8px',
              fontSize: '0.95rem',
              boxShadow: '0 4px 6px -1px rgba(16, 185, 129, 0.2)'
            }}
          >
            Submit Final Decision
          </Button>
        </div>
      </Form>
    </div>
  );
};

export default FinalReviewStep; 