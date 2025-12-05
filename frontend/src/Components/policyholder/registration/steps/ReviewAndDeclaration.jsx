
import React from "react";
import { useFormContext } from "react-hook-form";
import { FiEye, FiEyeOff } from "react-icons/fi";

const ReviewAndDeclaration = () => {
  const { getValues, register } = useFormContext();
  const data = getValues();
  const [showPassword, setShowPassword] = React.useState(false);

  return (
    <section className="w-full h-full flex flex-col py-10 items-center">
      <h1 className="text-xl py-2 font-semibold">Review & Declaration</h1>

      <div className="w-full max-w-4xl gap-6">
        {/* Account */}
        <div className="w-full flex flex-col gap-2 pt-2">
          <h2 className="text-lg font-semibold">Account</h2>
          <div className="bg-gray-100 rounded p-4 text-sm">
            <div className="flex justify-between">
              <span>Email ID</span>
              <span>{data?.account?.emailId || "-"}</span>
            </div>

            <div className="flex items-center justify-between mt-3">
              <span>Password</span>
              <div className="flex items-center gap-2">
                <input
                  type={showPassword ? "text" : "password"}
                  className="p-2"
                  value={data?.account?.password || ""} readOnly />
                <button
                  type="button"
                  className="p-2"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Personal Information */}
        <div className="w-full flex flex-col gap-2 pt-6">
          <h2 className="text-lg font-semibold">Personal Information</h2>
          <div className="bg-gray-100 rounded p-4 text-sm">
            <div className="flex justify-between">
              <span>Name</span>
              <span>
                {[
                  data?.personal?.name?.firstName,
                  data?.personal?.name?.middleName,
                  data?.personal?.name?.lastName,
                ]
                  .filter(Boolean)
                  .join(" ") || "-"}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Date of Birth</span>
              <span>{data?.personal?.dateOfBirth || "-"}</span>
            </div>
            <div className="flex justify-between">
              <span>Gender</span>
              <span>{data?.personal?.gender || "-"}</span>
            </div>
            <div className="flex justify-between">
              <span>Marital Status</span>
              <span>{data?.personal?.maritalStatus || "-"}</span>
            </div>
            <div className="flex justify-between">
              <span>Mobile No</span>
              <span>{data?.personal?.mobileNo || "-"}</span>
            </div>
            <div className="flex justify-between">
              <span>Alt Mobile No</span>
              <span>{data?.personal?.altMobileNo || "-"}</span>
            </div>

            <div className="mt-3 font-semibold">Address</div>
            <div className="flex justify-between">
              <span>Room/Flat No</span>
              <span>{data?.personal?.address?.roomNo || "-"}</span>
            </div>
            <div className="flex justify-between">
              <span>Street</span>
              <span>{data?.personal?.address?.street || "-"}</span>
            </div>
            <div className="flex justify-between">
              <span>City</span>
              <span>{data?.personal?.address?.city || "-"}</span>
            </div>
            <div className="flex justify-between">
              <span>State</span>
              <span>{data?.personal?.address?.state || "-"}</span>
            </div>
            <div className="flex justify-between">
              <span>ZIP Code</span>
              <span>{data?.personal?.address?.zipCode || "-"}</span>
            </div>

            <div className="mt-3 font-semibold">Nominee Details</div>
            <div className="flex justify-between">
              <span>Name</span>
              <span>{data?.personal?.nomineeDetails?.name || "-"}</span>
            </div>
            <div className="flex justify-between">
              <span>Relation</span>
              <span>{data?.personal?.nomineeDetails?.relation || "-"}</span>
            </div>
            <div className="flex justify-between">
              <span>Contact No</span>
              <span>{data?.personal?.nomineeDetails?.contactNo || "-"}</span>
            </div>
          </div>
        </div>

        {/* KYC Verification */}
        <div className="w-full flex flex-col gap-2 pt-6">
          <h2 className="text-lg font-semibold">KYC Verification</h2>
          <div className="bg-gray-100 rounded p-4 text-sm">
            <div className="flex justify-between">
              <span>ID Type</span>
              <span>{data?.kyc?.idType || "-"}</span>
            </div>
            <div className="flex justify-between">
              <span>ID Number</span>
              <span>{data?.kyc?.idNumber || "-"}</span>
            </div>
            <div className="flex justify-between">
              <span>Full Name (as per ID)</span>
              <span>{data?.kyc?.fullNameAsPerId || "-"}</span>
            </div>
          </div>
        </div>

        {/* Policy Details */}
        <div className="w-full flex flex-col gap-2 pt-6">
          <h2 className="text-lg font-semibold">Policy Details</h2>
          <div className="bg-gray-100 rounded p-4 text-sm">
            {(data?.policy || []).length === 0 && <div>-</div>}
            {(data?.policy || []).map((p, i) => (
              <div key={i} className="mb-3">
                <div className="flex justify-between">
                  <span>Policy Number</span>
                  <span>{p?.policyNumber || "-"}</span>
                </div>
                <div className="flex justify-between">
                  <span>Policy Type</span>
                  <span>{p?.policyType || "-"}</span>
                </div>
                <div className="flex justify-between">
                  <span>Coverage Amount</span>
                  <span>{p?.coverageAmount || "-"}</span>
                </div>
                <div className="flex justify-between">
                  <span>Waiting Period</span>
                  <span>{p?.waitingPeriod || "-"}</span>
                </div>
                <div className="flex justify-between">
                  <span>Premium</span>
                  <span>{p?.premium || "-"}</span>
                </div>
                <div className="flex justify-between">
                  <span>Start Date</span>
                  <span>{p?.startDate || "-"}</span>
                </div>
                <div className="flex justify-between">
                  <span>End Date</span>
                  <span>{p?.endDate || "-"}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bank & Payout Information */}
        <div className="w-full flex flex-col gap-2 pt-6">
          <h2 className="text-lg font-semibold">Bank & Payout Information</h2>
          <div className="bg-gray-100 rounded p-4 text-sm">
            <div className="flex justify-between">
              <span>Account Holder Name</span>
              <span>{data?.payout?.accountHolderName || "-"}</span>
            </div>
            <div className="flex justify-between">
              <span>Account Number</span>
              <span>{data?.payout?.accountNumber || "-"}</span>
            </div>
            <div className="flex justify-between">
              <span>Bank Name</span>
              <span>{data?.payout?.bankName || "-"}</span>
            </div>
            <div className="flex justify-between">
              <span>IFSC Code</span>
              <span>{data?.payout?.ifscCode || "-"}</span>
            </div>
            <div className="flex justify-between">
              <span>Branch Name & Address</span>
              <span>{data?.payout?.branchName || "-"}</span>
            </div>
            
          </div>
        </div>

        {/* Accept Terms */}
        <div className="w-full flex items-center gap-2 pt-8">
          <input type="checkbox" id="acceptTerms" {...register("account.termsAccepted")} />
          <label htmlFor="acceptTerms" className="text-sm">
            I accept the Terms & Privacy Policy
          </label>
        </div>
      </div>
    </section>
  );
};

export default ReviewAndDeclaration;
