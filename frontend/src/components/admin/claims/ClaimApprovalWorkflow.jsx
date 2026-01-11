import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Button, Form, Modal } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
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
  const fraudForm = useForm();
  const reviewForm = useForm({ 
    defaultValues: { 
      finalDecision: '', 
      finalNotes: '', 
      approvalAmount: claimData?.billing?.claimedAmount || 0
    } 
  });

  const onStepSubmit = (stepKey, nextStepKey, data) => {
    setApprovalData(prev => ({ ...prev, [stepKey]: data }));
    setActiveTab(nextStepKey);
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
        const updatedClaim = {
          ...claim,
          status: data.finalDecision === 'approve' ? 'Success' : 'Rejected',
          billing: {
            ...claim.billing,
            approvedAmount: data.finalDecision === 'approve' ? parseInt(data.approvalAmount) : 0
          }
        };
        
        await fetch(`http://localhost:5000/allClaims/${claim.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedClaim)
        });
      }
      
      alert(data.finalDecision === 'approve' ? 'Claim approved!' : 'Claim rejected.');
      navigate('/admin/claims');
    } catch (error) {
      console.error('Error updating claim:', error);
      alert('Failed to update claim');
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
            />
          )}
        </div>
      </Container>

      {/* Fraud Modal */}
      <Modal show={showFraudModal} onHide={() => setShowFraudModal(false)} centered>
        <Modal.Body className="p-4">
          <h5 style={{ fontWeight: '700', color: '#dc3545' }}>Flag Potential Fraud</h5>
          <Form onSubmit={fraudForm.handleSubmit((data) => { console.log("Fraud Data:", data); setShowFraudModal(false); })}>
            <Form.Group className="my-3">
              <Form.Label style={{ fontSize: '0.8rem', fontWeight: '600' }}>Observations</Form.Label>
              <Form.Control as="textarea" rows={3} {...fraudForm.register('notes', { required: true })} />
            </Form.Group>
            <div className="d-flex justify-content-end gap-2">
              <Button variant="light" onClick={() => setShowFraudModal(false)}>Cancel</Button>
              <Button type="submit" variant="danger">Submit Report</Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default ClaimApprovalWorkflow;