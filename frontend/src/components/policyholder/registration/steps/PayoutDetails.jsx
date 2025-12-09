
import React from "react";
import { useFormContext } from "react-hook-form";

const PayoutDetails = () => {
  const {
    register,
    trigger,
    formState: { errors },
  } = useFormContext();

  return (
    <section className="py-4">
      <h1 className="h5 fw-semibold mb-3 text-center">Bank &amp; Payout Information</h1>

      <form className="mx-auto" style={{ maxWidth: "900px" }} noValidate>
        {/* Row: Account Holder Name / Account Number */}
        <div className="row g-3">
          <div className="col-12 col-md-6">
            <label htmlFor="accountHolderName" className="form-label">Account Holder Name</label>
            <input
              type="text"
              id="accountHolderName"
              className={`form-control ${errors.payout?.accountHolderName ? "is-invalid" : ""}`}
              {...register("payout.accountHolderName", {
                required: "Account holder name is required",
                minLength: { value: 2, message: "Name must be at least 2 characters" },
                onBlur: async () => { await trigger("payout.accountHolderName"); },
              })}
            />
            <div className="invalid-feedback">
              {errors.payout?.accountHolderName?.message}
            </div>
          </div>

          <div className="col-12 col-md-6">
            <label htmlFor="accountNumber" className="form-label">Bank Account Number</label>
            <input
              type="text"
              id="accountNumber"
              className={`form-control ${errors.payout?.accountNumber ? "is-invalid" : ""}`}
              {...register("payout.accountNumber", {
                required: "Account number is required",
                pattern: {
                  // 9–18 digits (covers most Indian bank account ranges)
                  value: /^\d{9,18}$/,
                  message: "Enter a valid account number (9–18 digits)",
                },
                onBlur: async () => { await trigger("payout.accountNumber"); },
              })}
            />
            <div className="invalid-feedback">
              {errors.payout?.accountNumber?.message}
            </div>
          </div>
        </div>

        {/* Row: Bank Name / IFSC Code */}
        <div className="row g-3 mt-3">
          <div className="col-12 col-md-6">
            <label htmlFor="bankName" className="form-label">Bank Name</label>
            <input
              type="text"
              id="bankName"
              className={`form-control ${errors.payout?.bankName ? "is-invalid" : ""}`}
              {...register("payout.bankName", {
                required: "Bank name is required",
                minLength: { value: 2, message: "Bank name must be at least 2 characters" },
                onBlur: async () => { await trigger("payout.bankName"); },
              })}
            />
            <div className="invalid-feedback">
              {errors.payout?.bankName?.message}
            </div>
          </div>

          <div className="col-12 col-md-6">
            <label htmlFor="ifscCode" className="form-label">IFSC Code</label>
            <input
              type="text"
              id="ifscCode"
              className={`form-control ${errors.payout?.ifscCode ? "is-invalid" : ""}`}
              {...register("payout.ifscCode", {
                required: "IFSC code is required",
                // IFSC format: 4 letters (bank) + 0 + 6 alphanumeric
                pattern: {
                  value: /^[A-Z]{4}0[A-Z0-9]{6}$/,
                  message: "Enter a valid IFSC (e.g., HDFC0001234)",
                },
                onBlur: async () => { await trigger("payout.ifscCode"); },
              })}
            />
            <div className="invalid-feedback">
              {errors.payout?.ifscCode?.message}
            </div>
          </div>
        </div>

        {/* Row: Branch Name */}
        <div className="row g-3 mt-3">
          <div className="col-12">
            <label htmlFor="branchName" className="form-label">Bank Branch Name</label>
            <input
              type="text"
              id="branchName"
              className={`form-control ${errors.payout?.branchName ? "is-invalid" : ""}`}
              {...register("payout.branchName", {
                required: "Branch name is required",
                minLength: { value: 2, message: "Branch name must be at least 2 characters" },
                onBlur: async () => { await trigger("payout.branchName"); },
              })}
            />
            <div className="invalid-feedback">
              {errors.payout?.branchName?.message}
            </div>
          </div>
        </div>
      </form>
    </section>
  );
};

export default PayoutDetails;
