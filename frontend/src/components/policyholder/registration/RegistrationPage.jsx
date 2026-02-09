
import { useForm, FormProvider } from "react-hook-form";
import {useNavigate, useSearchParams} from 'react-router-dom';
import toast from "react-hot-toast";

import AccountSetup from "./steps/AccountSetup.jsx";
import PersonalDetails from "./steps/PersonalDetails.jsx";
import PolicyDetails from "./steps/PolicyDetails.jsx";
import PayoutDetails from "./steps/PayoutDetails.jsx";
import ReviewAndDeclaration from "./steps/ReviewAndDeclaration.jsx";
import NomineeDetails from "./steps/NomineeDetails.jsx";
import API_ENDPOINTS from "../../../config/apiConfig";


const STEP_KEYS = [
  "account",
  "personalDetails",
  "nomineeDetails",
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
        termsAccepted: false,
      },

      personal: {
        firstName: "",
        middleName: "",
        lastName: "",
        photo: "",
        dateOfBirth: "",
        gender: "",
        martialStatus: "",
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
        martialStatus: "",
        contactNo: "",
        address: { roomNo: "", street: "", city: "", state: "", zipCode: "" },
        bankDetails: { accountHolderName: "", bankName: "", accountNumber: "", ifscCode: "", branchName: "" },
      },
      payoutDetails: {
        accountHolderName: "",
        bankName: "",
        accountNumber: "",
        ifscCode: "",
        branchName: ""
      },
      claims: [],
      registeredPolicies: []
    },
  });

  const steps = [
    "Account Setup",
    "Personal Info",
    "Nominee Details",
    "Policy Details",
    "Payout Details",
    "Review & Declaration",
  ];

  const onFinalSubmit = async (data) => {
    try {
      // Build the request payload matching backend structure
      const requestPayload = {
        emailId: data.account.emailId,
        password: data.account.password,
        termsAccepted: data.account.termsAccepted,
        personal: {
          firstName: data.personal.firstName,
          middleName: data.personal.middleName || "",
          lastName: data.personal.lastName,
          photo: data.personal.photo || "",
          dateOfBirth: data.personal.dateOfBirth,
          gender: data.personal.gender,
          martialStatus: data.personal.martialStatus,
          mobileNo: data.personal.mobileNo,
          altMobileNo: data.personal.altMobileNo || "",
          address: data.personal.address,
          kyc: data.personal.kyc
        },
        nominee: {
          name: data.nominee.name,
          relation: data.nominee.relation,
          gender: data.nominee.gender,
          dob: data.nominee.dob,
          martialStatus: data.nominee.martialStatus,
          contactNo: data.nominee.contactNo,
          address: data.nominee.address,
          bankDetails: data.nominee.bankDetails
        },
        payoutDetails: data.payoutDetails,
        registeredPolicies: data.registeredPolicies || [],
        claims: data.claims || []
      };
      
      // Uncomment to send to backend
      const response = await fetch(API_ENDPOINTS.USERS.REGISTER(), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestPayload),
      });

      if (!response.ok) {
        throw new Error(`Registration failed: ${response.statusText}`);
      }

      const newUser = await response.json();
      console.log('User registered successfully! Data:', newUser);
      // console.log(requestPayload )
      toast.success("Registration completed successfully!");
      navigate('/'); 
    } catch (error) {
      console.error("Registration error:", error);
      toast.error( error.message || "Registration failed. Please try again.");
    }
  };

  const pageDisplay = () => {
    switch (currentStep) {
      case 0: return <AccountSetup />;
      case 1: return <PersonalDetails />;
      case 2: return <NomineeDetails />;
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

  // Validation for each step
  const validateCurrentStep = async () => {
    let fieldsToValidate = [];
    
    switch (currentStep) {
      case 0: // Account Setup
        fieldsToValidate = [
          'account.emailId',
          'account.password',
          'account.confirmPassword',
          'account.termsAccepted'
        ];
        break;
        
      case 1: // Personal Details
        fieldsToValidate = [
          'personal.firstName',
          'personal.lastName',
          'personal.dateOfBirth',
          'personal.gender',
          'personal.martialStatus',
          'personal.mobileNo',
          'personal.address.street',
          'personal.address.city',
          'personal.address.state',
          'personal.address.zipCode',
          'personal.kyc.idType',
          'personal.kyc.idNumber',
          'personal.kyc.fullNameAsPerId'
        ];
        break;
        
      case 2: // Nominee Details
        fieldsToValidate = [
          'nominee.name',
          'nominee.relation',
          'nominee.gender',
          'nominee.dob',
          'nominee.martialStatus',
          'nominee.contactNo',
          'nominee.address.street',
          'nominee.address.city',
          'nominee.address.state',
          'nominee.address.zipCode',
          'nominee.bankDetails.accountHolderName',
          'nominee.bankDetails.bankName',
          'nominee.bankDetails.accountNumber',
          'nominee.bankDetails.ifscCode',
          'nominee.bankDetails.branchName'
        ];
        break;
        
      case 3: // Policy Details - OPTIONAL, no validation needed
        return true;
        
      case 4: // Payout Details
        fieldsToValidate = [
          'payoutDetails.accountHolderName',
          'payoutDetails.bankName',
          'payoutDetails.accountNumber',
          'payoutDetails.ifscCode',
          'payoutDetails.branchName'
        ];
        break;
        
      case 5: // Review & Declaration
        fieldsToValidate = ['declaration'];
        break;
        
      default:
        return true;
    }
    
    // Trigger validation for all fields in the current step
    const result = await methods.trigger(fieldsToValidate);
    
    if (!result) {
      // Show error message
      const errors = methods.formState.errors;
      console.log('Validation errors:', errors);
      
      // Scroll to first error
      setTimeout(() => {
        const firstError = document.querySelector('.is-invalid, [style*="border-bottom: 2px solid #dc3545"]');
        if (firstError) {
          firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
          firstError.focus();
        }
      }, 100);
      
      return false;
    }
    
    return true;
  };

  const nextStep = async () => {
    // Validate current step before proceeding
    const isValid = await validateCurrentStep();
    
    if (!isValid) {
      // Show toast error message
      toast.error('Please fill in all required fields correctly before proceeding.', {
        duration: 4000,
        position: 'top-center',
      });
      return;
    }
    
    if (currentStep < steps.length - 1) updateUrlStep(currentStep + 1);
  };

  const prevStep = () => {
    if (currentStep > 0) updateUrlStep(currentStep - 1);
  };

  const skipFunc = () => {
    // Set registeredPolicies to empty array when skipping policy registration
    if (currentStep === 3) {
      methods.setValue("registeredPolicies", []);
    }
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
            onClick={() => index <= currentStep && updateUrlStep(index)}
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
