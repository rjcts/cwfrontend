import React from 'react';
import { getFullName, formatAddress } from '../../../../utils/formatters';

const ReviewSubmit = ({ user, policy, claimId, formData }) => {
  // Destructuring for easier access
  const { hospitalDetails, expenses, documents } = formData;

  // Calculate total live for the summary
  const totalAmount = 
    Number(expenses.preHosp || 0) + 
    Number(expenses.hospBill || 0) + 
    Number(expenses.postHosp || 0);

  return (
    <div className="container-fluid px-0">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h5 className="text-secondary fw-bold mb-0">
          <i className="bi bi-journal-check me-2 text-primary"></i>Final Review
        </h5>
        <span className="badge bg-primary-subtle text-primary border border-primary px-3 py-2">
          ID: {claimId}
        </span>
      </div>

      <div className="row g-4">
        {/* Section 1: Patient & Hospital Info */}
        <div className="col-md-7">
          <div className="card border-0 shadow-sm mb-4 rounded-4">
            <div className="card-body p-4">
              <h6 className="fw-bold mb-3 text-uppercase small text-muted">Patient & Policy</h6>
              <div className="row mb-3">
                <div className="col-sm-6">
                  <small className="text-muted d-block">Full Name</small>
                  <span className="fw-bold">{getFullName(user?.personal?.name)}</span>
                </div>
                <div className="col-sm-6">
                  <small className="text-muted d-block">Policy Number</small>
                  <span className="fw-bold text-primary">{policy?.policyNumber}</span>
                </div>
              </div>
              
              <h6 className="fw-bold mt-4 mb-3 text-uppercase small text-muted border-top pt-3">Treatment Details</h6>
              <div className="row g-3">
                <div className="col-sm-12">
                  <small className="text-muted d-block">Hospital</small>
                  <span className="fw-semibold">{hospitalDetails?.hospitalName}, {hospitalDetails?.city}</span>
                </div>
                <div className="col-sm-6">
                  <small className="text-muted d-block">Admission Date</small>
                  <span className="fw-semibold">{hospitalDetails?.admissionDate}</span>
                </div>
                <div className="col-sm-6">
                  <small className="text-muted d-block">Discharge Date</small>
                  <span className="fw-semibold">{hospitalDetails?.dischargeDate}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Document Summary */}
          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body p-4">
              <h6 className="fw-bold mb-3 text-uppercase small text-muted">Uploaded Documents</h6>
              {documents && documents.length > 0 ? (
                <div className="d-flex flex-wrap gap-2">
                  {documents.map((file, idx) => (
                    <span key={idx} className="badge bg-light text-dark border p-2 fw-normal">
                      <i className="bi bi-file-earmark-check text-success me-1"></i>
                      {file.name}
                    </span>
                  ))}
                </div>
              ) : (
                <span className="text-danger small"><i className="bi bi-exclamation-circle me-1"></i> No documents uploaded</span>
              )}
            </div>
          </div>
        </div>

        {/* Section 3: Financial Summary & Settlement */}
        <div className="col-md-5">
          <div className="card border-0 shadow-sm rounded-4 bg-primary text-white mb-4">
            <div className="card-body p-4 text-center">
              <small className="text-white-50 text-uppercase fw-bold">Total Claim Amount</small>
              <h2 className="display-6 fw-bold mb-0 mt-1">₹ {totalAmount.toLocaleString('en-IN')}</h2>
            </div>
          </div>

          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body p-4">
              <h6 className="fw-bold mb-3 text-uppercase small text-muted">Payout Destination</h6>
              <div className="d-flex align-items-center bg-light p-3 rounded-3">
                <i className="bi bi-bank2 fs-3 text-primary me-3"></i>
                <div>
                  <span className="fw-bold d-block">{user?.payout?.bankName}</span>
                  <small className="text-muted">Acc: •••• {user?.payout?.accountNumber?.slice(-4)}</small>
                </div>
              </div>
              
              <div className="mt-4">
                <div className="form-check">
                  <input className="form-check-input" type="checkbox" id="confirmData" required />
                  <label className="form-check-label small text-muted" htmlFor="confirmData">
                    I confirm that the above details are correct and match my original hospital documents.
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="alert alert-info border-0 mt-4 small d-flex align-items-center">
        <i className="bi bi-info-circle-fill me-2 fs-5"></i>
        Our team usually reviews claims within 48-72 hours. You will receive an email update on your registered email.
      </div>
    </div>
  );
};

export default ReviewSubmit;