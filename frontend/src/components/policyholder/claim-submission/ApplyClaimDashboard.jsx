import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from "react-router-dom";
import { useForm, FormProvider } from "react-hook-form";
import toast from "react-hot-toast";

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
  const claimId = useMemo(() => generateClaimId(), []);
  const { user } = useAuth();

  const methods = useForm({
    defaultValues: {
      claimId: claimId,
      policyholderId: user?.id || '',
      policyNumber: policyNumber || '',
      selectedPatients: [],
      status: 'Pending',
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
        claimedAmount: 0,
        approvedAmount: 0,
        transactionId: ''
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
        // First, try to find the policy in user's registered policies
        const userPolicy = user?.registeredPolicies?.find(p => p.policyNumber === policyNumber);
        
        if (userPolicy) {
          // If found in user's policies, fetch additional details from allPolicies if needed
          const res = await fetch(`http://localhost:5000/allPolicies?policyNumber=${policyNumber}`);
          const allPoliciesData = await res.json();
          const policyDetails = allPoliciesData[0];
          
          // Merge user's policy data with allPolicies details
          setPolicy({
            ...userPolicy,
            policyName: policyDetails?.policyName || userPolicy.policyName,
            coverageAmount: policyDetails?.coverageAmount || userPolicy.totalSumInsured,
            policyType: policyDetails?.policyType || userPolicy.policyType,
            roomRentLimit: policyDetails?.roomRentLimit,
            coPayPercentage: policyDetails?.coPayPercentage,
            waitingPeriodDays: policyDetails?.waitingPeriodDays,
          });
        } else {
          console.error("Policy not found in user's registered policies");
        }
      } catch (err) {
        console.error("Error fetching policy:", err);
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
      console.log("Form data received:", data);
      console.log("Attached documents:", data.attachedDocuments);
      
      // Format the claim data to match allClaims structure
      const claimData = {
        claimId: data.claimId,
        policyholderId: data.policyholderId,
        policyNumber: data.policyNumber,
        // Keep patientName for backward compatibility (comma-separated list)
        patientName: data.selectedPatients && data.selectedPatients.length > 0 
          ? data.selectedPatients.map(p => p.name).join(', ')
          : '',
        // Store full array of patient objects
        patients: data.selectedPatients || [],
        status: data.status || 'Pending',
        hospitalDetails: data.hospitalDetails,
        treatmentDetails: data.treatmentDetails,
        billing: data.billing,
        attachedDocuments: data.attachedDocuments || [],
        submittedAt: new Date().toISOString()
      };

      console.log("Final Claim Submission Data:", claimData);
      
      // Submit claim to backend
      const response = await fetch('http://localhost:5000/allClaims', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(claimData)
      });

      if (response.ok) {
        // Update user's profile to add claimId to claims array
        const updatedClaims = [...(user.claims || []), data.claimId];

        const userUpdateResponse = await fetch(`http://localhost:5000/users/${user.id}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ claims: updatedClaims })
        });

        if (userUpdateResponse.ok) {
          console.log("User profile updated with claim ID");
        } else {
          console.error("Failed to update user profile");
        }

        toast.success("Claim Submitted Successfully!");
        // Navigate back to claims list or dashboard
        navigate('/policyholder/claims/'+claimId);
      } else {
        throw new Error('Failed to submit claim');
      }
    } catch (error) {
      console.error("Error submitting claim:", error);
      toast.error("Failed to submit claim. Please try again.");
    }
  };

  const nextStep = async () => {
    window.scrollTo(0,0);
    let isValid = true;
    
    // Validate each step's fields
    if (currentStep === 0) {
      isValid = await trigger("selectedPatients");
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
              Claim ID: <span className="text-primary font-monospace">{claimId}</span>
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
                  {currentStep > 0 && (
                    <button className="btn btn-link text-decoration-none text-secondary fw-bold" onClick={prevStep}>
                      <i className="bi bi-arrow-left me-2"></i> Back
                    </button>
                  )}
                </div>

                <button 
                  className={`btn px-4 rounded-pill fw-semibold shadow-sm ${currentStep === steps.length - 1 ? 'btn-success' : 'btn-primary'}`} 
                  onClick={nextStep}
                >
                  {currentStep === steps.length - 1 ? 'Confirm & Submit' : 'Next Step'}
                </button>
              </div>
            </div>

            <p className="text-center mt-4 text-muted small">
              Your data is encrypted and secure. Need help? <a href="#support" className="text-primary">Contact Support</a>
            </p>
          </div>
        </div>
      </div>
    </FormProvider>
  );
};

export default ApplyClaimDashboard;