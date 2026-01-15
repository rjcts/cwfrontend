
import { useFormContext } from "react-hook-form";
import { useState } from "react";

const PersonalDetails = () => {
  const { register, watch, setValue, clearErrors, formState: { errors } } = useFormContext();

  const idType = watch("personal.kyc.idType");
  const photoUrl = watch("personal.photo");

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
    return {
      required: "ID number is required",
      validate: (value) => {
        const currentIdType = watch("personal.kyc.idType");
        
        if (!currentIdType) {
          return "Select ID Type first";
        }
        
        if (!value) {
          return "ID number is required";
        }
        
        if (currentIdType === "aadhaar" && !patterns.aadhaar.test(value)) {
          return "12-digit Aadhaar required";
        }
        
        if (currentIdType === "pan" && !patterns.pan.test(value)) {
          return "Valid PAN (ABCDE1234F) required";
        }
        
        if (currentIdType === "passport" && !patterns.passport.test(value)) {
          return "Valid Passport (A1234567) required";
        }
        
        return true;
      }
    };
  };

  const handleIdTypeChange = (e) => {
    const value = e.target.value;
    setValue("personal.kyc.idType", value, { shouldValidate: true, shouldDirty: true });
    setValue("personal.kyc.idNumber", "", { shouldValidate: false, shouldDirty: true });
    clearErrors("personal.kyc.idNumber");
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setValue("personal.photo", reader.result, { shouldDirty: true, shouldValidate: false });
        clearErrors("personal.photo");
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="py-5" style={{ maxWdth: "1000px", fontFamily: "Inter, sans-serif" }}>
      <style>{placeholderStyle}</style>
      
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
              placeholder="Enter first name"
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
              placeholder="Enter middle name (optional)" 
              {...register("personal.name.middleName")} 
            />
          </div>

          <div className="col-12 col-md-4">
            <label style={labelStyle}>Last Name</label>
            <input
              type="text"
              style={getInputStyle(errors.personal?.name?.lastName)}
              className="form-control"
              placeholder="Enter last name"
              {...register("personal.name.lastName", { required: "Last name is required" })}
            />
            <ErrorMessage error={errors.personal?.name?.lastName} />
          </div>
        </div>

        {/* Photo Section */}
        <SectionHeading title="Profile Photo" />
        <div className="row g-5 mb-4">
          <div className="col-12 col-md-4">
            <label style={labelStyle}>Preview</label>
            <div 
              className="border rounded-3 d-flex align-items-center justify-content-center" 
              style={{ 
                height: '250px', 
                backgroundColor: '#f9fafb',
                overflow: 'hidden'
              }}
            >
              {photoUrl ? (
                <img 
                  src={photoUrl} 
                  alt="Profile Preview" 
                  style={{ 
                    maxWidth: '100%', 
                    maxHeight: '100%', 
                    objectFit: 'cover',
                    borderRadius: '8px'
                  }}
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.parentElement.innerHTML = '<span class="text-muted small">Invalid image</span>';
                  }}
                />
              ) : (
                <span className="text-muted small">No photo selected</span>
              )}
            </div>
          </div>

          <div className="col-12 col-md-8">
            <label style={labelStyle}>Photo URL</label>
            <input
              type="url"
              className="form-control"
              style={getInputStyle(errors.personal?.photo)}
              placeholder="https://example.com/photo.jpg"
              {...register("personal.photo", { 
                validate: (value) => {
                  if (!value) return true; // Allow empty (optional field)
                  // If it starts with data:, it's a base64 image from file upload
                  if (value.startsWith('data:image/')) return true;
                  // Otherwise validate as URL
                  return /^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i.test(value) || "Enter a valid image URL";
                }
              })}
            />
            <ErrorMessage error={errors.personal?.photo} />

            <div className="text-center my-3">
              <div className="fw-bold text-muted" style={{ fontSize: '0.9rem' }}>OR</div>
            </div>

            <label style={labelStyle}>Upload Photo</label>
            <div className="position-relative">
              <input
                type="file"
                id="photoUpload"
                className="position-absolute"
                style={{ opacity: 0, width: 0, height: 0 }}
                accept="image/*"
                onChange={handlePhotoUpload}
              />
              <label
                htmlFor="photoUpload"
                className="btn btn-outline-primary w-100"
                style={{
                  cursor: 'pointer',
                  padding: '10px',
                  fontSize: '0.9rem',
                  fontWeight: '500',
                  borderRadius: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M.5 9.9a.5.5 0 0 1 .5.5v2.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2.5a.5.5 0 0 1 1 0v2.5a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v-2.5a.5.5 0 0 1 .5-.5z"/>
                  <path d="M7.646 1.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1-.708.708L8.5 2.707V11.5a.5.5 0 0 1-1 0V2.707L5.354 4.854a.5.5 0 1 1-.708-.708l3-3z"/>
                </svg>
                Choose File
              </label>
            </div>
            <small className="text-muted d-block mt-2" style={{ fontSize: '0.7rem' }}>
              Accepted formats: JPG, PNG, GIF, WebP
            </small>
          </div>
        </div>

        <div className="row g-5 mb-4">
          <div className="col-12 col-md-4">
            <label style={labelStyle}>Date of Birth</label>
            <input 
              type="date" 
              style={getInputStyle(errors.personal?.dateOfBirth)}
              className="form-control"
              placeholder="YYYY-MM-DD" 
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
              <option value="">Select gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
            <ErrorMessage error={errors.personal?.gender} />
          </div>
          <div className="col-12 col-md-4">
            <label style={labelStyle}>Marital Status</label>
            <select 
              className="form-select" 
              style={getInputStyle(errors.personal?.maritalStatus)}
              {...register("personal.maritalStatus", { required: "Please select marital status" })}
            >
              <option value="">Select marital status</option>
              <option value="single">Single</option>
              <option value="married">Married</option>
              <option value="divorced">Divorced</option>
              <option value="widowed">Widowed</option>
            </select>
            <ErrorMessage error={errors.personal?.maritalStatus} />
          </div>
        </div>

        <div className="row g-5 mb-4">
          <div className="col-12 col-md-6">
            <label style={labelStyle}>Mobile Number</label>
            <input 
              type="tel" 
              style={getInputStyle(errors.personal?.mobileNo)}
              className="form-control"
              placeholder="10-digit mobile number" 
              {...register("personal.mobileNo", { 
                required: "Mobile number required",
                pattern: { value: /^\d{10}$/, message: "Enter a valid 10-digit number" }
              })} 
            />
            <ErrorMessage error={errors.personal?.mobileNo} />
          </div>
          <div className="col-12 col-md-6">
            <label style={labelStyle}>Alternate Mobile Number</label>
            <input 
              type="tel" 
              style={getInputStyle(errors.personal?.altMobileNo)}
              className="form-control" 
              placeholder="10-digit alternate number (optional)"
              {...register("personal.altMobileNo", { 
                pattern: { value: /^\d{10}$/, message: "Enter a valid 10-digit number" },
                validate: (value) => {
                  if (!value) return true; // Allow empty (optional field)
                  const mobileNo = watch("personal.mobileNo");
                  return value !== mobileNo || "Alternate mobile number must be different from primary mobile number";
                }
              })} 
            />
            <ErrorMessage error={errors.personal?.altMobileNo} />
          </div>
        </div>

        {/* Address Section */}
        <SectionHeading title="Communication Address" />
        <div className="row g-5 mb-4">
          <div className="col-12 col-md-4">
            <label style={labelStyle}>Room/Flat/Building No.</label>
            <input 
              type="text" 
              style={getInputStyle(errors.personal?.address?.roomNo)}
              className="form-control"
              placeholder="Flat 402, Block B" 
              {...register("personal.address.roomNo", { required: "Room/Flat number is required" })} 
            />
            <ErrorMessage error={errors.personal?.address?.roomNo} />
          </div>
          <div className="col-12 col-md-8">
            <label style={labelStyle}>Street Address</label>
            <input 
              type="text" 
              style={getInputStyle(errors.personal?.address?.street)}
              className="form-control"
              placeholder="Street name, area, locality" 
              {...register("personal.address.street", { required: "Street address is required" })} 
            />
            <ErrorMessage error={errors.personal?.address?.street} />
          </div>
        </div>

        <div className="row g-5 mb-4">
          <div className="col-12 col-md-4">
            <label style={labelStyle}>City</label>
            <input 
              type="text" 
              style={getInputStyle(errors.personal?.address?.city)}
              className="form-control"
              placeholder="Enter city" 
              {...register("personal.address.city", { required: "City is required" })} 
            />
            <ErrorMessage error={errors.personal?.address?.city} />
          </div>
          <div className="col-12 col-md-4">
            <label style={labelStyle}>State</label>
            <input 
              type="text" 
              style={getInputStyle(errors.personal?.address?.state)}
              className="form-control"
              placeholder="Enter state" 
              {...register("personal.address.state", { required: "State is required" })} 
            />
            <ErrorMessage error={errors.personal?.address?.state} />
          </div>
          <div className="col-12 col-md-4">
            <label style={labelStyle}>ZIP Code</label>
            <input 
              type="text" 
              style={getInputStyle(errors.personal?.address?.zipCode)}
              className="form-control"
              placeholder="6-digit PIN code" 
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
              style={getInputStyle(errors.personal?.kyc?.idType)} 
              {...register("personal.kyc.idType", { required: "Select ID type", onChange: handleIdTypeChange })}
            >
              <option value="">Select ID type</option>
              <option value="aadhaar">Aadhaar</option>
              <option value="pan">PAN</option>
              <option value="passport">Passport</option>
            </select>
            <ErrorMessage error={errors.personal?.kyc?.idType} />
          </div>
          <div className="col-12 col-md-4">
            <label style={labelStyle}>ID Number</label>
            <input
              type="text"
              className="form-control"
              style={getInputStyle(errors.personal?.kyc?.idNumber)}
              placeholder="Enter ID number"
              {...register("personal.kyc.idNumber", { required: "ID number is required", ...getIdNumberValidation() })}
            />
            <ErrorMessage error={errors.personal?.kyc?.idNumber} />
          </div>
          <div className="col-12 col-md-4">
            <label style={labelStyle}>Full Name as per ID</label>
            <input 
              type="text" 
              className="form-control" 
              style={getInputStyle(errors.personal?.kyc?.fullNameAsPerId)}
              placeholder="Full name as per ID" 
              {...register("personal.kyc.fullNameAsPerId", { required: "Full name as per ID is required" })} 
            />
            <ErrorMessage error={errors.personal?.kyc?.fullNameAsPerId} />
          </div>
        </div>
      </form>
    </div>
  );
};

export default PersonalDetails;