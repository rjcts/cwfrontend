import React from "react";
import { useFormContext } from "react-hook-form";

// --- SHARED STYLING TOKENS ---
const labelStyle = {
  fontSize: '0.7rem',
  fontWeight: '600',
  color: '#111827',
  textTransform: 'uppercase',
  letterSpacing: '0.025em',
  marginBottom: '4px',
  display: 'block'
};

const getInputStyle = (error) => ({
  padding: '10px 0',
  borderTop: '0',
  borderLeft: '0',
  borderRight: '0',
  borderRadius: '0',
  fontSize: '0.95rem',
  boxShadow: 'none',
  borderBottom: error ? '2px solid #dc3545' : '1px solid #e5e7eb',
  backgroundColor: 'transparent',
  transition: 'border-color 0.2s ease',
  outline: 'none'
});

const placeholderStyle = `
  ::placeholder {
    color: #9ca3af !important;
    opacity: 1;
  }
  :-ms-input-placeholder {
    color: #9ca3af !important;
  }
  ::-ms-input-placeholder {
    color: #9ca3af !important;
  }
`;

const ErrorMessage = ({ error }) => {
  if (!error) return null;
  return (
    <span style={{ fontSize: '0.75rem', color: '#dc3545', marginTop: '4px', display: 'block' }}>
      {error.message}
    </span>
  );
};

const PayoutDetails = () => {
  const {
    register,
    trigger,
    formState: { errors },
  } = useFormContext();

  return (
    <div className="py-5" style={{ maxWidth: "1000px", margin: "0 auto", fontFamily: "'Inter', sans-serif" }}>
      <style>{placeholderStyle}</style>
      
      {/* Header Section */}
      <div className="mb-5 px-3 text-center">
        <h2 className="fw-light m-0" style={{ letterSpacing: "-1px" }}>Bank & Payout Information</h2>
        <p className="text-muted small">Manage your disbursement account and banking preferences.</p>
      </div>

      <form className="px-3" noValidate>
        
        {/* Section: Account Details */}
        <div className="mb-4 mt-5">
           <h5 className="fw-light m-0 pb-3 border-bottom" style={{ letterSpacing: "-0.5px", color: "#111827" }}>
            Account Verification
          </h5>
        </div>

        <div className="row g-5">
          {/* Account Holder Name */}
          <div className="col-12 col-md-6">
            <label style={labelStyle}>Account Holder Name</label>
            <input
              type="text"
              className="form-control"
              style={getInputStyle(errors.payout?.accountHolderName)}
              placeholder="Full name as per bank records"
              {...register("payout.accountHolderName", {
                required: "Account holder name is required",
                minLength: { value: 2, message: "Name must be at least 2 characters" },
                onBlur: async () => { await trigger("payout.accountHolderName"); },
              })}
            />
            <ErrorMessage error={errors.payout?.accountHolderName} />
          </div>

          {/* Bank Account Number */}
          <div className="col-12 col-md-6">
            <label style={labelStyle}>Bank Account Number</label>
            <input
              type="text"
              className="form-control"
              style={getInputStyle(errors.payout?.accountNumber)}
              placeholder="Enter 9–18 digit number"
              {...register("payout.accountNumber", {
                required: "Account number is required",
                pattern: {
                  value: /^\d{9,18}$/,
                  message: "Enter a valid account number (9–18 digits)",
                },
                onBlur: async () => { await trigger("payout.accountNumber"); },
              })}
            />
            <ErrorMessage error={errors.payout?.accountNumber} />
          </div>
        </div>

        {/* Section: Bank Location */}
        <div className="row g-5 mt-4 align-items-end">
          {/* Bank Name */}
          <div className="col-12 col-md-6">
            <label style={labelStyle}>Bank Name</label>
            <input
              type="text"
              className="form-control"
              style={getInputStyle(errors.payout?.bankName)}
              placeholder="e.g., HDFC Bank, ICICI Bank"
              {...register("payout.bankName", {
                required: "Bank name is required",
                minLength: { value: 2, message: "Bank name must be at least 2 characters" },
                onBlur: async () => { await trigger("payout.bankName"); },
              })}
            />
            <ErrorMessage error={errors.payout?.bankName} />
          </div>

          {/* IFSC Code */}
          <div className="col-12 col-md-6">
            <label style={labelStyle}>IFSC Code</label>
            <input
              type="text"
              className="form-control"
              style={getInputStyle(errors.payout?.ifscCode)}
              placeholder="e.g., HDFC0001234"
              {...register("payout.ifscCode", {
                required: "IFSC code is required",
                pattern: {
                  value: /^[A-Z]{4}0[A-Z0-9]{6}$/,
                  message: "Enter a valid IFSC (e.g., HDFC0001234)",
                },
                onBlur: async () => { await trigger("payout.ifscCode"); },
              })}
            />
            <ErrorMessage error={errors.payout?.ifscCode} />
          </div>
        </div>

        {/* Row: Branch Name */}
        <div className="row g-5 mt-4">
          <div className="col-12">
            <label style={labelStyle}>Bank Branch Name</label>
            <input
              type="text"
              className="form-control"
              style={getInputStyle(errors.payout?.branchName)}
              placeholder="Enter locality or branch city"
              {...register("payout.branchName", {
                required: "Branch name is required",
                minLength: { value: 2, message: "Branch name must be at least 2 characters" },
                onBlur: async () => { await trigger("payout.branchName"); },
              })}
            />
            <ErrorMessage error={errors.payout?.branchName} />
          </div>
        </div>
      </form>

      <style>{`
        input::placeholder {
          color: #d1d5db;
          font-size: 0.85rem;
          font-weight: 300;
        }
        input:focus {
          border-bottom-color: #000 !important;
        }
      `}</style>
    </div>
  );
};

export default PayoutDetails;