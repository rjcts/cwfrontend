import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from "react-router-dom";
import { useForm, FormProvider } from "react-hook-form";
import toast from "react-hot-toast";
import { Modal, Button, Spinner } from 'react-bootstrap';
import API_ENDPOINTS from '../../../config/apiConfig';
import { formatCurrency } from '../../../utils/formatters';

import PatientIdentity from './steps/PatientIdentity.jsx';
import HospitalizationDetails from './steps/HospitilizationDetails.jsx';
import ExpensesSettlement from './steps/ExpensesSettlement.jsx';
import DocumentUpload from './steps/DocumentUpload.jsx';
import ReviewSubmit from './steps/ReviewSubmit.jsx';

import { useAuth } from "../../../contexts/AuthContext.jsx";
import { generateClaimId } from '../../../utils/generators.js';

const ApplyClaimDashboard = () => {
  const { policyNumber } = useParams();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [policy, setPolicy] = useState();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successData, setSuccessData] = useState(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const claimId = useMemo(() => generateClaimId(), []);
  const { user } = useAuth();

  const methods = useForm({
    defaultValues: {
      policyholderId: user?.userId || '',
      policyNumber: policyNumber || '',
      patientName: '',
      patients: [],
      hospitalDetails: {
        name: '',
        city: '',
        doctorName: '',
        admissionDate: '',
        dischargeDate: ''
      },
      treatmentDetails: {
        diagnosis: '',
        treatmentType: 'In-patient',
        procedurePerformed: '',
        isCritical: false,
        stayType: 'General Ward'
      },
      billing: {
        totalBillAmount: 0,
        roomRentPerDay: 0,
        claimedAmount: 0
      },
      attachedDocuments: [],
      isConfirmed: false
    }
  });

  const { handleSubmit, trigger, watch } = methods;

  // Debug: Log user data
  // useEffect(() => {
  //   console.log("User data in ApplyClaimDashboard:", user);
  //   console.log("User payoutDetails:", user?.payoutDetails);
  // }, [user]);

  useEffect(() => {
    window.scrollTo(0,0);
    const getPolicyDetails = async () => {
      try {
        // First, find the policy in user's registered policies
        const userPolicy = user?.registeredPolicies?.find(p => p.policyNumber === policyNumber);
        
        if (userPolicy) {
          console.log("=== GET POLICY BY NUMBER ===");
          console.log("Policy Number:", policyNumber);
          
          // Fetch complete policy details using the policy number from URL params
          const res = await fetch(API_ENDPOINTS.POLICIES.GET_BY_NUMBER(policyNumber));
          
          if (!res.ok) {
            console.warn(`Failed to fetch policy details (${res.status}). Using registered policy data.`);
            // Use registered policy data if API call fails
            setPolicy(userPolicy);
            return;
          }
          
          const responseJson = await res.json();
          console.log("Fetched Policy Details:", responseJson);
          
          // API returns response in nested structure: { success, data: {...}, message, error, timestamp }
          const policyDetails = responseJson?.data || responseJson;
          console.log("Extracted Policy Data:", policyDetails);
          
          // Merge user's policy data with fetched policy details
          const mergedPolicy = {
            id: userPolicy.id,
            policyNumber: userPolicy.policyNumber,
            policyName: policyDetails?.policyName || userPolicy.policyName,
            policyType: policyDetails?.policyType || userPolicy.policyType,
            coverageAmount: policyDetails?.coverageAmount || userPolicy.totalSumInsured,
            totalSumInsured: userPolicy.totalSumInsured,
            premium: userPolicy.premium,
            status: userPolicy.status,
            startDate: userPolicy.startDate,
            endDate: userPolicy.endDate,
            remainingBalance: userPolicy.remainingBalance,
            insuredMembers: userPolicy.insuredMembers || [],
            roomRentLimit: policyDetails?.roomRentLimit,
            coPayPercentage: policyDetails?.coPayPercentage,
            waitingPeriodDays: policyDetails?.waitingPeriodDays,
            sumInsuredType: policyDetails?.sumInsuredType
          };
          
          console.log("Final Merged Policy:", mergedPolicy);
          setPolicy(mergedPolicy);
        } else {
          console.error("Policy not found in user's registered policies");
        }
      } catch (err) {
        console.error("Error fetching policy:", err);
        // Fallback: Use registered policy if fetch fails
        const userPolicy = user?.registeredPolicies?.find(p => p.policyNumber === policyNumber);
        if (userPolicy) {
          setPolicy(userPolicy);
        }
      }
    };
    
    if (user && policyNumber) {
      getPolicyDetails();
    }
  }, [policyNumber, user]);

  const steps = [
    "Patient Identity",
    "Hospitalization Details",
    "Expenses & Settlement",
    "Document Upload",
    "Review and Submit"
  ];

  const onFinalSubmit = async (data) => {
    try {
      setIsSubmitting(true);
      console.log("Form data received:", data);
      console.log("Attached documents:", data.attachedDocuments);
      
      // Format the claim data to match API request structure exactly
      const claimData = {
        policyholderId: data.policyholderId,
        policyNumber: data.policyNumber,
        patientName: data.patientName,
        patients: data.patients || [],  // Array of patient IDs
        hospitalDetails: data.hospitalDetails,
        treatmentDetails: data.treatmentDetails,
        billing: {
          totalBillAmount: data.billing?.totalBillAmount || 0,
          roomRentPerDay: data.billing?.roomRentPerDay || 0,
          claimedAmount: data.billing?.claimedAmount || 0
        },
        attachedDocuments: (data.attachedDocuments || []).map(doc => ({
          name: doc.name,
          type: doc.type,  // Document type label (e.g., "Discharge Summary")
          size: doc.size,
          uploadedDate: doc.uploadedDate,
          path: doc.path  // Base64 data or file path
        }))
      };

      console.log("Final Claim Submission Data:", claimData);
      
      // Submit claim to backend
      const response = await fetch(API_ENDPOINTS.CLAIMS.CREATE(), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(claimData)
      });

      if (response.ok) {
        const responseData = await response.json();
        console.log("Claim created successfully:", responseData);
        
        // Store success data and show modal
        setSuccessData(responseData.data);
        setShowSuccessModal(true);
      } else {
        throw new Error('Failed to submit claim');
      }
    } catch (error) {
      console.error("Error submitting claim:", error);
      toast.error("Failed to submit claim. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const nextStep = async () => {
    window.scrollTo(0,0);
    let isValid = true;
    
    // Validate each step's fields
    if (currentStep === 0) {
      isValid = await trigger("patients");
    }
    if (currentStep === 1) {
      // Validate both hospital and treatment details
      const hospitalValid = await trigger("hospitalDetails");
      const treatmentValid = await trigger("treatmentDetails");
      isValid = hospitalValid && treatmentValid;
    }
    if (currentStep === 2) {
      isValid = await trigger("billing");
    }
    if (currentStep === 3) {
      isValid = await trigger("attachedDocuments");
    }
    if (currentStep === 4) {
      // Validate confirmation checkbox on review page
      isValid = await trigger("isConfirmed");
    }

    if (isValid && currentStep < steps.length - 1) {
      window.scrollTo(0, 0);
      setCurrentStep((s) => s + 1);
    } else if (!isValid) {
      // Show error toast when validation fails
      if (currentStep === 4) {
        toast.error("Please confirm the declaration before submitting");
      } else {
        toast.error("Please fill all required fields correctly");
      }
    } else if (currentStep === steps.length - 1) {
      // If on last step, call the handleSubmit provided by react-hook-form
      handleSubmit(onFinalSubmit)();
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      window.scrollTo(0, 0);
      setCurrentStep((s) => s - 1);
    }
  };

  const displayPage = (step) => {
    switch (step) {
      case 0: return <PatientIdentity user={user} policy={policy} />;
      case 1: return <HospitalizationDetails />;
      case 2: return <ExpensesSettlement bank={user?.payoutDetails} />;
      case 3: return <DocumentUpload />;
      default: return <ReviewSubmit user={user} policy={policy} claimId={claimId} formData={watch()} />;
    }
  };

  const progressPercent = ((currentStep + 1) / steps.length) * 100;

  // Show loading if user data is not yet available
  if (!user) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3 text-muted">Loading user data...</p>
      </div>
    );
  }

  return (
    <FormProvider {...methods}>
      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-lg-10 col-xl-12">
            
            {/* Header */}
            <div className="text-center mb-5">
              <h1 className="fw-semibold fs-4 text-primary mb-2">Claim Submission</h1>
              <p className="text-muted">Please complete the steps below to process your reimbursement</p>
            </div>

            {/* Progress Bar */}
            <div className="mb-3">
              <div className="progress rounded-pill" style={{ height: "12px" }}>
                <div 
                  className="progress-bar progress-bar-striped progress-bar-animated bg-success" 
                  role="progressbar" 
                  style={{ width: `${progressPercent}%` }} 
                />
              </div>
            </div>

            {/* Step Labels */}
            <div className="row mb-5 d-none d-md-flex text-center">
              {steps.map((label, index) => (
                <div key={index} className="col">
                  <div className={`small fw-bold ${index === currentStep ? 'text-primary' : (index < currentStep ? 'text-success' : 'text-muted')}`}>
                    {index < currentStep ? '✓ ' : ''}{label}
                  </div>
                </div>
              ))}
            </div>

            <div className="badge bg-light text-dark border mb-2 px-3 py-2 shadow-sm">
              Claim will be auto-generated once submitted
            </div>

            {/* Main Content Area Wrapped in Provider's Context */}
            <div className="card border-0 overflow-hidden shadow-sm">
              <div className="card-body rounded p-3 bg-light">
                <div className="bg-white p-4 rounded shadow-sm min-vh-50">
                  {displayPage(currentStep)}
                </div>
              </div>

              {/* Navigation Footer */}
              <div className="card-footer bg-white p-4 border-0 d-flex justify-content-between align-items-center">
                <div>
                  {currentStep > 0 && !isSubmitting && (
                    <button className="btn btn-link text-decoration-none text-secondary fw-bold" onClick={prevStep}>
                      <i className="bi bi-arrow-left me-2"></i> Back
                    </button>
                  )}
                </div>

                <button 
                  className={`btn px-4 rounded-pill fw-semibold shadow-sm ${currentStep === steps.length - 1 ? 'btn-success' : 'btn-primary'}`} 
                  onClick={nextStep}
                  disabled={isSubmitting}
                >
                  {isSubmitting && currentStep === steps.length - 1 ? (
                    <>
                      <Spinner animation="border" size="sm" className="me-2" />
                      Submitting...
                    </>
                  ) : (
                    currentStep === steps.length - 1 ? 'Confirm & Submit' : 'Next Step'
                  )}
                </button>
              </div>
            </div>

            <p className="text-center mt-4 text-muted small">
              Your data is encrypted and secure. Need help? <a href="#support" className="text-primary">Contact Support</a>
            </p>
          </div>
        </div>
      </div>

      {/* Success Modal */}
      <Modal show={showSuccessModal} onHide={() => {}} centered backdrop="static" keyboard={false}>
        <Modal.Header style={{ background: '#f0fdf4', borderBottom: '2px solid #10b981' }}>
          <div className="d-flex align-items-center w-100">
            <i className="bi bi-check-circle-fill text-success fs-3 me-3"></i>
            <Modal.Title className="text-success fw-bold">Claim Submitted Successfully!</Modal.Title>
          </div>
        </Modal.Header>
        
        <Modal.Body style={{ padding: '24px' }}>
          {successData && (
            <div className="space-y-3">
              {/* Claim ID */}
              <div className="p-3 bg-light rounded-3 mb-3">
                <small className="text-muted d-block mb-1">
                  <i className="bi bi-file-earmark-text me-2"></i>Claim ID
                </small>
                <h6 className="mb-0 fw-bold text-primary font-monospace">{successData.claimId}</h6>
              </div>

              {/* Key Details Grid */}
              <div className="row g-2 mb-3">
                <div className="col-6">
                  <small className="text-muted d-block mb-1">Status</small>
                  <span className="badge bg-info text-dark px-2 py-2">{successData.status}</span>
                </div>
                <div className="col-6">
                  <small className="text-muted d-block mb-1">Claim Amount</small>
                  <span className="fw-bold text-success">{formatCurrency(successData.billing?.claimedAmount || 0)}</span>
                </div>
              </div>

              {/* Patient & Hospital Info */}
              <div className="mb-3">
                <small className="text-muted d-block mb-2">
                  <i className="bi bi-person me-1"></i>Patient
                </small>
                <p className="mb-2 small fw-semibold">{successData.patientName}</p>
                
                <small className="text-muted d-block mb-2">
                  <i className="bi bi-hospital me-1"></i>Hospital
                </small>
                <p className="mb-0 small fw-semibold">{successData.hospitalDetails?.name}</p>
              </div>

              {/* Submitted Date */}
              <div className="p-3 bg-primary-subtle rounded-3">
                <small className="text-muted d-block mb-1">
                  <i className="bi bi-calendar-event me-1"></i>Submitted On
                </small>
                <span className="small fw-semibold text-primary">
                  {new Date(successData.createdAt).toLocaleDateString('en-IN', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
              </div>

              {/* Info Message */}
              <div className="alert alert-info small mb-0 mt-3">
                <i className="bi bi-info-circle me-2"></i>
                Your claim is now under review. You can track the status from your claims dashboard.
              </div>
            </div>
          )}
        </Modal.Body>

        <Modal.Footer style={{ padding: '16px 24px', borderTop: '1px solid #e5e7eb' }}>
          <Button 
            variant="success" 
            onClick={() => {
              setShowSuccessModal(false);
              navigate('/policyholder?tab=claims');
            }}
            className="px-4 rounded-pill fw-semibold"
          >
            <i className="bi bi-arrow-right me-2"></i>View All Claims
          </Button>
        </Modal.Footer>
      </Modal>
    </FormProvider>
  );
};

export default ApplyClaimDashboard;