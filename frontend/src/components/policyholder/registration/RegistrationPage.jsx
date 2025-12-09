
import React, { useState } from "react";
import { useForm, FormProvider } from "react-hook-form";

import AccountSetup from "./steps/AccountSetup.jsx";
import PersonalDetails from "./steps/PersonalDetails.jsx";
import KycVerification from "./steps/KYCVerification.jsx";
import PolicyDetails from "./steps/PolicyDetails.jsx";
import PayoutDetails from "./steps/PayoutDetails.jsx";
import ReviewAndDeclaration from "./steps/ReviewAndDeclaration.jsx";

const RegistrationPage = () => {
  const [currentStep, setCurrentStep] = useState(0);

  const methods = useForm({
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
        nomineeDetails: { name: "", relation: "", contactNo: "" },
      },
      kyc: {
        idType: "",
        idNumber: "",
        fullNameAsPerId: "",
      },
      policy: [
        {
          policyNumber: "",
          policyType: "",
          coverageAmount: "",
          waitingPeriod: "",
          premium: "",
          startDate: "",
          endDate: "",
        },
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
  };

  function pageDisplay() {
    if (currentStep === 0) return <AccountSetup />;
    else if (currentStep === 1) return <PersonalDetails />;
    else if (currentStep === 2) return <KycVerification />;
    else if (currentStep === 3) return <PolicyDetails />;
    else if (currentStep === 4) return <PayoutDetails />;
    else return <ReviewAndDeclaration />;
  }

  function nextStep() {
    const allData = methods.getValues();
    console.log("FORM DATA ON NEXT:", allData);
    window.scrollTo(0, 0);
    if (currentStep < steps.length - 1) setCurrentStep(currentStep + 1);
  }

  function prevStep() {
    window.scrollTo(0, 0);
    if (currentStep > 0) setCurrentStep(currentStep - 1);
  }

  function skipFunc() {
    window.scrollTo(0, 0);
    if (currentStep < steps.length - 1) setCurrentStep(currentStep + 1);
  }

  return (
    <div className="flex flex-col py-10 items-center justify-center">
      <div className="w-full pb-10 flex items-center flex-col justify-center">
        <h1 className="text-2xl">
          <span className="font-semibold text-green-700">Claim</span>Wise
        </h1>
        <p className="text-gray-500">Claims processing system</p>
      </div>

      <ul className="steps w-2/3">
        {steps.map((step, index) => (
          <li
            key={index}
            className={`step text-sm ${
              index <= currentStep ? "step-neutral" : ""
            } ${index === currentStep && "font-semibold"}`}
          >
            {step}
          </li>
        ))}
      </ul>

      <div className="w-1/2 min-h-[50vh] flex py-5 overflow-y-auto">
        <FormProvider {...methods}>{pageDisplay()}</FormProvider>
      </div>

      <div className="flex justify-between w-2/3 mt-10">
        {currentStep !== 0 ? (
          <button
            className="btn btn-neutral"
            onClick={prevStep}
            disabled={currentStep === 0}
          >
            Previous
          </button>
        ) : (
          <button></button>
        )}

        {currentStep === 3 && (
          <button onClick={skipFunc} className="btn btn-ghost">
            Skip for now
          </button>
        )}

        {currentStep === steps.length - 1 ? (
          <button
            className="btn btn-secondary"
            onClick={methods.handleSubmit(onFinalSubmit)}
          >
            Submit
          </button>
        ) : (
          <button
            className="btn btn-neutral"
            onClick={nextStep}
            disabled={currentStep === steps.length - 1}
          >
            Next
          </button>
        )}
      </div>
    </div>
  );
};

export default RegistrationPage;
