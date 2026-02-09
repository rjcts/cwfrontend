import React, { useState } from 'react';
import { Button, Form, Row, Col, Modal, Spinner } from 'react-bootstrap';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import API_ENDPOINTS from '../../../../config/apiConfig';

const FinalReviewStep = ({ claim, policy, approvalData, reviewForm, onPrevious }) => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [showFraudModal, setShowFraudModal] = useState(false);
  const [showRejectConfirmModal, setShowRejectConfirmModal] = useState(false);
  const [fraudData, setFraudData] = useState({ riskLevel: '', fraudType: '', observations: '' });
  const [pendingRejectData, setPendingRejectData] = useState(null);
  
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

  const handleApproveOrReject = async (formData) => {
    // For rejection, show confirmation modal first
    if (formData.finalDecision === 'reject') {
      setPendingRejectData(formData);
      setShowRejectConfirmModal(true);
      return;
    }

    // For approval, proceed directly
    await processApprovalOrRejection(formData);
  };

  const processApprovalOrRejection = async (formData) => {
    setIsSubmitting(true);
    try {
      const claimId = claim.id || claim.claimId;
      
      if (!claimId) {
        toast.error('Claim ID not found');
        setIsSubmitting(false);
        return;
      }

      console.log("=== Processing Claim Decision ===");
      console.log("Claim ID:", claimId);
      console.log("Decision:", formData.finalDecision);

      let requestBody = {};
      let endpoint = '';

      if (formData.finalDecision === 'approve') {
        // Approve claim
        requestBody = {
          approvedAmount: parseFloat(formData.approvalAmount)
        };
        endpoint = API_ENDPOINTS.CLAIMS.APPROVE(claimId);
        console.log("Approving claim with amount:", requestBody.approvedAmount);
      } else if (formData.finalDecision === 'reject') {
        // Reject claim
        requestBody = {
          rejectedReason: formData.finalNotes
        };
        endpoint = API_ENDPOINTS.CLAIMS.REJECT(claimId);
        console.log("Rejecting claim with reason:", requestBody.rejectedReason);
      } else {
        toast.error('Please select a decision');
        setIsSubmitting(false);
        return;
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      });

      const result = await response.json();
      console.log("Claim decision response:", result);

      if (result.success) {
        // Show success modal
        if (formData.finalDecision === 'approve') {
          setSuccessMessage('Claim has been successfully approved and forwarded to payment processing!');
        } else {
          setSuccessMessage('Claim has been successfully rejected!');
        }
        setShowSuccessModal(true);
        toast.success(result.message || 'Decision submitted successfully');
      } else {
        toast.error(result.message || 'Failed to process claim decision');
      }
    } catch (error) {
      console.error('Error processing claim decision:', error);
      toast.error('Failed to process claim decision');
    } finally {
      setIsSubmitting(false);
      setShowRejectConfirmModal(false);
    }
  };

  const handleFlagFraud = () => {
    setShowFraudModal(true);
  };

  const handleSubmitFraud = async () => {
    if (!fraudData.riskLevel || !fraudData.fraudType || !fraudData.observations) {
      toast.error('Please fill in all fraud report fields');
      return;
    }

    setIsSubmitting(true);
    try {
      console.log("=== Flagging Claim as Fraud ===");
      
      const fraudPayload = {
        userId: claim.policyholderId,
        policyNumber: claim.policyNumber,
        claimId: claim.id || claim.claimId,
        riskLevel: fraudData.riskLevel,
        fraudType: fraudData.fraudType,
        observations: fraudData.observations
      };

      console.log("Fraud payload:", fraudPayload);

      const response = await fetch(API_ENDPOINTS.FRAUDS.CREATE(), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(fraudPayload)
      });

      const result = await response.json();
      console.log("Fraud creation response:", result);

      if (result.success) {
        toast.success('Claim flagged as fraud successfully');
        setShowFraudModal(false);
        setFraudData({ riskLevel: '', fraudType: '', observations: '' });
        setTimeout(() => {
          navigate('/admin/fraud');
        }, 1500);
      } else {
        toast.error(result.message || 'Failed to flag as fraud');
      }
    } catch (error) {
      console.error('Error flagging fraud:', error);
      toast.error('Failed to flag as fraud');
    } finally {
      setIsSubmitting(false);
    }
  };

  const onSubmit = async (formData) => {
    await handleApproveOrReject(formData);
  };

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
          {claim?.patients && claim.patients.length > 0 ? (
            <>
              <InfoRow 
                label={`Patient Name${claim.patients.length > 1 ? ' (Primary)' : ''}`}
                value={claim.patients[0]?.name || claim.patientName || 'N/A'}
              />
              {claim.patients.length > 1 && (
                <InfoRow 
                  label={`Additional Patients (${claim.patients.length - 1})`}
                  value={
                    <div>
                      {claim.patients.slice(1).map((p, i) => (
                        <div key={i} style={{ marginBottom: i < claim.patients.length - 2 ? '4px' : 0 }}>
                          {p.name || 'N/A'} ({p.relationship || 'Self'})
                        </div>
                      ))}
                    </div>
                  }
                />
              )}
            </>
          ) : (
            <InfoRow label="Patient Name" value={claim?.patientName || 'N/A'} />
          )}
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
                    min: reviewForm.watch('finalDecision') === 'approve' ? { value: 1, message: 'Amount must be greater than 0' } : false,
                    max: reviewForm.watch('finalDecision') === 'approve' ? { 
                      value: claim?.billing?.totalBillAmount || 0, 
                      message: `Amount cannot exceed total bill amount (₹${claim?.billing?.totalBillAmount || 0})` 
                    } : false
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
                The payment team will review and process the final payment.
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
                This claim will be immediately <strong>Rejected</strong> and the policyholder will be notified with the reason provided. 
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
              disabled={isSubmitting}
              style={{ color: COLORS.textMuted, textDecoration: 'none', fontWeight: '600', fontSize: '0.9rem' }}
            >
              ← Back to Documents
            </Button>
            <Button 
              variant="link" 
              onClick={handleFlagFraud}
              disabled={isSubmitting}
              style={{ color: COLORS.danger, textDecoration: 'none', fontWeight: '600', fontSize: '0.9rem' }}
            >
              🚨 Flag for Fraud
            </Button>
          </div>
          <Button 
            type="submit"
            disabled={isSubmitting}
            style={{ 
              backgroundColor: reviewForm.watch('finalDecision') === 'reject' ? COLORS.danger : COLORS.success, 
              border: 'none', 
              padding: '12px 40px', 
              fontWeight: '700', 
              borderRadius: '8px',
              fontSize: '0.95rem',
              boxShadow: reviewForm.watch('finalDecision') === 'reject' 
                ? '0 4px 6px -1px rgba(220, 38, 38, 0.2)' 
                : '0 4px 6px -1px rgba(16, 185, 129, 0.2)',
              opacity: isSubmitting ? 0.7 : 1,
              cursor: isSubmitting ? 'not-allowed' : 'pointer'
            }}
          >
            {isSubmitting ? (
              <>
                <Spinner as="span" animation="border" size="sm" className="me-2" />
                Processing...
              </>
            ) : reviewForm.watch('finalDecision') === 'approve' ? (
              '✓ Approve & Forward to Payment'
            ) : reviewForm.watch('finalDecision') === 'reject' ? (
              '✗ Reject Claim'
            ) : (
              'Submit Decision'
            )}
          </Button>
        </div>
      </Form>

      {/* Success Modal */}
      <Modal show={showSuccessModal} centered backdrop="static" keyboard={false}>
        <Modal.Body style={{ padding: '40px 30px', textAlign: 'center' }}>
          <div style={{ fontSize: '48px', marginBottom: '20px' }}>
            {successMessage.includes('approved') ? '✓' : '✗'}
          </div>
          <h5 style={{ fontWeight: '700', marginBottom: '10px', color: successMessage.includes('approved') ? COLORS.success : COLORS.danger }}>
            {successMessage.includes('approved') ? 'Claim Approved' : 'Claim Rejected'}
          </h5>
          <p style={{ color: COLORS.textMuted, marginBottom: '30px', fontSize: '0.9rem' }}>
            {successMessage}
          </p>
          <Button 
            onClick={() => {
              setShowSuccessModal(false);
              navigate('/admin/claims');
            }}
            style={{ 
              backgroundColor: COLORS.primary, 
              border: 'none', 
              padding: '10px 30px',
              fontWeight: '600',
              borderRadius: '6px'
            }}
          >
            View Claims Dashboard
          </Button>
        </Modal.Body>
      </Modal>

      {/* Rejection Confirmation Modal */}
      <Modal show={showRejectConfirmModal} centered backdrop="static" keyboard={false}>
        <Modal.Body style={{ padding: '40px 30px', textAlign: 'center' }}>
          <div style={{ fontSize: '36px', marginBottom: '20px', color: COLORS.danger }}>
            ⚠️
          </div>
          <h5 style={{ fontWeight: '700', marginBottom: '15px', color: COLORS.danger }}>
            Confirm Claim Rejection
          </h5>
          <p style={{ color: COLORS.textMuted, marginBottom: '20px', fontSize: '0.9rem' }}>
            Are you sure you want to reject this claim? This action cannot be undone and the policyholder will be notified immediately.
          </p>
          <p style={{ color: COLORS.textMain, marginBottom: '20px', fontSize: '0.85rem', fontWeight: '600' }}>
            Rejection Reason: <br />
            <span style={{ color: COLORS.textMuted, fontWeight: '400', fontSize: '0.8rem' }}>
              {pendingRejectData?.finalNotes || 'No reason provided'}
            </span>
          </p>
          <div className="d-flex gap-3 justify-content-center">
            <Button 
              onClick={() => {
                setShowRejectConfirmModal(false);
                setPendingRejectData(null);
              }}
              style={{ 
                backgroundColor: '#f3f4f6', 
                border: 'none', 
                padding: '10px 30px',
                fontWeight: '600',
                borderRadius: '6px',
                color: COLORS.textMain
              }}
            >
              Cancel
            </Button>
            <Button 
              onClick={() => {
                if (pendingRejectData) {
                  processApprovalOrRejection(pendingRejectData);
                }
              }}
              disabled={isSubmitting}
              style={{ 
                backgroundColor: COLORS.danger, 
                border: 'none', 
                padding: '10px 30px',
                fontWeight: '600',
                borderRadius: '6px',
                opacity: isSubmitting ? 0.7 : 1,
                cursor: isSubmitting ? 'not-allowed' : 'pointer'
              }}
            >
              {isSubmitting ? (
                <>
                  <Spinner as="span" animation="border" size="sm" className="me-2" />
                  Processing...
                </>
              ) : (
                'Yes, Reject Claim'
              )}
            </Button>
          </div>
        </Modal.Body>
      </Modal>

      {/* Fraud Modal */}
      <Modal show={showFraudModal} centered size="lg" backdrop="static" keyboard={false}>
        <Modal.Header style={{ backgroundColor: '#fef2f2', borderColor: '#fecaca' }}>
          <Modal.Title style={{ color: COLORS.danger, fontWeight: '700' }}>
            🚨 Flag Claim as Fraud
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ padding: '24px' }}>
          <p style={{ fontSize: '0.85rem', color: COLORS.textMuted, marginBottom: '20px' }}>
            Provide detailed information to flag this claim for fraud investigation
          </p>

          {/* Risk Level */}
          <Form.Group className="mb-4">
            <Form.Label style={{ fontSize: '0.85rem', fontWeight: '600', marginBottom: '12px' }}>
              Risk Level <span style={{ color: COLORS.danger }}>*</span>
            </Form.Label>
            <div className="d-flex gap-3">
              {['LOW', 'MEDIUM', 'HIGH'].map((level) => (
                <Form.Check
                  key={level}
                  type="radio"
                  id={`risk-${level}`}
                  label={`${level === 'LOW' ? '🟢' : level === 'MEDIUM' ? '🟡' : '🔴'} ${level}`}
                  name="riskLevel"
                  value={level}
                  checked={fraudData.riskLevel === level}
                  onChange={(e) => setFraudData({ ...fraudData, riskLevel: e.target.value })}
                  style={{ fontSize: '0.9rem' }}
                />
              ))}
            </div>
          </Form.Group>

          {/* Fraud Type */}
          <Form.Group className="mb-4">
            <Form.Label style={{ fontSize: '0.85rem', fontWeight: '600', marginBottom: '8px' }}>
              Fraud Type <span style={{ color: COLORS.danger }}>*</span>
            </Form.Label>
            <Form.Select
              value={fraudData.fraudType}
              onChange={(e) => setFraudData({ ...fraudData, fraudType: e.target.value })}
              style={{ fontSize: '0.9rem', borderColor: COLORS.border }}
            >
              <option value="">Select fraud type...</option>
              <option value="FAKE_CLAIM">Fake Claim</option>
              <option value="DOCUMENT_FORGERY">Document Forgery</option>
              <option value="FALSE_INFORMATION">False Information</option>
              <option value="DUPLICATE_CLAIM">Duplicate Claim</option>
              <option value="EXAGGERATED_AMOUNT">Exaggerated Amount</option>
              <option value="FICTITIOUS_TREATMENT">Fictitious Treatment</option>
              <option value="IDENTITY_FRAUD">Identity Fraud</option>
              <option value="PROVIDER_COLLUSION">Provider Collusion</option>
              <option value="OTHER">Other</option>
            </Form.Select>
          </Form.Group>

          {/* Observations */}
          <Form.Group className="mb-4">
            <Form.Label style={{ fontSize: '0.85rem', fontWeight: '600', marginBottom: '8px' }}>
              Detailed Observations <span style={{ color: COLORS.danger }}>*</span>
            </Form.Label>
            <Form.Control
              as="textarea"
              rows={4}
              value={fraudData.observations}
              onChange={(e) => setFraudData({ ...fraudData, observations: e.target.value })}
              placeholder="Describe specific red flags, inconsistencies, or suspicious patterns..."
              style={{ fontSize: '0.9rem', borderColor: COLORS.border }}
            />
            <small style={{ color: COLORS.textMuted, fontSize: '0.75rem' }}>
              {fraudData.observations.length} characters
            </small>
          </Form.Group>

          {/* Warning */}
          <div style={{
            backgroundColor: '#fef2f2',
            border: `1px solid #fecaca`,
            borderRadius: '6px',
            padding: '12px',
            marginBottom: '20px'
          }}>
            <p style={{ fontSize: '0.8rem', color: '#991b1b', fontWeight: '600', marginBottom: '8px' }}>
              ⚠️ Warning
            </p>
            <p style={{ fontSize: '0.75rem', color: '#7f1d1d', margin: 0 }}>
              Flagging as fraud will reject the claim and send it to the fraud investigation team. This action is permanent.
            </p>
          </div>
        </Modal.Body>
        <Modal.Footer style={{ backgroundColor: '#f9fafb', borderColor: COLORS.border }}>
          <Button
            variant="light"
            onClick={() => {
              setShowFraudModal(false);
              setFraudData({ riskLevel: '', fraudType: '', observations: '' });
            }}
            disabled={isSubmitting}
            style={{ fontSize: '0.9rem', fontWeight: '600' }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmitFraud}
            disabled={isSubmitting || !fraudData.riskLevel || !fraudData.fraudType || !fraudData.observations}
            style={{
              backgroundColor: COLORS.danger,
              border: 'none',
              fontSize: '0.9rem',
              fontWeight: '600',
              opacity: (isSubmitting || !fraudData.riskLevel || !fraudData.fraudType || !fraudData.observations) ? 0.6 : 1,
              cursor: (isSubmitting || !fraudData.riskLevel || !fraudData.fraudType || !fraudData.observations) ? 'not-allowed' : 'pointer'
            }}
          >
            {isSubmitting ? (
              <>
                <Spinner as="span" animation="border" size="sm" className="me-2" />
                Submitting...
              </>
            ) : (
              '🚨 Submit Fraud Report'
            )}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default FinalReviewStep; 