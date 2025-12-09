
import { useFormContext } from "react-hook-form";

const KycVerification = () => {
  const {
    register,
    watch,
    trigger,
    setValue,
    clearErrors,
    formState: { errors },
  } = useFormContext();

  const idType = watch("kyc.idType");

  const patterns = {
    aadhaar: /^\d{12}$/,                       
    pan: /^[A-Z]{5}[0-9]{4}[A-Z]$/,            
    passport: /^[A-Z]{1}[0-9]{7}$/,            
  };

  const getIdNumberValidation = () => {
    if (idType === "aadhaar") {
      return {
        pattern: {
          value: patterns.aadhaar,
          message: "Enter a valid 12-digit Aadhaar number",
        },
      };
    }
    if (idType === "pan") {
      return {
        pattern: {
          value: patterns.pan,
          message: "Enter a valid PAN (e.g., ABCDE1234F)",
        },
      };
    }
    if (idType === "passport") {
      return {
        pattern: {
          value: patterns.passport,
          message: "Enter a valid Passport (e.g., A1234567)",
        },
      };
    }
    
    return {
      validate: (val) =>
        idType ? true : "Please select ID Type before entering ID Number",
    };
  };

  
  const handleIdTypeChange = async (e) => {
    const value = e.target.value;
    setValue("kyc.idType", value, { shouldValidate: false, shouldDirty: true });
    clearErrors("kyc.idNumber");
  };

  return (
    <section className="py-4">
      <h1 className="h5 fw-semibold mb-3 text-center">KYC Verification</h1>

      <form className="mx-auto" style={{ maxWidth: "900px" }} noValidate>
        <div className="row g-3">
          {/* ID Type */}
          <div className="col-12 col-md-4">
            <label htmlFor="idType" className="form-label">ID Type</label>
            <select
              id="idType"
              className={`form-select ${errors.kyc?.idType ? "is-invalid" : ""}`}
              {...register("kyc.idType", {
                validate: (val) => (val ? true : "Please select an ID Type"),
                onBlur: async () => { await trigger("kyc.idType"); },
                onChange: handleIdTypeChange,
              })}
            >
              <option value="">Select</option>
              <option value="aadhaar">Aadhaar</option>
              <option value="pan">PAN</option>
              <option value="passport">Passport</option>
            </select>
            <div className="invalid-feedback">
              {errors.kyc?.idType?.message}
            </div>
          </div>

          {/* ID Number (dynamic validation based on ID Type) */}
          <div className="col-12 col-md-4">
            <label htmlFor="idNumber" className="form-label">ID Number</label>
            <input
              type="text"
              id="idNumber"
              className={`form-control ${errors.kyc?.idNumber ? "is-invalid" : ""}`}
              {...register("kyc.idNumber", {
                required: "ID Number is required",
                ...getIdNumberValidation(),
                onBlur: async () => { await trigger("kyc.idNumber"); },
              })}
            />
            <div className="invalid-feedback">
              {errors.kyc?.idNumber?.message}
            </div>
          </div>

          {/* Full Name as per ID */}
          <div className="col-12 col-md-4">
            <label htmlFor="fullNameAsPerId" className="form-label">Full Name (as per ID)</label>
            <input
              type="text"
              id="fullNameAsPerId"
              className={`form-control ${errors.kyc?.fullNameAsPerId ? "is-invalid" : ""}`}
              {...register("kyc.fullNameAsPerId", {
                required: "Full name is required as per ID",
                minLength: { value: 2, message: "Name must be at least 2 characters" },
                onBlur: async () => { await trigger("kyc.fullNameAsPerId"); },
              })}
            />
            <div className="invalid-feedback">
              {errors.kyc?.fullNameAsPerId?.message}
            </div>
          </div>
        </div>
      </form>
    </section>
  );
};

export default KycVerification;
