import React from 'react';
import { formatAddress } from '../../../utils/formatters.js';

const styles = {
  headerSection: {
    background: '#667eea',
    padding: '1.5rem',
    borderRadius: '12px',
    marginBottom: '1.5rem',
    color: 'white',
    boxShadow: '0 4px 12px rgba(102,126,234,0.2)'
  },
  sectionCard: {
    background: '#ffffff',
    borderRadius: '12px',
    padding: '1.5rem',
    marginBottom: '1.5rem',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
    border: '1px solid #e9ecef'
  },
  sectionHeader: {
    background: '#f8f9fa',
    padding: '0.75rem 1rem',
    borderRadius: '8px',
    marginBottom: '1rem',
    borderLeft: '4px solid #667eea'
  },
  infoRow: {
    background: 'white',
    borderRadius: '8px',
    padding: '1rem',
    marginBottom: '0.75rem',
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
  }
};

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

const buildAddressString = (address) => {
  if (!address) return '';
  const parts = [
    address.roomNo,
    address.street,
    address.city,
    address.state,
    address.zipCode
  ].filter(Boolean);
  return parts.join(', ');
};

const formatEnumValue = (value) => {
  if (!value) return '';
  return value
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
};

const NomineeTab = ({ nomineeDetails, setShowNomineeModal }) => (
  <>
    <div style={styles.headerSection}>
      <div className="d-flex justify-content-between align-items-center">
        <div>
          <h5 className="mb-1 fw-bold">
            <i className="bi bi-person-vcard-fill me-2"></i>
            Nominee & Beneficiary Details
          </h5>
          <p className="mb-0 opacity-75" style={{ fontSize: '0.85rem' }}>
            Designated beneficiary for insurance claims and settlements
          </p>
        </div>
        <button
          style={styles.editButton}
          onClick={() => setShowNomineeModal(true)}
          onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
          onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
          <i className="bi bi-pencil-square me-2"></i>
          Edit Nominee
        </button>
      </div>
    </div>
    
    {nomineeDetails?.name ? (
      <>
        <div style={styles.sectionCard}>
          <div style={styles.sectionHeader}>
            <h6 className="fw-bold mb-0 text-dark">
              <i className="bi bi-person-badge-fill me-2 text-primary"></i>
              Personal Information
            </h6>
          </div>
          <div className='row'>
            <DetailItem label="Nominee Name" value={nomineeDetails.name} size={4} boldLabel={true} icon="bi-person-fill" />
            <DetailItem label="Relationship" value={nomineeDetails.relation} size={4} icon="bi-people-fill" />
            <DetailItem label="Contact Number" value={nomineeDetails.contactNo} size={4} icon="bi-telephone-fill" />
            <DetailItem label="Date of Birth" value={nomineeDetails.dob} size={4} icon="bi-calendar-heart" />
            <DetailItem label="Gender" value={formatEnumValue(nomineeDetails.gender)} size={4} icon="bi-gender-ambiguous" />
            <DetailItem label="Martial Status" value={formatEnumValue(nomineeDetails.martialStatus)} size={4} icon="bi-heart-fill" />
            <DetailItem label="Room/Flat No" value={nomineeDetails.address?.roomNo} size={4} icon="bi-door-closed" />
            <DetailItem label="Street/Locality" value={nomineeDetails.address?.street} size={4} icon="bi-geo-alt-fill" />
            <DetailItem label="City" value={nomineeDetails.address?.city} size={4} icon="bi-building" />
            <DetailItem label="State" value={nomineeDetails.address?.state} size={4} icon="bi-map" />
            <DetailItem label="ZIP Code" value={nomineeDetails.address?.zipCode} size={4} icon="bi-mailbox" />
          </div>
        </div>

        {nomineeDetails.bankDetails && (
          <div style={styles.sectionCard}>
            <div style={styles.sectionHeader}>
              <h6 className="fw-bold mb-0 text-dark">
                <i className="bi bi-bank2 me-2 text-success"></i>
                Banking Information
                <span className="badge bg-info ms-2" style={{ fontSize: '0.7rem', fontWeight: '500' }}>
                  For Claim Settlements
                </span>
              </h6>
            </div>
            <div className='row'>
              <DetailItem label="Account Holder Name" value={nomineeDetails.bankDetails.accountHolderName} size={6} boldLabel={true} icon="bi-person-badge" />
              <DetailItem label="Bank Name" value={nomineeDetails.bankDetails.bankName} size={6} icon="bi-bank" />
              <DetailItem label="Account Number" value={nomineeDetails.bankDetails.accountNumber} size={4} icon="bi-credit-card-2-front" />
              <DetailItem label="IFSC Code" value={nomineeDetails.bankDetails.ifscCode} size={4} icon="bi-hash" />
              <DetailItem label="Branch Name" value={nomineeDetails.bankDetails.branchName} size={4} icon="bi-building" />
            </div>
          </div>
        )}
      </>
    ) : (
      <div style={styles.emptyState}>
        <div className="mb-3">
          <i className="bi bi-person-x" style={{ fontSize: '3rem', color: '#dee2e6' }}></i>
        </div>
        <h6 className="fw-semibold mb-2" style={{ color: '#6c757d' }}>No Nominee Assigned</h6>
        <p className="text-muted mb-3" style={{ fontSize: '0.9rem' }}>
          You haven't designated a nominee for your insurance policies yet.
        </p>
        <button
          className="btn btn-primary"
          onClick={() => setShowNomineeModal(true)}
          style={{ borderRadius: '8px', fontWeight: '600' }}
        >
          <i className="bi bi-plus-circle-fill me-2"></i>
          Add Nominee Details
        </button>
      </div>
    )}
  </>
);

export default NomineeTab;

