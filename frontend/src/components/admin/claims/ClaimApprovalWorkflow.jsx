import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Button, Form, Modal } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import BasicDetailsStep from './steps/BasicDetailsStep';
import RuleCheckingStep from './steps/RuleCheckingStep';
import DocumentVerificationStep from './steps/DocumentVerificationStep';
import FinalReviewStep from './steps/FinalReviewStep';

const ClaimApprovalWorkflow = () => {
  const { claimId } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('basic');
  const [showFraudModal, setShowFraudModal] = useState(false);
  const [approvalData, setApprovalData] = useState({});
  const [claimData, setClaimData] = useState(null);
  const [policyholderData, setPolicyholderData] = useState(null);
  const [policyData, setPolicyData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [eligibilityResults, setEligibilityResults] = useState(null);

  const COLORS = {
    bg: '#f9fafb',
    border: '#e5e7eb',
    textMain: '#111827',
    textMuted: '#6b7280',
    primary: '#4f46e5',
    success: '#10b981',
  };

  useEffect(() => {
    const fetchClaimData = async () => {
      setLoading(true);
      setError(null);
      
      try {
        // Fetch claim
        const claimResponse = await fetch(`http://localhost:5000/allClaims?claimId=${claimId}`);
        const claimDataResult = await claimResponse.json();
        
        if (!claimDataResult || claimDataResult.length === 0) {
          setError('Claim not found');
          setLoading(false);
          return;
        }
        
        const claim = claimDataResult[0];
        setClaimData(claim);
        
        // Fetch policyholder
        const userResponse = await fetch(`http://localhost:5000/users?id=${claim.policyholderId}`);
        const userData = await userResponse.json();
        if (userData && userData.length > 0) {
          setPolicyholderData(userData[0]);
        }
        
        // Fetch policy
        const policyResponse = await fetch(`http://localhost:5000/allPolicies?policyNumber=${claim.policyNumber}`);
        const policyDataResult = await policyResponse.json();
        if (policyDataResult && policyDataResult.length > 0) {
          setPolicyData(policyDataResult[0]);
        }
        
        setLoading(false);
      } catch (error) {
        console.error('Error fetching claim data:', error);
        setError('Failed to load claim data');
        setLoading(false);
      }
    };

    if (claimId) {
      fetchClaimData();
    }
  }, [claimId]);

  const steps = [
    { key: 'basic', label: 'Patient Info' },
    { key: 'rules', label: 'Coverage' },
    { key: 'documents', label: 'Documents' },
    { key: 'review', label: 'Approval' }
  ];

  const basicForm = useForm({ defaultValues: { policyholderVerified: false, amountVerified: false, dateVerified: false, basicNotes: '' } });
  const rulesForm = useForm({ defaultValues: { eligibilityCheck: false, coverageCheck: false, waitingPeriodCheck: false, rulesNotes: '' } });
  const documentsForm = useForm({ defaultValues: { medicalReportVerified: false, billsVerified: false, documentsNotes: '' } });
  const fraudForm = useForm({ defaultValues: { riskLevel: '', observations: '', fraudType: '' } });
  const reviewForm = useForm({ 
    defaultValues: { 
      finalDecision: '', 
      finalNotes: '', 
      approvalAmount: claimData?.billing?.claimedAmount || 0
    } 
  });

  const onStepSubmit = (stepKey, nextStepKey, data) => {
    setApprovalData(prev => ({ ...prev, [stepKey]: data }));
    window.scrollTo(0,0);
    setActiveTab(nextStepKey);
  };

  const handleFraudSubmit = async (data) => {
    try {
      // Create simplified fraud object
      const fraudRecord = {
        fraudId: `FRD-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`,
        claimId: claimData.claimId,
        policyholderId: claimData.policyholderId,
        policyholderName: policyholderData?.personal?.name 
          ? `${policyholderData.personal.name.firstName} ${policyholderData.personal.name.lastName}`
          : 'Unknown',
        policyNumber: claimData.policyNumber,
        fraudInfo: {
          riskLevel: data.riskLevel,
          fraudType: data.fraudType,
          observations: data.observations
        },
        status: 'Under Investigation',
        investigationStatus: 'Pending',
        createdAt: new Date().toISOString(),
        lastUpdated: new Date().toISOString()
      };

      // Add fraud record to allFrauds
      await fetch('http://localhost:5000/allFrauds', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fraudRecord)
      });

      // Update claim status to Rejected - Update the 'status' field, not 'claimStatus'
      const updatedClaim = {
        ...claimData,
        status: 'Rejected',  // Update status field
        rejectionReason: `Flagged as fraud (${data.riskLevel} risk): ${data.observations}`,
        rejectedAt: new Date().toISOString(),
        rejectedBy: 'admin',
        fraudFlag: {
          isFraud: true,
          riskLevel: data.riskLevel,
          fraudType: data.fraudType,
          flaggedAt: new Date().toISOString()
        }
      };

      await fetch(`http://localhost:5000/allClaims/${claimData.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedClaim)
      });

      toast.success('Claim flagged as fraud and rejected successfully');
      setShowFraudModal(false);
      
      // Navigate back to claims dashboard after a short delay
      setTimeout(() => {
        navigate('/admin/claims');
      }, 1500);

    } catch (error) {
      console.error('Error flagging fraud:', error);
      toast.error('Failed to flag fraud. Please try again.');
    }
  };

  const handleFinalSubmit = async (data) => {
    const finalPayload = { ...approvalData, finalReview: data };
    console.log("Submitting Workflow:", finalPayload);
    
    try {
      // Update claim status in database
      const claimResponse = await fetch(`http://localhost:5000/allClaims?claimId=${claimId}`);
      const claims = await claimResponse.json();
      
      if (claims && claims.length > 0) {
        const claim = claims[0];
        
        if (data.finalDecision === 'approve') {
          // For approval: Set status to "Transaction Pending"
          const updatedClaim = {
            ...claim,
            status: 'Transaction Pending',
            billing: {
              ...claim.billing,
              approvedAmount: parseInt(data.approvalAmount)
            },
            approvalDetails: {
              approvedBy: 'Admin',
              approvedAt: new Date().toISOString(),
              notes: data.finalNotes || ''
            }
          };
          
          await fetch(`http://localhost:5000/allClaims/${claim.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedClaim)
          });

          // Create transaction entry for payout processing
          const transactionId = `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
          const newTransaction = {
            transactionId: transactionId,
            claimId: claim.claimId,
            policyId: claim.policyNumber,
            policyholderId: claim.policyholderId,
            amount: parseInt(data.approvalAmount),
            type: 'claim_settlement',
            status: 'pending',
            paymentDetails: {
              method: 'Bank Transfer',
              bankName: policyholderData?.payoutDetails?.bankName || 'N/A',
              accountNumber: policyholderData?.payoutDetails?.accountNumber || 'N/A',
              ifscCode: policyholderData?.payoutDetails?.ifscCode || 'N/A',
              upiId: policyholderData?.payoutDetails?.upiId || 'N/A',
              processedDate: null,
              utrNumber: null
            },
            createdAt: new Date().toISOString()
          };

          await fetch('http://localhost:5000/allTransactions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newTransaction)
          });

          // Update claim with transaction ID
          await fetch(`http://localhost:5000/allClaims/${claim.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              ...updatedClaim,
              billing: {
                ...updatedClaim.billing,
                transactionId: transactionId
              }
            })
          });

        } else {
          // For rejection: Set status to "Rejected"
          const updatedClaim = {
            ...claim,
            status: 'Rejected',
            billing: {
              ...claim.billing,
              approvedAmount: 0
            },
            approvalDetails: {
              approvedBy: 'Admin',
              approvedAt: new Date().toISOString(),
              notes: data.finalNotes || '',
              rejectionReason: data.finalNotes || 'Claim rejected by admin'
            }
          };
          
          await fetch(`http://localhost:5000/allClaims/${claim.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedClaim)
          });
        }
      }
      
      if (data.finalDecision === 'approve') {
        toast.success('✓ Claim approved and forwarded to Payment Dashboard! Status: Transaction Pending');
      } else {
        toast.error('✗ Claim has been rejected. Policyholder will be notified.');
      }
      navigate('/admin/claims');
    } catch (error) {
      console.error('Error updating claim:', error);
      toast.error('Failed to update claim');
    }
  };

  if (loading) {
    return (
      <div style={{ backgroundColor: COLORS.bg, minHeight: '100vh', padding: '3rem 1rem' }}>
        <Container style={{ maxWidth: '900px' }}>
          <div className="text-center p-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3" style={{ color: COLORS.textMuted }}>Loading claim details...</p>
          </div>
        </Container>
      </div>
    );
  }

  if (error || !claimData) {
    return (
      <div style={{ backgroundColor: COLORS.bg, minHeight: '100vh', padding: '3rem 1rem' }}>
        <Container style={{ maxWidth: '900px' }}>
          <div className="text-center p-5">
            <i className="bi bi-exclamation-triangle-fill text-warning" style={{ fontSize: '3rem' }}></i>
            <h3 className="mt-3" style={{ color: COLORS.textMain }}>{error || 'Claim Not Found'}</h3>
            <Button onClick={() => navigate('/admin/claims')} className="mt-3">
              Back to Claims
            </Button>
          </div>
        </Container>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: COLORS.bg, minHeight: '100vh', padding: '3rem 1rem' }}>
      <Container style={{ maxWidth: '900px' }}>
        
        {/* UPDATED HEADER SECTION */}
        <div style={{ position: 'relative', marginBottom: '3rem' }}>
          {/* Back Button on Left */}
          <div style={{ position: 'absolute', left: 0, top: '50%', transform: 'translateY(-50%)' }}>
            <Button 
              variant="link" 
              className="p-0 text-decoration-none" 
              onClick={() => navigate(-1)} 
              style={{ color: COLORS.textMuted, fontSize: '0.85rem', fontWeight: '500' }}
            >
              ← Back to Claim
            </Button>
          </div>

          {/* Title Centered in Middle */}
          <div className="text-center">
            <h2 style={{ fontSize: '1.3rem', fontWeight: '700', color: COLORS.textMain, margin: 0 }}>
              Approval Workflow: {claimData.claimId}
            </h2>
          </div>

        </div>

        {/* Stepper logic */}
        <div className="d-flex justify-content-between align-items-center mb-5 px-md-5">
          {steps.map((step, index) => {
            const stepKeys = steps.map(s => s.key);
            const isActive = activeTab === step.key;
            const isCompleted = stepKeys.indexOf(activeTab) > index;

            return (
              <React.Fragment key={step.key}>
                <div className="d-flex flex-column align-items-center" style={{ position: 'relative', zIndex: 1 }}>
                  <div style={{
                    width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: '700',
                    backgroundColor: isCompleted ? COLORS.success : (isActive ? COLORS.primary : '#fff'),
                    color: (isActive || isCompleted) ? '#fff' : COLORS.textMuted,
                    border: (isActive || isCompleted) ? 'none' : `2px solid ${COLORS.border}`,
                  }}>{isCompleted ? '✓' : index + 1}</div>
                  <span style={{ fontSize: '0.7rem', fontWeight: '700', marginTop: '8px', color: isActive ? COLORS.primary : COLORS.textMuted, textTransform: 'uppercase' }}>{step.label}</span>
                </div>
                {index < steps.length - 1 && (
                  <div style={{ flex: 1, height: '2px', backgroundColor: isCompleted ? COLORS.success : COLORS.border, margin: '0 10px', marginTop: '-20px' }} />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Content Area */}
        <div style={{ backgroundColor: '#fff', borderRadius: '12px', border: `1px solid ${COLORS.border}`, padding: '2.5rem' }}>
          {activeTab === 'basic' && (
            <BasicDetailsStep 
              claim={claimData}
              policyholder={policyholderData}
              policy={policyData}
              basicForm={basicForm} 
              onNext={(data) => onStepSubmit('basic', 'rules', data) } 
            />
          )}
          
          {activeTab === 'rules' && (
            <RuleCheckingStep 
              claim={claimData}
              policy={policyData}
              policyholder={policyholderData}
              eligibilityResults={eligibilityResults}
              setEligibilityResults={setEligibilityResults}
              rulesForm={rulesForm} 
              onNext={(data) => onStepSubmit('rules', 'documents', data)} 
              onPrevious={() => setActiveTab('basic')} 
            />
          )}

          {activeTab === 'documents' && (
            <DocumentVerificationStep 
              claim={claimData} 
              documentsForm={documentsForm} 
              onNext={(data) => onStepSubmit('documents', 'review', data)} 
              onPrevious={() => setActiveTab('rules')} 
              onReportFraud={() => setShowFraudModal(true)} 
            />
          )}

          {activeTab === 'review' && (
            <FinalReviewStep 
              claim={claimData}
              policy={policyData}
              approvalData={approvalData}
              reviewForm={reviewForm} 
              onSubmit={handleFinalSubmit} 
              onPrevious={() => setActiveTab('documents')}
              onReportFraud={() => setShowFraudModal(true)}
            />
          )}
        </div>
      </Container>

      {/* Fraud Modal */}
      <Modal show={showFraudModal} onHide={() => setShowFraudModal(false)} centered size="lg">
        <Modal.Body className="p-4">
          <div style={{ marginBottom: '1.5rem' }}>
            <h5 style={{ fontWeight: '700', color: '#dc3545', marginBottom: '0.5rem' }}>
              🚨 Flag Potential Fraud
            </h5>
            <p style={{ fontSize: '0.85rem', color: COLORS.textMuted, margin: 0 }}>
              This will reject the claim and add it to the fraud investigation database
            </p>
          </div>

          <Form onSubmit={fraudForm.handleSubmit(handleFraudSubmit)}>
            {/* Risk Level - Required */}
            <Form.Group className="mb-3">
              <Form.Label style={{ fontSize: '0.85rem', fontWeight: '600', color: COLORS.textMain }}>
                Risk Level <span style={{ color: '#dc3545' }}>*</span>
              </Form.Label>
              <div className="d-flex gap-3">
                <Form.Check
                  type="radio"
                  id="risk-high"
                  label={
                    <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>
                      🔴 High Risk
                    </span>
                  }
                  value="High"
                  {...fraudForm.register('riskLevel', { required: 'Please select a risk level' })}
                />
                <Form.Check
                  type="radio"
                  id="risk-medium"
                  label={
                    <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>
                      🟡 Medium Risk
                    </span>
                  }
                  value="Medium"
                  {...fraudForm.register('riskLevel', { required: 'Please select a risk level' })}
                />
                <Form.Check
                  type="radio"
                  id="risk-low"
                  label={
                    <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>
                      🟢 Low Risk
                    </span>
                  }
                  value="Low"
                  {...fraudForm.register('riskLevel', { required: 'Please select a risk level' })}
                />
              </div>
              {fraudForm.formState.errors.riskLevel && (
                <Form.Text className="text-danger" style={{ fontSize: '0.75rem' }}>
                  {fraudForm.formState.errors.riskLevel.message}
                </Form.Text>
              )}
            </Form.Group>

            {/* Fraud Type */}
            <Form.Group className="mb-3">
              <Form.Label style={{ fontSize: '0.85rem', fontWeight: '600', color: COLORS.textMain }}>
                Fraud Type <span style={{ color: '#dc3545' }}>*</span>
              </Form.Label>
              <Form.Select 
                {...fraudForm.register('fraudType', { required: 'Please select fraud type' })}
                style={{ fontSize: '0.9rem' }}
              >
                <option value="">Select fraud type...</option>
                <option value="Document Forgery">Document Forgery/Manipulation</option>
                <option value="False Information">False Information/Misrepresentation</option>
                <option value="Duplicate Claim">Duplicate Claim Submission</option>
                <option value="Exaggerated Expenses">Exaggerated Medical Expenses</option>
                <option value="Fictitious Treatment">Fictitious Treatment/Hospitalization</option>
                <option value="Identity Fraud">Identity Fraud</option>
                <option value="Provider Collusion">Provider-Patient Collusion</option>
                <option value="Other">Other Suspicious Activity</option>
              </Form.Select>
              {fraudForm.formState.errors.fraudType && (
                <Form.Text className="text-danger" style={{ fontSize: '0.75rem' }}>
                  {fraudForm.formState.errors.fraudType.message}
                </Form.Text>
              )}
            </Form.Group>

            {/* Observations */}
            <Form.Group className="mb-4">
              <Form.Label style={{ fontSize: '0.85rem', fontWeight: '600', color: COLORS.textMain }}>
                Detailed Observations <span style={{ color: '#dc3545' }}>*</span>
              </Form.Label>
              <Form.Control 
                as="textarea" 
                rows={4} 
                placeholder="Describe specific red flags, inconsistencies, or suspicious patterns observed..."
                {...fraudForm.register('observations', { 
                  required: 'Please provide detailed observations',
                  minLength: { value: 20, message: 'Please provide at least 20 characters' }
                })}
                style={{ fontSize: '0.9rem' }}
              />
              {fraudForm.formState.errors.observations && (
                <Form.Text className="text-danger" style={{ fontSize: '0.75rem' }}>
                  {fraudForm.formState.errors.observations.message}
                </Form.Text>
              )}
            </Form.Group>

            {/* Warning Box */}
            <div style={{
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              borderRadius: '6px',
              padding: '1rem',
              marginBottom: '1.5rem'
            }}>
              <p style={{ fontSize: '0.8rem', color: '#991b1b', fontWeight: '600', marginBottom: '0.5rem' }}>
                ⚠️ Warning
              </p>
              <p style={{ fontSize: '0.75rem', color: '#7f1d1d', margin: 0, lineHeight: '1.4' }}>
                Flagging this claim as fraud will:
              </p>
              <ul style={{ fontSize: '0.75rem', color: '#7f1d1d', marginTop: '0.5rem', marginBottom: 0, paddingLeft: '1.5rem' }}>
                <li>Immediately reject the claim</li>
                <li>Add the case to fraud investigation database</li>
                <li>Trigger notification to fraud investigation team</li>
                <li>Mark policyholder's record for review</li>
              </ul>
            </div>

            <div className="d-flex justify-content-end gap-2">
              <Button 
                variant="light" 
                onClick={() => {
                  setShowFraudModal(false);
                  fraudForm.reset();
                }}
                style={{ 
                  padding: '8px 20px',
                  fontSize: '0.9rem',
                  fontWeight: '600'
                }}
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                variant="danger"
                style={{ 
                  padding: '8px 24px',
                  fontSize: '0.9rem',
                  fontWeight: '600'
                }}
              >
                🚨 Submit Fraud Report
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default ClaimApprovalWorkflow;