import React from 'react';
import { Button, Form, Row, Col } from 'react-bootstrap';

const FinalReviewStep = ({ claim, policy, approvalData, reviewForm, onSubmit, onPrevious, onReportFraud }) => {
  const COLORS = {
    border: '#e5e7eb',
    textMain: '#111827',
    textMuted: '#6b7280',
    primary: '#4f46e5',
    success: '#10b981',
    bgLight: '#f9fafb',
    danger: '#dc2626'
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
            Final Adjudication - Choose Action
          </p>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-4">
                <Form.Label style={{ fontSize: '0.85rem', fontWeight: '600' }}>Action *</Form.Label>
                <Form.Select 
                  style={{ fontSize: '0.9rem', borderColor: COLORS.border }}
                  {...reviewForm.register('finalDecision', { required: 'Please select an action' })}
                >
                  <option value="">-- Select Action --</option>
                  <option value="approve">Approve & Forward to Payment</option>
                  <option value="reject">Reject Claim</option>
                </Form.Select>
                {reviewForm.formState.errors.finalDecision && (
                  <span style={{ fontSize: '0.75rem', color: 'red' }}>{reviewForm.formState.errors.finalDecision.message}</span>
                )}
              </Form.Group>
            </Col>
            
            <Col md={6}>
              <Form.Group className="mb-4">
                <Form.Label style={{ fontSize: '0.85rem', fontWeight: '600' }}>
                  {reviewForm.watch('finalDecision') === 'approve' ? 'Approved Amount (₹) *' : 'Approved Amount (₹)'}
                </Form.Label>
                <Form.Control
                  type="number"
                  placeholder="Enter amount"
                  defaultValue={claim?.billing?.claimedAmount || 0}
                  style={{ fontSize: '0.9rem', borderColor: COLORS.border }}
                  disabled={reviewForm.watch('finalDecision') !== 'approve'}
                  {...reviewForm.register('approvalAmount', {
                    required: reviewForm.watch('finalDecision') === 'approve' ? 'Amount is required for approval' : false,
                    min: { value: 1, message: 'Amount must be greater than 0' }
                  })}
                />
                {reviewForm.formState.errors.approvalAmount && (
                  <span style={{ fontSize: '0.75rem', color: 'red' }}>{reviewForm.formState.errors.approvalAmount.message}</span>
                )}
              </Form.Group>
            </Col>
          </Row>

          <Form.Group>
            <Form.Label style={{ fontSize: '0.85rem', fontWeight: '600' }}>
              {reviewForm.watch('finalDecision') === 'reject' ? 'Rejection Reason *' : 'Remarks / Notes'}
            </Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              style={{ fontSize: '0.9rem', borderColor: COLORS.border }}
              {...reviewForm.register('finalNotes', {
                required: reviewForm.watch('finalDecision') === 'reject' ? 'Rejection reason is required' : false
              })}
              placeholder={
                reviewForm.watch('finalDecision') === 'reject' 
                  ? "Provide a detailed reason for rejection..." 
                  : "Provide any additional notes or remarks..."
              }
            />
            {reviewForm.formState.errors.finalNotes && (
              <span style={{ fontSize: '0.75rem', color: 'red' }}>{reviewForm.formState.errors.finalNotes.message}</span>
            )}
          </Form.Group>

          {reviewForm.watch('finalDecision') === 'approve' && (
            <div style={{ 
              marginTop: '20px', 
              padding: '16px', 
              backgroundColor: '#eff6ff', 
              borderLeft: `4px solid ${COLORS.primary}`, 
              borderRadius: '6px' 
            }}>
              <p style={{ fontSize: '0.85rem', fontWeight: '600', color: COLORS.primary, marginBottom: '8px' }}>
                ℹ️ Approval Workflow
              </p>
              <p style={{ fontSize: '0.8rem', color: COLORS.textMuted, margin: 0 }}>
                After approval, this claim will be set to <strong>Transaction Pending</strong> status and forwarded to the Payout Dashboard. 
                The payment team will review and process the final payment. The claim status will change to <strong>Success</strong> only after payment is completed.
              </p>
            </div>
          )}

          {reviewForm.watch('finalDecision') === 'reject' && (
            <div style={{ 
              marginTop: '20px', 
              padding: '16px', 
              backgroundColor: '#fef2f2', 
              borderLeft: `4px solid ${COLORS.danger}`, 
              borderRadius: '6px' 
            }}>
              <p style={{ fontSize: '0.85rem', fontWeight: '600', color: COLORS.danger, marginBottom: '8px' }}>
                ⚠️ Rejection Notice
              </p>
              <p style={{ fontSize: '0.8rem', color: COLORS.textMuted, margin: 0 }}>
                This claim will be immediately <strong>Rejected</strong> and the policyholder will be notified with the reason provided above. 
                This action cannot be undone without creating a new claim.
              </p>
            </div>
          )}
        </div>

        {/* Action Footer */}
        <div className="d-flex justify-content-between align-items-center mt-5 pt-4" style={{ borderTop: `1px solid ${COLORS.border}` }}>
          <div className="d-flex gap-3 align-items-center">
            <Button 
              variant="link" 
              onClick={onPrevious}
              style={{ color: COLORS.textMuted, textDecoration: 'none', fontWeight: '600', fontSize: '0.9rem' }}
            >
              ← Back to Documents
            </Button>
            {onReportFraud && (
              <Button 
                variant="link" 
                onClick={onReportFraud}
                style={{ color: COLORS.danger, textDecoration: 'none', fontWeight: '600', fontSize: '0.9rem' }}
              >
                🚨 Flag for Fraud
              </Button>
            )}
          </div>
          <Button 
            type="submit" 
            style={{ 
              backgroundColor: reviewForm.watch('finalDecision') === 'reject' ? COLORS.danger : COLORS.success, 
              border: 'none', 
              padding: '12px 40px', 
              fontWeight: '700', 
              borderRadius: '8px',
              fontSize: '0.95rem',
              boxShadow: reviewForm.watch('finalDecision') === 'reject' 
                ? '0 4px 6px -1px rgba(220, 38, 38, 0.2)' 
                : '0 4px 6px -1px rgba(16, 185, 129, 0.2)'
            }}
          >
            {reviewForm.watch('finalDecision') === 'approve' && '✓ Approve & Forward to Payment'}
            {reviewForm.watch('finalDecision') === 'reject' && '✗ Reject Claim'}
            {!reviewForm.watch('finalDecision') && 'Submit Decision'}
          </Button>
        </div>
      </Form>
    </div>
  );
};

export default FinalReviewStep; 