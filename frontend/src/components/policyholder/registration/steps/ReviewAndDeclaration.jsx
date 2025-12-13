import React from "react";
import { useFormContext } from "react-hook-form";
import { FiEye, FiEyeOff } from "react-icons/fi";

const ReviewAndDeclaration = () => {
  const { getValues, register, formState: { errors }, } = useFormContext();

  // Fetches all form data
  const data = getValues();
  const [showPassword, setShowPassword] = React.useState(false);

  // Fallback length for styling the password input width
  const passwordLength = data?.account?.password?.length || 15;

  // Helper to safely join name parts
  const fullName = [
    data?.personal?.name?.firstName,
    data?.personal?.name?.middleName,
    data?.personal?.name?.lastName,
  ]
    .filter(Boolean)
    .join(" ") || "-";

  const nomineeDetails = data?.nominee;
  const beneficiaries = data?.beneficiaries || [];

  return (
    <section className="py-4">
      <h1 className="h5 fw-semibold mb-3 text-center">Review &amp; Declaration</h1>

      <div className="mx-auto" style={{ maxWidth: "900px" }}>
        {/* ======================= Account Details ======================= */}
        <div className="mb-4">
          <h2 className="h6 fw-semibold mb-2">Account</h2>
          <div className="bg-light rounded p-3">
            <div className="d-flex justify-content-between">
              <span className="text-muted">Email ID</span>
              <span>{data?.account?.emailId || "-"}</span>
            </div>

            <div className="d-flex align-items-center justify-content-between mt-3">
              <span className="text-muted">Password</span>
              <div className="d-flex align-items-center gap-2">
                {/* Custom styling to hide border/bg while reading the value */}
                {data.account.password ? <input
                  type={showPassword ? "text" : "password"}
                  className="border-none bg-light"
                  style={{ border: "none" }}
                  size={passwordLength + 2}
                  value={data?.account?.password || ""}
                  readOnly
                /> : <span>-</span>}

                {data.account.password && <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <FiEyeOff /> : <FiEye />}
                </button>}
              </div>
            </div>
          </div>
        </div>

        {/* ======================= Personal Information ======================= */}
        <div className="mb-4">
          <h2 className="h6 fw-semibold mb-2">Personal Information</h2>
          <div className="bg-light rounded p-3">
            <div className="d-flex justify-content-between">
              <span className="text-muted">Name</span>
              <span>{fullName}</span>
            </div>
            <div className="d-flex justify-content-between">
              <span className="text-muted">Date of Birth</span>
              <span>{data?.personal?.dateOfBirth || "-"}</span>
            </div>
            <div className="d-flex justify-content-between">
              <span className="text-muted">Gender</span>
              <span>{data?.personal?.gender || "-"}</span>
            </div>
            <div className="d-flex justify-content-between">
              <span className="text-muted">Marital Status</span>
              <span>{data?.personal?.maritalStatus || "-"}</span>
            </div>
            <div className="d-flex justify-content-between">
              <span className="text-muted">Mobile No</span>
              <span>{data?.personal?.mobileNo || "-"}</span>
            </div>
            <div className="d-flex justify-content-between">
              <span className="text-muted">Alt Mobile No</span>
              <span>{data?.personal?.altMobileNo || "-"}</span>
            </div>

            <div className="mt-3 fw-medium">Address</div>
            <div className="d-flex justify-content-between">
              <span className="text-muted">Room/Flat No</span>
              <span>{data?.personal?.address?.roomNo || "-"}</span>
            </div>
            <div className="d-flex justify-content-between">
              <span className="text-muted">Street</span>
              <span>{data?.personal?.address?.street || "-"}</span>
            </div>
            <div className="d-flex justify-content-between">
              <span className="text-muted">City</span>
              <span>{data?.personal?.address?.city || "-"}</span>
            </div>
            <div className="d-flex justify-content-between">
              <span className="text-muted">State</span>
              <span>{data?.personal?.address?.state || "-"}</span>
            </div>
            <div className="d-flex justify-content-between">
              <span className="text-muted">ZIP Code</span>
              <span>{data?.personal?.address?.zipCode || "-"}</span>
            </div>
          </div>
        </div>

        {/* ======================= Nominee Details ======================= */}
        <div className="mb-4">
          <h2 className="h6 fw-semibold mb-2">Nominee Details</h2>
          <div className="bg-light rounded p-3">
            {nomineeDetails?.name ? (
              <>
                <div className="d-flex justify-content-between">
                  <span className="text-muted">Name</span>
                  <span>{nomineeDetails.name || "-"}</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span className="text-muted">Relationship</span>
                  <span>{nomineeDetails.relation || "-"}</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span className="text-muted">Date of Birth</span>
                  <span>{nomineeDetails.dob || "-"}</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span className="text-muted">Gender</span>
                  <span>{nomineeDetails.gender || "-"}</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span className="text-muted">Contact No</span>
                  <span>{nomineeDetails.contactNo || "-"}</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span className="text-muted">Address</span>
                  <span>{nomineeDetails.address || "-"}</span>
                </div>
              </>
            ) : (
              <div className="text-muted">No nominee details added.</div>
            )}
          </div>
        </div>

        {/* ======================= Beneficiaries Details (TABLE FORMAT) ======================= */}
        <div className="mb-4">
          <h2 className="h6 fw-semibold mb-2">Beneficiaries</h2>
          <div className="bg-light rounded p-3">
            {beneficiaries.length > 0 ? (
              <div className="table-responsive">
                <table className="table table-sm bg-white rounded table-bordered">
                  <thead>
                    <tr className="table-secondary">
                      <th>#</th>
                      <th>Name</th>
                      <th>Relationship</th>
                      <th>DOB</th>
                      <th>Gender</th>
                      <th>Contact No</th>
                      <th>Address</th>
                    </tr>
                  </thead>
                  <tbody>
                    {beneficiaries.map((b, index) => (
                      <tr key={index}>
                        <td className="text-center">{index + 1}</td>
                        <td>{b.name || "-"}</td>
                        <td>{b.relation || "-"}</td>
                        <td>{b.dob || "-"}</td>
                        <td>{b.gender || "-"}</td>
                        <td>{b.contactNo || "-"}</td>
                        <td style={{ maxWidth: "150px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={b.address}>
                          {b.address || "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-muted">No beneficiaries added.</div>
            )}
          </div>
        </div>

        {/* ======================= KYC Verification ======================= */}
        <div className="mb-4">
          <h2 className="h6 fw-semibold mb-2">KYC Verification</h2>
          <div className="bg-light rounded p-3">
            <div className="d-flex justify-content-between">
              <span className="text-muted">ID Type</span>
              <span>{data?.personal.kyc?.idType || "-"}</span>
            </div>
            <div className="d-flex justify-content-between">
              <span className="text-muted">ID Number</span>
              <span>{data?.personal.kyc?.idNumber || "-"}</span>
            </div>
            <div className="d-flex justify-content-between">
              <span className="text-muted">Full Name (as per ID)</span>
              <span>{data?.personal.kyc?.fullNameAsPerId || "-"}</span>
            </div>
          </div>
        </div>

        {/* ======================= Policy Details ======================= */}
        <div className="mb-4">
          <h2 className="h6 fw-semibold mb-2">Policy Details</h2>
          <div className="bg-light rounded p-3">
            {(data?.policy || []).length ? (
              <div className="table-responsive">
                <table className="table table-sm bg-white rounded table-bordered">
                  <thead>
                    <tr className="table-secondary">
                      <th>Policy #</th>
                      <th>Type</th>
                      <th>Coverage</th>
                      <th>Waiting</th>
                      <th>Premium</th>
                      <th>Start</th>
                      <th>End</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.policy.map((p, i) => (
                      <tr key={i}>
                        <td>{p?.policyNumber || "-"}</td>
                        <td>{p?.policyType || "-"}</td>
                        <td>{p?.coverageAmount || "-"}</td>
                        <td>{p?.waitingPeriod || "-"}</td>
                        <td>{p?.premium || "-"}</td>
                        <td>{p?.startDate || "-"}</td>
                        <td>{p?.endDate || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-muted">No policy details added.</div>
            )}
          </div>
        </div>

        {/* ======================= Payout Details ======================= */}
        <div className="mb-4">
          <h2 className="h6 fw-semibold mb-2">Bank &amp; Payout Information</h2>
          <div className="bg-light rounded p-3">
            <div className="d-flex justify-content-between">
              <span className="text-muted">Account Holder Name</span>
              <span>{data?.payout?.accountHolderName || "-"}</span>
            </div>
            <div className="d-flex justify-content-between">
              <span className="text-muted">Account Number</span>
              <span>{data?.payout?.accountNumber || "-"}</span>
            </div>
            <div className="d-flex justify-content-between">
              <span className="text-muted">Bank Name</span>
              <span>{data?.payout?.bankName || "-"}</span>
            </div>
            <div className="d-flex justify-content-between">
              <span className="text-muted">IFSC Code</span>
              <span>{data?.payout?.ifscCode || "-"}</span>
            </div>
            <div className="d-flex justify-content-between">
              <span className="text-muted">Branch Name</span>
              <span>{data?.payout?.branchName || "-"}</span>
            </div>
          </div>
        </div>

        {/* ======================= Declaration / Terms ======================= */}
        <div className="mb-3">
          <div className="form-check">
            <input
              className={`form-check-input ${errors.account?.termsAccepted ? "is-invalid" : ""
                }`}
              type="checkbox"
              id="termsAccepted"
              {...register("account.termsAccepted", {
                required: "You must accept the declaration to proceed",
              })}
            />
            <label className="form-check-label" htmlFor="termsAccepted">
              I confirm the above details are accurate and I agree to the terms
              and conditions.
            </label>
            <div className="invalid-feedback">
              {errors.account?.termsAccepted?.message}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ReviewAndDeclaration;