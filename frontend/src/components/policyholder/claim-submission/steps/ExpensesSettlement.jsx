import React from 'react';
import { useFormContext } from "react-hook-form";
import { useNavigate } from 'react-router-dom';

const ExpensesSettlement = ({ bank }) => {

  const {register, watch} = useFormContext();

  const pre = watch("expenses.preHosp") || 0;
  const hosp = watch("expenses.hospBill") || 0;
  const post = watch("expenses.postHosp") || 0;

  const navigate = useNavigate();

  const handleChangeAccountNumber = () => {
      alert("you can update payout details at profile page.");
      navigate("/policyholder/profile")
  }

  return (
    <div className="container-fluid px-0">
      <h5 className="text-secondary fw-bold mb-4">
        <i className="bi bi-cash-stack me-2 text-success"></i>Expenses & Settlement
      </h5>

      <div className="row g-4">
        {/* Section 1: Claim Amount Breakdown */}
        <div className="col-12">
          <label className="form-label fw-bold text-dark">Estimated Claim Amount</label>
          <div className="row g-3">
            <div className="col-md-4">
              <div className="form-floating mb-3">
                <input {...register("expenses.preHosp")} type="number" className="form-control border-0 bg-light shadow-sm" id="preHosp" placeholder="0" />
                <label htmlFor="preHosp">Pre-Hospitalization</label>
              </div>
            </div>
            <div className="col-md-4">
              <div className="form-floating mb-3">
                <input {...register("expenses.hospBill", { required: true })} type="number" className="form-control border-primary-subtle bg-white shadow-sm fw-bold" id="hosp" placeholder="0" />
                <label htmlFor="hosp" className="text-primary">Hospitalization Bill</label>
              </div>
            </div>
            <div className="col-md-4">
              <div className="form-floating mb-3">
                <input {...register("expenses.postHosp")} type="number" className="form-control border-0 bg-light shadow-sm" id="postHosp" placeholder="0" />
                <label htmlFor="postHosp">Post-Hospitalization</label>
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Bank Account for Payout */}
        <div className="col-12 mt-2">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <label className="fw-bold text-dark">Payout Bank Account</label>
            <span className="badge bg-success-subtle text-success border border-success px-2 py-1">Verified</span>
          </div>

          <div className="card border-0 shadow-sm p-4 bg-light" style={{ borderRadius: '15px' }}>
            <div className="row align-items-center">
              <div className="col-md-2 text-center mb-3 mb-md-0">
                <div className="bg-white rounded-circle d-inline-flex align-items-center justify-content-center shadow-sm" style={{ width: '60px', height: '60px' }}>
                  <i className="bi bi-bank fs-3 text-primary"></i>
                </div>
              </div>
              
              <div className="col-md-5">
                <small className="text-muted d-block text-uppercase small">Bank Name</small>
                <span className="fw-bold fs-5 text-dark">{bank?.bankName || 'N/A'}</span>
                <small className="d-block text-muted">{bank?.branchName}</small>
              </div>

              <div className="col-md-5 border-start-md ps-md-4">
                <div className="mb-2">
                  <small className="text-muted d-block small">Account Holder</small>
                  <span className="fw-semibold">{bank?.accountHolderName}</span>
                </div>
                <div>
                  <small className="text-muted d-block small">IFSC Code</small>
                  <span className="fw-bold font-monospace text-primary">{bank?.ifscCode}</span>
                </div>
              </div>

              <div className="col-12 mt-3 pt-3 border-top d-flex justify-content-between">
                <div>
                  <small className="text-muted d-block small">Account Number</small>
                  <span className="fw-bold tracking-widest fs-5">
                    {bank?.accountNumber ? `•••• •••• ${bank.accountNumber.slice(-4)}` : 'N/A'}
                  </span>
                </div>
                <div className="align-self-end">
                  <button onClick={handleChangeAccountNumber} className="btn btn-sm btn-outline-primary rounded-pill px-3">
                    <i className="bi bi-pencil-square me-1"></i> Change
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Warning/Info Box */}
      <div className="alert alert-warning border-0 mt-4 py-3 d-flex align-items-start shadow-sm" style={{ borderRadius: '10px' }}>
        <i className="bi bi-exclamation-triangle-fill me-3 fs-4 text-warning"></i>
        <div className="small">
          The reimbursement will be directly credited to this account. Ensure the account is active to avoid delays in the settlement of <strong>₹{pre+post+hosp}</strong>.
        </div>
      </div>
    </div>
  );
};

export default ExpensesSettlement;  