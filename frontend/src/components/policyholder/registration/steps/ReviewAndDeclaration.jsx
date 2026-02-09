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
  const { watch, register, formState: { errors } } = useFormContext();
  const data = watch();
  const [showPassword, setShowPassword] = React.useState(false);

  const fullName = [
    data?.personal?.firstName,
    data?.personal?.middleName,
    data?.personal?.lastName,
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
          <DataField label="Date of Birth" value={data?.personal?.dateOfBirth} />
          <DataField label="Gender" value={data?.personal?.gender} />
          <DataField label="Marital Status" value={data?.personal?.martialStatus} />
          <DataField label="Mobile Number" value={data?.personal?.mobileNo} />
          <DataField label="Alternate Mobile" value={data?.personal?.altMobileNo || "-"} />
          <DataField label="Residential Address" value={formattedAddress} col="12" />
          
          {data?.personal?.photo && (
            <div className="col-12">
              <div style={reviewLabelStyle}>Profile Photo</div>
              <div className="mb-3">
                <img 
                  src={data?.personal?.photo} 
                  alt="Profile Preview" 
                  style={{
                    maxWidth: '200px',
                    maxHeight: '200px',
                    borderRadius: '8px',
                    border: '1px solid #e5e7eb',
                    objectFit: 'cover'
                  }}
                />
              </div>
            </div>
          )}

          <div className="col-12">
            <hr className="my-3" />
            <h6 className="text-muted small mb-3">KYC Verification</h6>
          </div>
          <DataField label="ID Type" value={data?.personal?.kyc?.idType?.toUpperCase()} />
          <DataField label="ID Number" value={data?.personal?.kyc?.idNumber} />
          <DataField label="Name as per ID" value={data?.personal?.kyc?.fullNameAsPerId} />
        </ReviewSection>

        {/* Nominee */}
        <ReviewSection title="Nominee Details">
          <DataField label="Primary Nominee" value={data?.nominee?.name} />
          <DataField label="Relationship" value={data?.nominee?.relation} />
          <DataField label="Contact Number" value={data?.nominee?.contactNo} />
          <DataField label="Date of Birth" value={data?.nominee?.dob} />
          <DataField label="Gender" value={data?.nominee?.gender} />
          <DataField label="Marital Status" value={data?.nominee?.martialStatus} />
          <DataField 
            label="Address" 
            value={
              data?.nominee?.address
                ? `${data.nominee.address.roomNo || ''} ${data.nominee.address.street || ''}, ${data.nominee.address.city || ''}, ${data.nominee.address.state || ''} ${data.nominee.address.zipCode || ''}`.trim()
                : "-"
            } 
            col="12" 
          />
          
          <div className="col-12">
            <hr className="my-3" />
            <h6 className="text-muted small mb-3">Nominee Bank Details</h6>
          </div>
          <DataField label="Account Holder Name" value={data?.nominee?.bankDetails?.accountHolderName} />
          <DataField label="Bank Name" value={data?.nominee?.bankDetails?.bankName} />
          <DataField label="Account Number" value={data?.nominee?.bankDetails?.accountNumber} />
          <DataField label="IFSC Code" value={data?.nominee?.bankDetails?.ifscCode} />
          <DataField label="Branch Name" value={data?.nominee?.bankDetails?.branchName} />
        </ReviewSection>

        {/* Registered Policies */}
        <ReviewSection title="Registered Policies">
          {data?.registeredPolicies?.length > 0 ? (
            <div className="col-12">
              <div className="table-responsive">
                <table className="table table-borderless align-middle" style={{ fontSize: '0.85rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                      <th className="ps-0" style={reviewLabelStyle}>Policy Details</th>
                      <th style={reviewLabelStyle}>Coverage</th>
                      <th style={reviewLabelStyle}>Validity</th>
                      <th style={reviewLabelStyle}>Insured Members</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.registeredPolicies.map((policy, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #f3f4f6' }}>
                        <td className="ps-0 py-3">
                          <div className="fw-semibold small text-uppercase" style={{ fontSize: '0.65rem', color: '#4f46e5' }}>
                            {policy.policyNumber}
                          </div>
                          <div className="fw-medium" style={reviewValueStyle}>
                            {policy.policyName}
                          </div>
                          <span className="badge rounded-pill px-2 mt-1" style={{ backgroundColor: '#ecfdf5', color: '#059669', fontSize: '0.65rem' }}>
                            {policy.status}
                          </span>
                        </td>
                        <td className="py-3">
                          <div className="fw-semibold" style={{ fontSize: '0.9rem' }}>
                            ₹{(policy.totalSumInsured / 100000).toFixed(1)}L
                          </div>
                          <small className="text-muted" style={{ fontSize: '0.7rem' }}>
                            Remaining: ₹{(policy.remainingBalance / 100000).toFixed(1)}L
                          </small>
                        </td>
                        <td className="py-3">
                          {policy.startDate && policy.endDate && (
                            <div style={{ fontSize: '0.8rem' }}>
                              <div className="fw-medium">{policy.startDate}</div>
                              <div className="text-muted">to {policy.endDate}</div>
                            </div>
                          )}
                        </td>
                        <td className="py-3">
                          {policy.insuredMembers && policy.insuredMembers.length > 0 ? (
                            <div style={{ fontSize: '0.75rem' }}>
                              {policy.insuredMembers.map((member, mIdx) => (
                                <div key={mIdx} className="mb-2 pb-2 border-bottom border-light">
                                  <div className="mb-1">
                                    <span className="badge bg-secondary me-1" style={{ fontSize: '0.65rem' }}>
                                      {member.memberId + 1}
                                    </span>
                                    <span className="fw-medium">{member.name}</span>
                                    <span className="text-muted"> ({member.relationship})</span>
                                  </div>
                                  {member.preExistingDiseases && member.preExistingDiseases.length > 0 && (
                                    <div className="ms-3 mt-1">
                                      <small className="text-muted d-block" style={{ fontSize: '0.65rem' }}>
                                        Pre-existing: 
                                      </small>
                                      <small style={{ fontSize: '0.7rem', color: '#059669' }}>
                                        {member.preExistingDiseases.join(', ')}
                                      </small>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          ) : (
                            <small className="text-muted fst-italic">Self</small>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="col-12">
              <div className="text-muted small fst-italic">No policies registered</div>
            </div>
          )}
        </ReviewSection>

        {/* Payout Details */}
        <ReviewSection title="Bank & Payout Details">
          <DataField label="Account Holder Name" value={data?.payoutDetails?.accountHolderName} />
          <DataField label="Bank Name" value={data?.payoutDetails?.bankName} />
          <DataField label="Account Number" value={data?.payoutDetails?.accountNumber} />
          <DataField label="IFSC Code" value={data?.payoutDetails?.ifscCode} />
          <DataField label="Branch Name" value={data?.payoutDetails?.branchName} />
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