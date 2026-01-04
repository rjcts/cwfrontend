import React from "react";
import { useFormContext } from "react-hook-form";
import { FiEye, FiEyeOff } from "react-icons/fi";

// --- SHARED DESIGN TOKENS ---
const reviewLabelStyle = {
  fontSize: '0.65rem',
  fontWeight: '600',
  color: '#9ca3af',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  marginBottom: '2px'
};

const reviewValueStyle = {
  fontSize: '0.95rem',
  color: '#111827',
  fontWeight: '400'
};

const ReviewSection = ({ title, children }) => (
  <div className="mb-5">
    <h5 className="fw-light mb-4 pb-2 border-bottom" style={{ letterSpacing: "-0.5px", color: "#111827" }}>
      {title}
    </h5>
    <div className="row g-4">{children}</div>
  </div>
);

const DataField = ({ label, value, col = "6" }) => (
  <div className={`col-12 col-md-${col}`}>
    <div style={reviewLabelStyle}>{label}</div>
    <div style={reviewValueStyle}>{value || "-"}</div>
  </div>
);

const ReviewAndDeclaration = () => {
  const { getValues, register, formState: { errors } } = useFormContext();
  const data = getValues();
  const [showPassword, setShowPassword] = React.useState(false);

  const fullName = [
    data?.personal?.name?.firstName,
    data?.personal?.name?.middleName,
    data?.personal?.name?.lastName,
  ].filter(Boolean).join(" ") || "-";

  const address = data?.personal?.address;
  const formattedAddress = address 
    ? `${address.roomNo || ''} ${address.street || ''}, ${address.city || ''}, ${address.state || ''} ${address.zipCode || ''}`.trim()
    : "-";

  return (
    <div className="py-5" style={{ maxWidth: "1000px", margin: "0 auto", fontFamily: "'Inter', sans-serif" }}>
      
      <div className="mb-5 px-3 text-center">
        <h2 className="fw-light m-0" style={{ letterSpacing: "-1px" }}>Review & Declaration</h2>
        <p className="text-muted small">Please verify your details carefully before submitting the application.</p>
      </div>

      <div className="px-3">
        {/* Account Details */}
        <ReviewSection title="Account Access">
          <DataField label="Email Address" value={data?.account?.emailId} />
          <div className="col-12 col-md-6">
            <div style={reviewLabelStyle}>Security Password</div>
            <div className="d-flex align-items-center gap-2">
              <span style={reviewValueStyle}>
                {showPassword ? data?.account?.password : "••••••••••••"}
              </span>
              {data?.account?.password && (
                <button
                  type="button"
                  className="btn btn-sm p-0 border-0 shadow-none text-muted"
                  onClick={() => setShowPassword((s) => !s)}
                >
                  {showPassword ? <FiEyeOff size={14} /> : <FiEye size={14} />}
                </button>
              )}
            </div>
          </div>
        </ReviewSection>

        {/* Personal Details */}
        <ReviewSection title="Personal Identity">
          <DataField label="Full Name" value={fullName} />
          <DataField label="Mobile Number" value={data?.personal?.mobileNo} />
          <DataField label="Date of Birth" value={data?.personal?.dateOfBirth} />
          <DataField label="Gender" value={data?.personal?.gender} />
          <DataField label="Residential Address" value={formattedAddress} col="12" />
        </ReviewSection>

        {/* Nominee & Beneficiaries */}
        <ReviewSection title="Nominee & Succession">
          <DataField label="Primary Nominee" value={data?.nominee?.name} />
          <DataField label="Relationship" value={data?.nominee?.relation} />
          <div className="col-12">
            <div style={reviewLabelStyle}>Beneficiaries</div>
            {data?.beneficiaries?.length > 0 ? (
              <div className="mt-2" style={{ border: '1px solid #f3f4f6', borderRadius: '8px', padding: '12px' }}>
                {data.beneficiaries.map((b, i) => (
                  <div key={i} className={`d-flex justify-content-between py-2 ${i !== 0 ? 'border-top' : ''}`}>
                    <span style={reviewValueStyle}>{b.name} <small className="text-muted">({b.relation})</small></span>
                    <span className="text-muted small">{b.contactNo}</span>
                  </div>
                ))}
              </div>
            ) : <div className="text-muted small italic">None added</div>}
          </div>
        </ReviewSection>

        {/* Payout Details */}
        <ReviewSection title="Bank & Payout">
          <DataField label="Bank Name" value={data?.payout?.bankName} />
          <DataField label="Account Number" value={data?.payout?.accountNumber} />
          <DataField label="IFSC Code" value={data?.payout?.ifscCode} />
          <DataField label="Branch" value={data?.payout?.branchName} />
        </ReviewSection>

        {/* Declaration Section */}
        <div className="mt-5 p-4 rounded-4" style={{ backgroundColor: '#fafafa', border: '1px solid #f1f1f1' }}>
          <div className="form-check d-flex align-items-start gap-3">
            <input
              className={`form-check-input flex-shrink-0 mt-1 ${errors.account?.termsAccepted ? "is-invalid" : ""}`}
              style={{ width: '1.2rem', height: '1.2rem', cursor: 'pointer' }}
              type="checkbox"
              id="termsAccepted"
              {...register("account.termsAccepted", { required: "Acceptance is required" })}
            />
            <label className="form-check-label small" htmlFor="termsAccepted" style={{ color: '#4b5563', lineHeight: '1.6' }}>
              I hereby declare that the information provided above is true and correct to the best of my knowledge. I understand that any discrepancy found may lead to the rejection of my application. I agree to the <a href="#" className="text-dark fw-bold">Terms of Service</a>.
            </label>
          </div>
          {errors.account?.termsAccepted && (
            <div className="text-danger small mt-2 ps-5">{errors.account.termsAccepted.message}</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReviewAndDeclaration;