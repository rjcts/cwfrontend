import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Button, Form } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import API_ENDPOINTS from '../../../config/apiConfig';
import BasicDetailsStep from './steps/BasicDetailsStep';
import RuleCheckingStep from './steps/RuleCheckingStep';
import DocumentVerificationStep from './steps/DocumentVerificationStep';
import FinalReviewStep from './steps/FinalReviewStep';

const ClaimApprovalWorkflow = () => {
  const { claimId } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('basic');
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
        console.log("=== Fetching Claim Approval Data ===");
        
        // Fetch claim
        const claimResponse = await fetch(API_ENDPOINTS.CLAIMS.GET_BY_ID(claimId));
        const claimDataResult = await claimResponse.json();
        
        console.log("Claim response:", claimDataResult);
        
        if (!claimDataResult || claimDataResult.length === 0) {
          setError('Claim not found');
          setLoading(false);
          return;
        }
        
        let claim = claimDataResult[0] || claimDataResult.data;
        console.log("Claim extracted:", claim);
        
        // Fetch insured members for patients using the new endpoint
        if (claim.patients && claim.patients.length > 0) {
          console.log("Fetching insured member details for patients:", claim.patients);
          const memberDetailsPromises = claim.patients.map(patientId =>
            fetch(API_ENDPOINTS.INSURED_MEMBERS.GET_BY_ID(patientId))
              .then(res => res.json())
              .then(response => {
                console.log(`Member ${patientId} response:`, response);
                return response.data || response;
              })
              .catch(err => {
                console.error(`Failed to fetch member ${patientId}:`, err);
                return null;
              })
          );

          const memberDetails = await Promise.all(memberDetailsPromises);
          console.log("Fetched member details:", memberDetails);

          // Update patients with fetched member details
          const resolvedPatients = memberDetails.filter(Boolean);
          if (resolvedPatients.length > 0) {
            claim.patients = resolvedPatients;
            console.log("Resolved patients in claim:", resolvedPatients);
          }
        }
        
        setClaimData(claim);
        
        // Fetch policyholder using userId endpoint (policyholderId is a userId string)
        console.log("Fetching policyholder with userId:", claim.policyholderId);
        const userResponse = await fetch(API_ENDPOINTS.USERS.GET_BY_USER_ID(claim.policyholderId));
        const userData = await userResponse.json();
        console.log("Policyholder response:", userData);
        
        if (userData) {
          // Extract user data from response (could be nested or direct)
          const user = userData.data || userData;
          console.log("Extracted user data:", user);
          
          if (user && !Array.isArray(user)) {
            setPolicyholderData(user);
            console.log("Policyholder data set successfully:", user);
          } else if (Array.isArray(user) && user.length > 0) {
            setPolicyholderData(user[0]);
            console.log("Policyholder data set from array:", user[0]);
          } else {
            console.warn("Unexpected userData format:", userData);
          }
        }
        
        // Fetch policy by policy number
        const policyResponse = await fetch(API_ENDPOINTS.POLICIES.GET_BY_NUMBER(claim.policyNumber));
        const policyDataResult = await policyResponse.json();
        console.log("Policy response:", policyDataResult);
        
        if (policyDataResult) {
          const policy = policyDataResult.data || (Array.isArray(policyDataResult) && policyDataResult[0]) || policyDataResult;
          if (policy) {
            setPolicyData(policy);
            console.log("Policy data set:", policy);
          }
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
  const documentsForm = useForm({ defaultValues: { medicalReportVerified: false, billsVerified: false, identityVerified: false, documentsNotes: '' } });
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
            />
          )}

          {activeTab === 'review' && (
            <FinalReviewStep 
              claim={claimData}
              policy={policyData}
              approvalData={approvalData}
              reviewForm={reviewForm} 
              onPrevious={() => setActiveTab('documents')}
            />
          )}
        </div>
      </Container>
    </div>
  );
};

export default ClaimApprovalWorkflow;