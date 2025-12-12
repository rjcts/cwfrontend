
import React, { useState } from "react";
import { useForm, FormProvider } from "react-hook-form";

// Reuse your step components (they’ll receive RHF context)
import AccountSetup from "./steps/AccountSetup.jsx";
import PersonalDetails from "./steps/PersonalDetails.jsx";
import KycVerification from "./steps/KYCVerification.jsx";
import PolicyDetails from "./steps/PolicyDetails.jsx";
import PayoutDetails from "./steps/PayoutDetails.jsx";
import ReviewAndDeclaration from "./steps/ReviewAndDeclaration.jsx";

const RegistrationPage = () => {
  const [currentStep, setCurrentStep] = useState(0);

  const methods = useForm({  
    mode: "onBlur",
    reValidateMode: "onBlur",
    defaultValues: {
      account: {
        emailId: "",
        password: "",
        emailVerified: false,
        termsAccepted: false,
      },
      personal: {
        name: { firstName: "", middleName: "", lastName: "" },
        dateOfBirth: "",
        gender: "",
        maritalStatus: "",
        mobileNo: "",
        altMobileNo: "",
        address: { roomNo: "", street: "", city: "", state: "", zipCode: "" },
        nomineeDetails: { name: "", relation: "", contactNo: "", dob: "", gender: "", address: "" },
      },
      kyc: {
        idType: "",
        idNumber: "",
        fullNameAsPerId: "",
      },
      policy: [
        // {
        //   policyNumber: "",
        //   policyType: "",
        //   coverageAmount: "",
        //   waitingPeriod: "",
        //   premium: "",
        //   startDate: "",
        //   endDate: "",
        // },
      ],
      payout: {
        accountHolderName: "",
        bankName: "",
        accountNumber: "",
        ifscCode: "",
        branchName: "",
        otp: "",
      },
    },
  });

  const steps = [
    "Account Setup",
    "Personal Info",
    "KYC Verification",
    "Policy Details",
    "Payout Details",
    "Review & Declaration",
  ];

  const onFinalSubmit = (data) => {
    console.log("FINAL FORM DATA:", data);
    // TODO: submit data to API
  };

  const pageDisplay = () => {
    switch (currentStep) {
      case 0: return <AccountSetup />;
      case 1: return <PersonalDetails />;
      case 2: return <KycVerification />;
      case 3: return <PolicyDetails />;
      case 4: return <PayoutDetails />;
      default: return <ReviewAndDeclaration />;
    }
  };

  const nextStep = () => {
    const allData = methods.getValues();
    console.log("FORM DATA ON NEXT:", allData);
    window.scrollTo(0, 0);
    if (currentStep < steps.length - 1) {
      setCurrentStep((s) => s + 1);
    }
  };

  const prevStep = () => {
    window.scrollTo(0, 0);
    if (currentStep > 0) {
      setCurrentStep((s) => s - 1);
    }
  };

  const skipFunc = () => {
    window.scrollTo(0, 0);
    if (currentStep < steps.length - 1) {
      setCurrentStep((s) => s + 1);
    }
  };

  // Progress (1-based for UI)
  const totalSteps = steps.length;
  const stepForUi = currentStep + 1;
  const pct = Math.round((stepForUi / totalSteps) * 100);

  // Stepper item component
  const Stepper = () => (
    <ul className="nav nav-pills justify-content-between mb-4">
      {steps.map((label, index) => {
        const isActive = index === currentStep;
        const isCompleted = index < currentStep;
        const isDisabled = index > currentStep;

        // Allow clicking only previous/active steps (prevent jumping ahead)
        const handleClick = (e) => {
          e.preventDefault();
          if (!isDisabled) setCurrentStep(index);
        };

        return (
          <li key={index} className="nav-item flex-grow-1 text-center">
            <button
              className={`nav-link ${isActive ? "active" : ""} ${isDisabled ? "disabled" : ""}`}
              aria-current={isActive ? "page" : undefined}
              aria-disabled={isDisabled ? "true" : "false"}
              onClick={handleClick}
            >
              <span className={`badge rounded-pill me-2 ${isCompleted ? "bg-success" : isActive ? "bg-primary" : "bg-secondary"}`}>
                {index + 1}
              </span>
              {label}
            </button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="container py-5">
      {/* Header */}
      <div className="text-center mb-4">
        <h1 className="h4 mb-1">
          <span className="fw-semibold text-success">Claim</span>Wise
        </h1>
        <p className="text-muted mb-0">Claims processing system</p>
      </div>

      {/* Progress bar */}
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <div className="progress" role="progressbar" aria-label="Form progress">
            <div
              className="progress-bar"
              style={{ width: `${pct}%` }}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={pct}
            >
              Step {stepForUi} of {totalSteps}
            </div>
          </div>
        </div>
      </div>

      {/* Stepper */}
      <Stepper />

      {/* Content */}
      <div className="row justify-content-center">
        <div className="col-lg-8">
          <div style={{ minHeight: "50vh" }}>
            <div className="card-body">
              <FormProvider {...methods}>{pageDisplay()}</FormProvider>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="row mt-4">
        <div className="col-lg-8 mx-auto">
          <div className="d-flex justify-content-between">
            {currentStep !== 0 ? (
              <button className="btn btn-outline-secondary"
                onClick={prevStep} disabled={currentStep === 0}
              > Previous </button>
            ) : (
              <span />
            )}

            {currentStep === 3 && (
              <button onClick={skipFunc} className="btn btn-link"> Skip for now </button>
            )}

            {currentStep === steps.length - 1 ? (
              <button className="btn btn-success"
                onClick={methods.handleSubmit(onFinalSubmit)}
              > Submit </button>
            ) : (
              <button className="btn btn-primary" onClick={nextStep}
                disabled={currentStep === steps.length - 1}
              > Next </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegistrationPage;
