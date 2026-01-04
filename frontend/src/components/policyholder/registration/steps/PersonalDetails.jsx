
import { useFormContext } from "react-hook-form";

const PersonalDetails = () => {
  const { register, watch, setValue, clearErrors, formState: { errors } } = useFormContext();

  const idType = watch("kyc.idType");

  const patterns = {
    aadhaar: /^\d{12}$/,
    pan: /^[A-Z]{5}[0-9]{4}[A-Z]$/,
    passport: /^[A-Z]{1}[0-9]{7}$/,
  };

  const SectionHeading = ({ title }) => (
    <h5 className="fw-light mt-5 mb-3" style={{ letterSpacing: "-0.5px", color: "#111827" }}>
      {title}
    </h5>
  );

  
  const labelStyle = { 
    fontSize: '0.7rem', 
    fontWeight: '600', 
    color: '#6b7280', 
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

  const errorTextStyle = {
    fontSize: '0.75rem',
    color: '#dc3545',
    marginTop: '4px',
    display: 'block'
  };

  // Helper to render error message
  const ErrorMessage = ({ error }) => {
    if (!error) return null;
    return <span style={errorTextStyle}>{error.message || "Invalid field"}</span>;
  };

  const getIdNumberValidation = () => {
    if (idType === "aadhaar") return { pattern: { value: patterns.aadhaar, message: "12-digit Aadhaar required" } };
    if (idType === "pan") return { pattern: { value: patterns.pan, message: "Valid PAN (ABCDE1234F) required" } };
    if (idType === "passport") return { pattern: { value: patterns.passport, message: "Valid Passport (A1234567) required" } };
    return { validate: (val) => idType ? true : "Select ID Type first" };
  };

  const handleIdTypeChange = (e) => {
    const value = e.target.value;
    setValue("kyc.idType", value, { shouldValidate: false, shouldDirty: true });
    clearErrors("kyc.idNumber");
  };

  return (
    <div className="py-5" style={{ maxWdth: "1000px", fontFamily: "Inter, sans-serif" }}>
      
      <div className="mb-5 text-center">
        <h2 className="fw-light m-0" style={{ letterSpacing: "-1px" }}>Personal Details</h2>
        <p className="text-muted small">Update your primary information and identity documents.</p>
      </div>

      <form noValidate>
        {/* Identity Section */}
        <SectionHeading title="Identity" />
        <div className="row g-5 mb-4">
          <div className="col-12 col-md-4">
            <label style={labelStyle}>First Name</label>
            <input
              type="text"
              style={getInputStyle(errors.personal?.name?.firstName)}
              className="form-control"
              {...register("personal.name.firstName", { required: "First name is required" })}
            />
            <ErrorMessage error={errors.personal?.name?.firstName} />
          </div>

          <div className="col-12 col-md-4">
            <label style={labelStyle}>Middle Name</label>
            <input 
              type="text" 
              className="form-control" 
              style={getInputStyle(null)} 
              {...register("personal.name.middleName")} 
            />
          </div>

          <div className="col-12 col-md-4">
            <label style={labelStyle}>Last Name</label>
            <input
              type="text"
              style={getInputStyle(errors.personal?.name?.lastName)}
              className="form-control"
              {...register("personal.name.lastName", { required: "Last name is required" })}
            />
            <ErrorMessage error={errors.personal?.name?.lastName} />
          </div>
        </div>

        <div className="row g-5 mb-4">
          <div className="col-12 col-md-4">
            <label style={labelStyle}>Date of Birth</label>
            <input 
              type="date" 
              style={getInputStyle(errors.personal?.dateOfBirth)}
              className="form-control" 
              {...register("personal.dateOfBirth", { required: "DOB is required" })} 
            />
            <ErrorMessage error={errors.personal?.dateOfBirth} />
          </div>
          <div className="col-12 col-md-4">
            <label style={labelStyle}>Gender</label>
            <select 
              className="form-select" 
              style={getInputStyle(errors.personal?.gender)}
              {...register("personal.gender", { required: "Please select gender" })}
            >
              <option value="">Select</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
            <ErrorMessage error={errors.personal?.gender} />
          </div>
          <div className="col-12 col-md-4">
            <label style={labelStyle}>Mobile Number</label>
            <input 
              type="tel" 
              style={getInputStyle(errors.personal?.mobileNo)}
              className="form-control" 
              {...register("personal.mobileNo", { 
                required: "Mobile number required",
                pattern: { value: /^\d{10}$/, message: "Enter a valid 10-digit number" }
              })} 
            />
            <ErrorMessage error={errors.personal?.mobileNo} />
          </div>
        </div>

        {/* Address Section */}
        <SectionHeading title="Communication Address" />
        <div className="row g-5 mb-4">
          <div className="col-12 col-md-6">
            <label style={labelStyle}>Street Address</label>
            <input 
              type="text" 
              style={getInputStyle(errors.personal?.address?.street)}
              className="form-control" 
              {...register("personal.address.street", { required: "Address is required" })} 
            />
            <ErrorMessage error={errors.personal?.address?.street} />
          </div>
          <div className="col-12 col-md-3">
            <label style={labelStyle}>City</label>
            <input 
              type="text" 
              style={getInputStyle(errors.personal?.address?.city)}
              className="form-control" 
              {...register("personal.address.city", { required: "City is required" })} 
            />
            <ErrorMessage error={errors.personal?.address?.city} />
          </div>
          <div className="col-12 col-md-3">
            <label style={labelStyle}>ZIP Code</label>
            <input 
              type="text" 
              style={getInputStyle(errors.personal?.address?.zipCode)}
              className="form-control" 
              {...register("personal.address.zipCode", { required: "ZIP is required" })} 
            />
            <ErrorMessage error={errors.personal?.address?.zipCode} />
          </div>
        </div>

        {/* KYC Section */}
        <SectionHeading title="KYC Verification" />
        <div className="row g-5 align-items-end mb-5">
          <div className="col-12 col-md-4">
            <label style={labelStyle}>ID Type</label>
            <select 
              className="form-select" 
              style={getInputStyle(errors.kyc?.idType)} 
              {...register("kyc.idType", { required: "Select ID type", onChange: handleIdTypeChange })}
            >
              <option value="">Select ID</option>
              <option value="aadhaar">Aadhaar</option>
              <option value="pan">PAN</option>
              <option value="passport">Passport</option>
            </select>
            <ErrorMessage error={errors.kyc?.idType} />
          </div>
          <div className="col-12 col-md-4">
            <label style={labelStyle}>ID Number</label>
            <input
              type="text"
              className="form-control"
              style={getInputStyle(errors.kyc?.idNumber)}
              {...register("kyc.idNumber", { required: "ID number is required", ...getIdNumberValidation() })}
            />
            <ErrorMessage error={errors.kyc?.idNumber} />
          </div>
          <div className="col-12 col-md-4">
            <label style={labelStyle}>Full Name as per ID</label>
            <input 
              type="text" 
              className="form-control" 
              style={getInputStyle(errors.kyc?.fullNameAsPerId)} 
              {...register("kyc.fullNameAsPerId", { required: "Full name as per ID is required" })} 
            />
            <ErrorMessage error={errors.kyc?.fullNameAsPerId} />
          </div>
        </div>
      </form>
    </div>
  );
};

export default PersonalDetails;