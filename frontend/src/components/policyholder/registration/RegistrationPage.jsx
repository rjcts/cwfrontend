
import React, { useState } from "react";
import { useForm, FormProvider } from "react-hook-form";
import {useNavigate, useSearchParams} from 'react-router-dom';

import AccountSetup from "./steps/AccountSetup.jsx";
import PersonalDetails from "./steps/PersonalDetails.jsx";
import NomineeAndBeneficiary from "./steps/NomineeAndBeneficiary.jsx";
import PolicyDetails from "./steps/PolicyDetails.jsx";
import PayoutDetails from "./steps/PayoutDetails.jsx";
import ReviewAndDeclaration from "./steps/ReviewAndDeclaration.jsx";


const STEP_KEYS = [
  "account",
  "personalDetails",
  "nomineeAndBeneficiaries",
  "policyDetails",
  "payoutDetails",
  "reviewAndDeclaration"
]


const RegistrationPage = () => {

  const [searchParams, setSearchParams ] = useSearchParams(); 
  const stepParam = searchParams.get("step") || STEP_KEYS[0];
  const currentStep = STEP_KEYS.indexOf(stepParam) !== -1 ? STEP_KEYS.indexOf(stepParam) : 0;
  const navigate = useNavigate();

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
        kyc: {
          idType: "",
          idNumber: "",
          fullNameAsPerId: ""
        }
      },

      nominee: {
        name: "",
        relation: "",
        gender: "",
        dob: "",
        maritalStatus: "",
        contactNo: "",
        address: "",
        bankDetails: { accountHolderName: "", bankName: "", accountNumber: "", ifscCode: "", branchName: "" },
      },

      beneficiaries: [
        // {
        //   name: "",
        //   relation: "",
        //   contactNo: "",
        //   dob: "",
        //   gender: "",
        //   maritalStatus: "",
        //   address: ""
        // }
      ],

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
    "Nominee/Beneficiary",
    "Policy Details",
    "Payout Details",
    "Review & Declaration",
  ];

  const onFinalSubmit = async (data) => {
    let dataWithRole = { ...data, role: "user" };
    // console.log("FINAL FORM DATA:", dataWithRole );

    const response = await fetch('http://localhost:5000/users', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(dataWithRole),
    });

    if (!response.ok) {
      throw new Error('Failed to save user data to DB.');
    }

    const newUser = await response.json();
    console.log('User registered successfully! Data:', newUser);
    
    navigate('/'); 
  };

  const pageDisplay = () => {
    switch (currentStep) {
      case 0: return <AccountSetup />;
      case 1: return <PersonalDetails />;
      case 2: return <NomineeAndBeneficiary />;
      case 3: return <PolicyDetails />;
      case 4: return <PayoutDetails />;
      default: return <ReviewAndDeclaration />;
    }
  };


  const updateUrlStep = (index) => {
    if( index===0 ) {
      setSearchParams({});
    } else {
      setSearchParams({ step: STEP_KEYS[index] });
    }
    window.scrollTo(0, 0);
  };

  const nextStep = () => {
    if (currentStep < steps.length - 1) updateUrlStep(currentStep + 1);
  };

  const prevStep = () => {
    if (currentStep > 0) updateUrlStep(currentStep - 1);
  };

  const skipFunc = () => {
    nextStep();
  };

  // Progress (1-based for UI)
  const totalSteps = steps.length;
  const stepForUi = currentStep + 1;
  const pct = Math.round((stepForUi / totalSteps) * 100);

 
  return (
    <div className="container py-5">
      {/* Header */}
      <div className="text-center mb-5">
        <h1 className="h4 mb-1">
          <span className="fw-semibold text-success">Claim</span>Wise
        </h1>
        <p className="text-muted tracking-widest">Policyholder Registration Portal </p>
      </div>

      {/* Progress bar */}
      <div className=" mb-4">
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
      <div className="d-flex justify-content-between mb-5 px-5 overflow-auto">
        {steps.map((label, index) => (
          <div 
            key={index}
            className={`pe-4 ${index === currentStep ? "text-dark fw-semibold" : "text-muted fw-light"}`}
            style={{ cursor: index <= currentStep ? "pointer" : "default", whiteSpace: 'nowrap' }}
            onClick={() => index <= currentStep && setCurrentStep(index)}
          >
            {label}
          </div>
        ))}
      </div>

      {/* Content */}
      <div className="row justify-content-center">
        <div className="col-lg-10">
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
              <button className="btn btn-outline-secondary" style={{borderRadius: "3px", width: "100px"}}
                onClick={prevStep} disabled={currentStep === 0}
              > Previous </button>
            ) : (
              <span />
            )}

            {currentStep === 3 && (
              <button onClick={skipFunc} className="btn btn-link" style={{letterSpacing: "-1px"}}> Skip for now </button>
            )}

            {currentStep === steps.length - 1 ? (
              <button className="btn btn-success " style={{borderRadius: "3px", width: "100px"}}
                onClick={methods.handleSubmit(onFinalSubmit)}
              > Submit </button>
            ) : (
              <button className="btn btn-primary" style={{borderRadius: "3px", width: "100px"}} onClick={nextStep}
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
