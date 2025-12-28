import React, { useState, useEffect, useMemo } from 'react';
import { useParams } from "react-router-dom";
import { useForm, FormProvider } from "react-hook-form";

import PatientIdentity from './steps/PatientIdentity.jsx';
import HospitalizationDetails from './steps/HospitilizationDetails.jsx';
import ExpensesSettlement from './steps/ExpensesSettlement.jsx';
import DocumentUpload from './steps/DocumentUpload.jsx';
import ReviewSubmit from './steps/ReviewSubmit.jsx';

import { useAuth } from "../../../contexts/AuthContext.jsx";
import { generateClaimId } from '../../../utils/generators.js';

const ApplyClaimDashboard = () => {
  const { policyId } = useParams();
  const [currentStep, setCurrentStep] = useState(0);
  const [policy, setPolicy] = useState();
  const claimId = useMemo(() => generateClaimId(), []);
  const { user } = useAuth();

  const methods = useForm({
    defaultValues: {
      claimId: claimId,
      hospitalDetails: {
        hospitalName: '',
        city: '',
        admissionDate: '',
        dischargeDate: '',
        reason: '',
        treatmentType: 'medical',
        roomType: 'General Ward',
        doctorName: ''
      },
      expenses: {
        preHosp: 0,
        hospBill: 0,
        postHosp: 0
      },
      documents: []
    }
  });

  const { handleSubmit, trigger, watch } = methods;

  useEffect(() => {
    const getPolicyDetails = async () => {
      try {
        const res = await fetch("http://localhost:5000/allPolicies");
        const allPolicies = await res.json();
        const foundPolicy = allPolicies.find(p => p.id === policyId);
        if (foundPolicy) setPolicy(foundPolicy);
      } catch (err) {
        console.error("Error fetching policy:", err);
      }
    };
    getPolicyDetails();
  }, [policyId]);

  const steps = [
    "Patient Identity",
    "Hospitalization Details",
    "Expenses & Settlement",
    "Document Upload",
    "Review and Submit"
  ];

  const onFinalSubmit = (data) => {
    console.log("Final Claim Submission Data:", data);
    alert("Claim Submitted Successfully!");
  };

  const nextStep = async () => {
    
    let isValid = true;
    if (currentStep === 1) isValid = await trigger("hospitalDetails");
    if (currentStep === 2) isValid = await trigger("expenses");

    if (isValid && currentStep < steps.length - 1) {
      window.scrollTo(0, 0);
      setCurrentStep((s) => s + 1);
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
      case 2: return <ExpensesSettlement bank={user?.payout} />;
      case 3: return <DocumentUpload />;
      default: return <ReviewSubmit user={user} policy={policy} claimId={claimId} formData={watch()} />;
    }
  };

  const progressPercent = ((currentStep + 1) / steps.length) * 100;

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