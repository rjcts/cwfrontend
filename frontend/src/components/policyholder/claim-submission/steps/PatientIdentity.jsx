import React from 'react';
import { getFullName, formatAddress } from '../../../../utils/formatters';

const PatientIdentity = ({ user, policy }) => {
  // Safety check to ensure data exists
  if (!user || !policy) return <div className="p-4 text-center text-muted">Loading details...</div>;

  const { account, personal } = user;

  return (
    <div className="container-fluid px-0">
      
      {/* Section 1: Policy Information */}
      <div className="mb-4">
        <h5 className="text-secondary fw-bold mb-3">
          <i className="bi bi-shield-check me-2 text-success"></i>Current Policy Details
        </h5>
        <div className="card border-0 bg-light shadow-sm" style={{ borderRadius: '12px' }}>
          <div className="card-body">
            <div className="row g-3">
              <div className="col-md-4">
                <small className="text-muted d-block">Policy Name</small>
                <span className="fw-bold text-primary">{policy.policyName}</span>
              </div>
              <div className="col-md-4">
                <small className="text-muted d-block">Policy Number</small>
                <span className="fw-bold">{policy.policyNumber}</span>
              </div>
              <div className="col-md-4">
                <small className="text-muted d-block">Coverage Amount</small>
                <span className="fw-bold text-success">{policy.coverageAmount}</span>
              </div>
              <div className="col-12">
                <hr className="my-2 opacity-25" />
                <div className="d-flex justify-content-between align-items-center">
                   <small className="text-muted italic">Status: <span className="text-success fw-bold">Active</span></small>
                   <small className="text-muted italic">Valid until: {policy.endDate}</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: Policyholder Information */}
      <div className="mb-2">
        <h5 className="text-secondary fw-bold mb-3">
          <i className="bi bi-person-vcard me-2"></i>Policyholder Details
        </h5>
        
        <div className="card border-0 shadow-sm overflow-hidden" style={{ borderRadius: '12px' }}>
          <div className="card-body p-4">
            <div className="row align-items-start">
              
              {/* Image Section */}
              <div className="col-md-auto text-center mb-3 mb-md-0">
                <img 
                  src={personal.photo} 
                  alt="User Profile" 
                  className="rounded border border-3 border-light shadow-sm"
                  style={{ width: '110px', height: '110px', objectFit: 'cover' }}
                />
              </div>
              
              {/* Details Section */}
              <div className="col-md">
                <div className="row g-3">
                  {/* Name */}
                  <div className="col-12">
                    <small className="text-muted d-block text-uppercase small">Full Name</small>
                    <h5 className="fw-bold text-dark mb-0">{getFullName(personal.name)}</h5>
                  </div>

                  {/* DOB & Gender */}
                  <div className="col-sm-4">
                    <small className="text-muted d-block text-uppercase small">Date of Birth</small>
                    <span className="fw-semibold">{personal.dateOfBirth}</span>
                  </div>
                  <div className="col-sm-4 border-start-md">
                    <small className="text-muted d-block text-uppercase small">Gender</small>
                    <span className="fw-semibold text-capitalize">{personal.gender}</span>
                  </div>

                  {/* Address */}
                  <div className="col-12 mt-3 pt-2 border-top">
                    <small className="text-muted d-block text-uppercase small">Registered Address</small>
                    <span className="fw-semibold text-secondary">
                      { formatAddress(personal.address) }
                    </span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>

      {/* Contact Verification Alert */}
      <div className="alert alert-info mt-4 border-0 shadow-sm d-flex align-items-center">
        <i className="bi bi-info-circle-fill me-3 fs-5"></i>
        <div className="small text-dark">
          Please confirm these identity details match your hospital records. 
          Updates will be sent to <strong>{account.emailId}</strong>.
        </div>
      </div>

    </div>
  );
};

export default PatientIdentity;