import React from 'react';

// Reusable component for displaying a detail item in a column
const DetailItem = ({ label, value, size = 6, boldLabel = false }) => (
  <div className={`col-md-${size} mb-2`}>
    <small className={`d-block ${boldLabel ? 'fw-semibold' : 'text-muted'}`}>{label}</small>
    <p className="mb-0">{value || '-'}</p>
  </div>
);

const PayoutTab = ({ payoutDetails, setShowPayoutModal }) => (
  <>
    <div className="d-flex justify-content-between align-items-center mb-3">
      <h5 className="mb-0 text-primary">Bank &amp; Payout Information</h5>
      <button className="btn btn-sm btn-outline-primary" onClick={() => setShowPayoutModal(true)}>Edit Payout</button>
    </div>

    <div className="  p-3 ">
      <div className="row">
        <DetailItem label="Account Holder Name" value={payoutDetails.accountHolderName} boldLabel={true} />
        <DetailItem label="Bank Name" value={payoutDetails.bankName} />
        <DetailItem label="Account Number" value={payoutDetails.accountNumber} />
        <DetailItem label="IFSC Code" value={payoutDetails.ifscCode} />
        <DetailItem label="Branch Name" value={payoutDetails.branchName} size={12} />
      </div>
    </div>
  </>
);

export default PayoutTab;
