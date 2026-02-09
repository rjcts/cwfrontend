import React, { useEffect } from 'react';
import { useFormContext } from "react-hook-form";
import { useNavigate } from 'react-router-dom';
import { formatCurrency } from '../../../../utils/formatters';
import toast from "react-hot-toast";

const ExpensesSettlement = ({ bank }) => {
  const { register, watch, setValue, trigger, formState: { errors } } = useFormContext();

  // Watch values for calculation and validation
  const claimedAmount = watch("billing.claimedAmount") || 0;
  const roomRentPerDay = watch("billing.roomRentPerDay") || 0;
  const totalBillAmount = watch("billing.totalBillAmount") || 0;
  const admissionDate = watch("hospitalDetails.admissionDate");
  const dischargeDate = watch("hospitalDetails.dischargeDate");

  // Calculate number of days
  const numberOfDays = React.useMemo(() => {
    if (admissionDate && dischargeDate) {
      const admission = new Date(admissionDate);
      const discharge = new Date(dischargeDate);
      const diffTime = Math.abs(discharge - admission);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays || 1; 
    }
    return 0;
  }, [admissionDate, dischargeDate]);

  // Auto-calculate Total Bill Amount and re-validate
  useEffect(() => {
    const claimed = Number(claimedAmount) || 0;
    const roomRent = Number(roomRentPerDay) || 0;
    
    const roomCharges = roomRent * numberOfDays;
    const calculatedTotalBill = claimed + roomCharges;
    
    // Update the field value
    setValue("billing.totalBillAmount", calculatedTotalBill, { 
        shouldDirty: true, 
        shouldTouch: true 
    });
    
    // Trigger validation for the calculated field specifically
    // to catch the "Claimed cannot exceed Total" logic instantly
    trigger("billing.totalBillAmount");
  }, [claimedAmount, roomRentPerDay, numberOfDays, setValue, trigger]);

  const navigate = useNavigate();

  const handleChangeAccountNumber = () => {
    toast.info("You can update payout details at profile page.", {
      duration: 4000,
    });
    navigate("/policyholder/profile");
  };

  return (
    <div className="container-fluid px-0">
      <h5 className="text-secondary fw-bold mb-4">
        <i className="bi bi-cash-stack me-2 text-success"></i>Expenses & Settlement
      </h5>

      <div className="row g-4">
        <div className="col-12">
          <label className="form-label fw-bold text-dark">Billing Information</label>
          <div className="row g-3">
            
            {/* 1. Base Claimed Amount (The primary input) */}
            <div className="col-md-4">
              <div className="form-floating mb-3">
                <input 
                  {...register("billing.claimedAmount", { 
                    required: "Base claimed amount is required",
                    min: { value: 1, message: "Amount must be greater than 0" },
                    valueAsNumber: true
                  })} 
                  type="number" 
                  min="0"
                  step="0.01"
                  className={`form-control border-primary-subtle bg-white shadow-sm fw-bold ${errors.billing?.claimedAmount ? 'is-invalid' : ''}`}
                  id="claimedAmount" 
                  placeholder="0" 
                />
                <label htmlFor="claimedAmount" className="text-primary">Base Claimed Amount <span className="text-danger">*</span></label>
              </div>
              {errors.billing?.claimedAmount && (
                <div className="text-danger small mt-1">
                  <i className="bi bi-exclamation-circle me-1"></i>
                  {errors.billing.claimedAmount.message}
                </div>
              )}
            </div>

            {/* 2. Room Rent (Input) */}
            <div className="col-md-4">
              <div className="form-floating mb-3">
                <input 
                  {...register("billing.roomRentPerDay", {
                    min: { value: 0, message: "Room rent cannot be negative" },
                    valueAsNumber: true
                  })} 
                  type="number" 
                  min="0"
                  step="0.01"
                  className={`form-control border-0 bg-light shadow-sm ${errors.billing?.roomRentPerDay ? 'is-invalid' : ''}`}
                  id="roomRentPerDay" 
                  placeholder="0" 
                />
                <label htmlFor="roomRentPerDay">Room Rent (Per Day)</label>
              </div>
            </div>

            {/* 3. Total Bill Amount (Validation logic moved here) */}
            <div className="col-md-4">
              <div className="form-floating mb-3">
                <input 
                  {...register("billing.totalBillAmount", { 
                    valueAsNumber: true,
                    validate: (value) => {
                        const total = Number(value) || 0;
                        const claim = Number(claimedAmount) || 0;
                        
                        // Strict validation check
                        if (claim > total) {
                            return `Claimed amount (${claim}) cannot exceed total bill amount (${total})`;
                        }
                        return true;
                    }
                  })} 
                  type="number" 
                  readOnly
                  className={`form-control border-success bg-light shadow-sm fw-bold text-success ${errors.billing?.totalBillAmount ? 'is-invalid' : ''}`}
                  id="totalBillAmount" 
                  placeholder="0"
                />
                <label htmlFor="totalBillAmount" className="text-success">Calculated Total Bill</label>
                <small className="text-muted d-block mt-1">
                  Base Claim + Room Charges ({formatCurrency(roomRentPerDay * numberOfDays)})
                </small>
              </div>
              {errors.billing?.totalBillAmount && (
                <div className="text-danger small mt-1">
                  <i className="bi bi-exclamation-circle me-1"></i>
                  {errors.billing.totalBillAmount.message}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bank Account Section */}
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
                <small className="d-block text-muted">{bank?.branchName || 'N/A'}</small>
              </div>

              <div className="col-md-5 border-start-md ps-md-4">
                <div className="mb-2">
                  <small className="text-muted d-block small">Account Holder</small>
                  <span className="fw-semibold">{bank?.accountHolderName || 'N/A'}</span>
                </div>
                <div>
                  <small className="text-muted d-block small">IFSC Code</small>
                  <span className="fw-bold font-monospace text-primary">{bank?.ifscCode || 'N/A'}</span>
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
                  <button type="button" onClick={handleChangeAccountNumber} className="btn btn-sm btn-outline-primary rounded-pill px-3">
                    <i className="bi bi-pencil-square me-1"></i> Change
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Alert */}
      <div className="alert alert-warning border-0 mt-4 py-3 d-flex align-items-start shadow-sm" style={{ borderRadius: '10px' }}>
        <i className="bi bi-exclamation-triangle-fill me-3 fs-4 text-warning"></i>
        <div className="small">
          The reimbursement will be directly credited to this account. Ensure the account is active to avoid delays in the settlement of <strong>{formatCurrency(totalBillAmount)}</strong>.
        </div>
      </div>
    </div>
  );
};

export default ExpensesSettlement;