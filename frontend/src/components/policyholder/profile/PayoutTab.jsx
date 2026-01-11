import React from 'react';

const styles = {
  headerSection: {
    background: '#667eea',
    padding: '1.5rem',
    borderRadius: '12px',
    marginBottom: '1.5rem',
    color: 'white',
    boxShadow: '0 4px 12px rgba(102,126,234,0.2)'
  },
  infoCard: {
    background: '#ffffff',
    borderRadius: '12px',
    padding: '2rem',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
    border: '1px solid #e9ecef'
  },
  infoRow: {
    background: 'white',
    borderRadius: '8px',
    padding: '1.25rem',
    marginBottom: '1rem',
    border: '1px solid #f0f0f0',
    transition: 'all 0.2s ease'
  },
  editButton: {
    background: 'white',
    color: '#667eea',
    border: 'none',
    borderRadius: '8px',
    padding: '0.6rem 1.5rem',
    fontWeight: '600',
    fontSize: '0.9rem',
    boxShadow: '0 4px 12px rgba(255,255,255,0.3)',
    transition: 'all 0.3s ease'
  },
  emptyState: {
    textAlign: 'center',
    padding: '3rem 2rem',
    background: '#f8f9fa',
    borderRadius: '12px',
    border: '2px dashed #dee2e6'
  },
  iconBadge: {
    width: '50px',
    height: '50px',
    borderRadius: '50%',
    background: '#667eea',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white',
    fontSize: '1.5rem',
    marginBottom: '1rem',
    boxShadow: '0 4px 12px rgba(102,126,234,0.3)'
  }
};

// Reusable component for displaying a detail item in a column
const DetailItem = ({ label, value, size = 6, boldLabel = false, icon }) => (
  <div className={`col-md-${size} mb-3`}>
    <div style={styles.infoRow}>
      <div className="text-uppercase fw-semibold mb-1" style={{ fontSize: '0.7rem', color: '#6c757d', letterSpacing: '0.5px' }}>
        {icon && <i className={`bi ${icon} me-1`}></i>}
        {label}
      </div>
      <div className={`text-dark ${boldLabel ? 'fw-bold' : 'fw-medium'}`} style={{ fontSize: '0.95rem' }}>
        {value || <em className="text-muted fst-italic" style={{ fontWeight: '400' }}>Not provided</em>}
      </div>
    </div>
  </div>
);

const PayoutTab = ({ payoutDetails, setShowPayoutModal }) => (
  <>
    <div style={styles.headerSection}>
      <div className="d-flex justify-content-between align-items-center">
        <div>
          <h5 className="mb-1 fw-bold">
            <i className="bi bi-bank2 me-2"></i>
            Bank & Payout Information
          </h5>
          <p className="mb-0 opacity-75" style={{ fontSize: '0.85rem' }}>
            Primary bank account for insurance claim settlements and payouts
          </p>
        </div>
        <button
          style={styles.editButton}
          onClick={() => setShowPayoutModal(true)}
          onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
          onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
          <i className="bi bi-pencil-square me-2"></i>
          Edit Payout
        </button>
      </div>
    </div>

    {payoutDetails?.accountNumber ? (
      <div style={styles.infoCard}>
        <div className="d-flex align-items-center mb-4">
          <div style={styles.iconBadge}>
            <i className="bi bi-bank"></i>
          </div>
          <div className="ms-3">
            <h6 className="fw-bold mb-0 text-dark">Primary Banking Account</h6>
            <small className="text-muted">All claim settlements will be processed to this account</small>
          </div>
        </div>
        <div className="row">
          <DetailItem 
            label="Account Holder Name" 
            value={payoutDetails.accountHolderName} 
            size={6} 
            boldLabel={true} 
            icon="bi-person-badge" 
          />
          <DetailItem 
            label="Bank Name" 
            value={payoutDetails.bankName} 
            size={6} 
            icon="bi-bank" 
          />
          <DetailItem 
            label="Account Number" 
            value={payoutDetails.accountNumber} 
            size={4} 
            icon="bi-credit-card-2-front" 
          />
          <DetailItem 
            label="IFSC Code" 
            value={payoutDetails.ifscCode} 
            size={4} 
            icon="bi-hash" 
          />
          <DetailItem 
            label="Branch Name" 
            value={payoutDetails.branchName} 
            size={4} 
            icon="bi-building" 
          />
        </div>
      </div>
    ) : (
      <div style={styles.emptyState}>
        <div className="mb-3">
          <i className="bi bi-wallet2" style={{ fontSize: '3rem', color: '#dee2e6' }}></i>
        </div>
        <h6 className="fw-semibold mb-2" style={{ color: '#6c757d' }}>No Payout Details</h6>
        <p className="text-muted mb-3" style={{ fontSize: '0.9rem' }}>
          You haven't added your bank account details for claim settlements yet.
        </p>
        <button
          className="btn btn-primary"
          onClick={() => setShowPayoutModal(true)}
          style={{ borderRadius: '8px', fontWeight: '600' }}
        >
          <i className="bi bi-plus-circle-fill me-2"></i>
          Add Bank Details
        </button>
      </div>
    )}
  </>
);

export default PayoutTab;
