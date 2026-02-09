import React, { useMemo } from "react";
import { useFormContext } from "react-hook-form";

// --- UPDATED ACTION STYLE ---
const actionButtonStyle = {
  fontSize: '0.65rem',
  fontWeight: '700',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  color: '#2563eb', // Professional Blue
  backgroundColor: '#eff6ff', // Very light blue background
  padding: '4px 10px',
  borderRadius: '4px',
  border: 'none',
  cursor: 'pointer',
  transition: 'all 0.2s ease',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '4px'
};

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
  transition: 'border-color 0.2s ease'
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

const SectionHeading = ({ title, actionLabel, onAction }) => (
  <div className="d-flex justify-content-between align-items-end mt-5 mb-3">
    <h5 className="fw-light m-0" style={{ letterSpacing: "-0.5px", color: "#111827" }}>
      {title}
    </h5>
    {actionLabel && (
      <button type="button" onClick={onAction} style={actionButtonStyle}>
        {actionLabel}
      </button>
    )}
  </div>
);

const ErrorMessage = ({ error }) => {
  if (!error) return null;
  return <span style={{ fontSize: '0.75rem', color: '#dc3545', marginTop: '4px', display: 'block' }}>{error.message}</span>;
};


const NomineeDetails = () => {
  const { register, formState: { errors }, trigger, getValues, setValue } = useFormContext();

  const formatPersonalAddress = (address) => {
    if (!address) return { roomNo: "", street: "", city: "", state: "", zipCode: "" };
    return {
      roomNo: address.roomNo || "",
      street: address.street || "",
      city: address.city || "",
      state: address.state || "",
      zipCode: address.zipCode || ""
    };
  };

  const hasPersonalAddress = useMemo(() => {
    const addr = getValues("personal.address");
    return addr && (addr.street || addr.city);
  }, [getValues]);

  const copyAddressToNominee = async () => {
    const personalAddr = getValues("personal.address");
    const formattedAddr = formatPersonalAddress(personalAddr);
    setValue("nominee.address", formattedAddr, { shouldDirty: true, shouldTouch: true, shouldValidate: true });
    await trigger("nominee.address");
  };

  return (
    <div className="py-5" style={{ maxWidth: "1000px", margin: "0 auto", fontFamily: "Inter, sans-serif" }}>
      <style>{placeholderStyle}</style>

      <div className="mb-5 px-3 text-center">
        <h2 className="fw-light m-0" style={{ letterSpacing: "-1px" }}>Nominee Details</h2>
        <p className="text-muted small">Update designation for account succession.</p>
      </div>

      <form noValidate className="px-3">
        {/* Nominee Identity Section */}
        <SectionHeading title="Primary Nominee" />
        <div className="row g-5 mb-4">
          <div className="col-12 col-md-4">
            <label style={labelStyle}>Full Name</label>
            <input className="form-control" style={getInputStyle(errors.nominee?.name)} placeholder="Enter nominee's full name" {...register("nominee.name", { required: "Required" })} />
            <ErrorMessage error={errors.nominee?.name} />
          </div>
          <div className="col-12 col-md-4">
            <label style={labelStyle}>Relation</label>
            <select className="form-select" style={getInputStyle(errors.nominee?.relation)} {...register("nominee.relation", { required: "Required" })}>
              <option value="">Select relation</option>
              <option value="MOTHER">Mother</option>
              <option value="FATHER">Father</option>
              <option value="SPOUSE">Spouse</option>
              <option value="SON">Son</option>
              <option value="DAUGHTER">Daughter</option>
              <option value="SIBLING">Sibling</option>
              <option value="GRANDPARENT">Grandparent</option>
              <option value="GRANDCHILD">Grandchild</option>
              <option value="OTHER">Other</option>
            </select>
            <ErrorMessage error={errors.nominee?.relation} />
          </div>
          <div className="col-12 col-md-4">
            <label style={labelStyle}>Contact No</label>
            <input type="tel" className="form-control" style={getInputStyle(errors.nominee?.contactNo)} placeholder="10-digit mobile number" {...register("nominee.contactNo", { required: "Required" })} />
            <ErrorMessage error={errors.nominee?.contactNo} />
          </div>
        </div>

        {/* Nominee Secondary Section */}
        <div className="row g-5 mb-4">
          <div className="col-12 col-md-4">
            <label style={labelStyle}>Date of Birth</label>
            <input type="date" className="form-control" style={getInputStyle(errors.nominee?.dob)} placeholder="YYYY-MM-DD" {...register("nominee.dob", { required: "Required" })} />
            <ErrorMessage error={errors.nominee?.dob} />
          </div>
          <div className="col-12 col-md-4">
            <label style={labelStyle}>Gender</label>
            <select className="form-select" style={getInputStyle(errors.nominee?.gender)} {...register("nominee.gender", { required: "Required" })}>
              <option value="">Select gender</option>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="OTHER">Other</option>
            </select>
            <ErrorMessage error={errors.nominee?.gender} />
          </div>
          <div className="col-12 col-md-4">
            <label style={labelStyle}>Marital Status</label>
            <select className="form-select" style={getInputStyle(errors.nominee?.martialStatus)} {...register("nominee.martialStatus", { required: "Required" })}>
              <option value="">Select status</option>
              <option value="SINGLE">Single</option>
              <option value="MARRIED">Married</option>
              <option value="DIVORCED">Divorced</option>
              <option value="WIDOWED">Widowed</option>
            </select>
            <ErrorMessage error={errors.nominee?.martialStatus} />
          </div>
        </div>

        {/* Address Section */}
        <div className="row g-5 mb-4">
          <div className="col-12">
            <div className="d-flex justify-content-between align-items-center mb-1">
              <label style={labelStyle}>Residential Address</label>
              <button
                type="button"
                onClick={copyAddressToNominee}
                disabled={!hasPersonalAddress}
                style={actionButtonStyle}
              >
                <span>⎘</span> Same as Personal Address
              </button>
            </div>
          </div>
          <div className="col-12 col-md-3">
            <label style={labelStyle}>Room No</label>
            <input 
              className="form-control" 
              style={getInputStyle(errors.nominee?.address?.roomNo)} 
              placeholder="Room number" 
              {...register("nominee.address.roomNo")} 
            />
            <ErrorMessage error={errors.nominee?.address?.roomNo} />
          </div>
          <div className="col-12 col-md-3">
            <label style={labelStyle}>Street</label>
            <input 
              className="form-control" 
              style={getInputStyle(errors.nominee?.address?.street)} 
              placeholder="Street address" 
              {...register("nominee.address.street", { required: "Required" })} 
            />
            <ErrorMessage error={errors.nominee?.address?.street} />
          </div>
          <div className="col-12 col-md-3">
            <label style={labelStyle}>City</label>
            <input 
              className="form-control" 
              style={getInputStyle(errors.nominee?.address?.city)} 
              placeholder="City" 
              {...register("nominee.address.city", { required: "Required" })} 
            />
            <ErrorMessage error={errors.nominee?.address?.city} />
          </div>
          <div className="col-12 col-md-3">
            <label style={labelStyle}>State</label>
            <input 
              className="form-control" 
              style={getInputStyle(errors.nominee?.address?.state)} 
              placeholder="State" 
              {...register("nominee.address.state", { required: "Required" })} 
            />
            <ErrorMessage error={errors.nominee?.address?.state} />
          </div>
          <div className="col-12 col-md-3">
            <label style={labelStyle}>Zip Code</label>
            <input 
              className="form-control" 
              style={getInputStyle(errors.nominee?.address?.zipCode)} 
              placeholder="Zip code" 
              {...register("nominee.address.zipCode", { required: "Required" })} 
            />
            <ErrorMessage error={errors.nominee?.address?.zipCode} />
          </div>
        </div>

        {/* Bank Details Section */}
        <SectionHeading title="Bank Details (For Future Claims)" />
        <div className="row g-5 mb-4">
          <div className="col-12 col-md-6">
            <label style={labelStyle}>Account Holder Name</label>
            <input
              className="form-control"
              style={getInputStyle(errors.nominee?.bankDetails?.accountHolderName)}
              placeholder="Name as per bank account"
              {...register("nominee.bankDetails.accountHolderName", { required: "Required" })}
            />
            <ErrorMessage error={errors.nominee?.bankDetails?.accountHolderName} />
          </div>
          <div className="col-12 col-md-6">
            <label style={labelStyle}>Bank Name</label>
            <input
              className="form-control"
              style={getInputStyle(errors.nominee?.bankDetails?.bankName)}
              placeholder="e.g., HDFC Bank, SBI"
              {...register("nominee.bankDetails.bankName", { required: "Required" })}
            />
            <ErrorMessage error={errors.nominee?.bankDetails?.bankName} />
          </div>
        </div>

        <div className="row g-5 mb-4">
          <div className="col-12 col-md-4">
            <label style={labelStyle}>Account Number</label>
            <input
              type="text"
              className="form-control"
              style={getInputStyle(errors.nominee?.bankDetails?.accountNumber)}
              placeholder="Bank account number"
              {...register("nominee.bankDetails.accountNumber", {
                required: "Required",
                pattern: { value: /^\d{9,18}$/, message: "Enter valid account number (9-18 digits)" }
              })}
            />
            <ErrorMessage error={errors.nominee?.bankDetails?.accountNumber} />
          </div>
          <div className="col-12 col-md-4">
            <label style={labelStyle}>IFSC Code</label>
            <input
              type="text"
              className="form-control"
              style={getInputStyle(errors.nominee?.bankDetails?.ifscCode)}
              placeholder="11-character IFSC code"
              {...register("nominee.bankDetails.ifscCode", {
                required: "Required",
                pattern: { value: /^[A-Z]{4}0[A-Z0-9]{6}$/, message: "Enter valid IFSC code" }
              })}
            />
            <ErrorMessage error={errors.nominee?.bankDetails?.ifscCode} />
          </div>
          <div className="col-12 col-md-4">
            <label style={labelStyle}>Branch Name</label>
            <input
              className="form-control"
              style={getInputStyle(errors.nominee?.bankDetails?.branchName)}
              placeholder="Bank branch location"
              {...register("nominee.bankDetails.branchName", { required: "Required" })}
            />
            <ErrorMessage error={errors.nominee?.bankDetails?.branchName} />
          </div>
        </div>
      </form>


      <style>{`
        button:hover { opacity: 0.8; }
        button:disabled { opacity: 0.5; cursor: not-allowed; }
      `}</style>
    </div>
  );
};

export default NomineeDetails;