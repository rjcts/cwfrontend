import  { useState } from 'react';
import { getFullName, formatCurrency } from '../../../../utils/formatters';

const ReviewSubmit = ({ user, policy, formData }) => {
  const [isConfirmed, setIsConfirmed] = useState(false);

  // Destructuring for easier access
  const { hospitalDetails, treatmentDetails, billing, attachedDocuments, selectedPatients } = formData;

  // Get patients info - use selectedPatients array
  const patientsInfo = selectedPatients && selectedPatients.length > 0 
    ? selectedPatients 
    : [{
        name: getFullName(user?.personal?.name),
        dob: user?.personal?.dateOfBirth || user?.personal?.dob,
        relationship: 'Self'
      }];

  // Calculate total amount
  const totalAmount = Number(billing?.totalBillAmount || 0);
  const claimedAmount = Number(billing?.claimedAmount || 0);

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  // Calculate stay duration
  const calculateStayDuration = () => {
    if (!hospitalDetails?.admissionDate || !hospitalDetails?.dischargeDate) return 'N/A';
    const admission = new Date(hospitalDetails.admissionDate);
    const discharge = new Date(hospitalDetails.dischargeDate);
    const days = Math.ceil((discharge - admission) / (1000 * 60 * 60 * 24));
    return `${days} day${days !== 1 ? 's' : ''}`;
  };

  return (
    <div className="container-fluid px-0">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h5 className="text-secondary fw-bold mb-0">
          <i className="bi bi-clipboard-check me-2" style={{ color: '#667eea' }}></i>Review & Submit
        </h5>
        
      </div>

      <div className="row g-4">
        {/* Left Column: Patient & Treatment Details */}
        <div className="col-lg-8">
          {/* Patient & Policy Card */}
          <div className="card border-0 shadow-sm mb-4" style={{ borderRadius: '12px' }}>
            <div className="card-body p-4">
              <h6 className="fw-bold mb-3 pb-2 border-bottom" style={{ color: '#667eea' }}>
                <i className="bi bi-people-fill me-2"></i>Patient Information ({patientsInfo.length} {patientsInfo.length === 1 ? 'Patient' : 'Patients'})
              </h6>
              
              {patientsInfo.map((patientInfo, index) => (
                <div key={index} className={`${index > 0 ? 'mt-4 pt-4 border-top' : ''}`}>
                  <div className="d-flex align-items-center mb-3">
                    <span className="badge bg-primary me-2">Patient {index + 1}</span>
                    <h6 className="mb-0 fw-bold">{patientInfo.name}</h6>
                  </div>
                  
                  <div className="row g-3">
                    <div className="col-md-6">
                      <small className="text-muted d-block mb-1">
                        <i className="bi bi-calendar3 me-1"></i>Date of Birth
                      </small>
                      <span className="fw-semibold">{formatDate(patientInfo.dob)}</span>
                    </div>
                    <div className="col-md-6">
                      <small className="text-muted d-block mb-1">
                        <i className="bi bi-people me-1"></i>Relationship
                      </small>
                      <span className="fw-semibold">{patientInfo.relationship}</span>
                    </div>
                    
                    {patientInfo.preExistingDiseases && patientInfo.preExistingDiseases.length > 0 && patientInfo.preExistingDiseases[0] !== 'None' && (
                      <div className="col-12">
                        <small className="text-muted d-block mb-2">
                          <i className="bi bi-clipboard2-pulse me-1"></i>Pre-existing Conditions
                        </small>
                        <div className="d-flex flex-wrap gap-1">
                          {patientInfo.preExistingDiseases.map((disease, idx) => (
                            <span key={idx} className="badge bg-danger-subtle text-danger">
                              {disease}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              
              <div className="mt-3 pt-3 border-top">
                <h6 className="fw-bold mb-3" style={{ color: '#667eea' }}>
                  <i className="bi bi-shield-check me-2"></i>Policy Information
                </h6>
                <div className="row g-3">
                  <div className="col-md-6">
                    <small className="text-muted d-block mb-1">
                      <i className="bi bi-file-earmark-text me-1"></i>Policy Number
                    </small>
                    <span className="fw-semibold font-monospace">{policy?.policyNumber}</span>
                  </div>
                  <div className="col-md-6">
                    <small className="text-muted d-block mb-1">
                      <i className="bi bi-shield-fill-check me-1"></i>Policy Type
                    </small>
                    <span className="badge bg-success-subtle text-success">{policy?.policyType}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Hospital & Treatment Card */}
          <div className="card border-0 shadow-sm mb-4" style={{ borderRadius: '12px' }}>
            <div className="card-body p-4">
              <h6 className="fw-bold mb-3 pb-2 border-bottom" style={{ color: '#667eea' }}>
                <i className="bi bi-hospital me-2"></i>Hospital & Treatment Details
              </h6>
              <div className="row g-3 mb-3">
                <div className="col-md-8">
                  <small className="text-muted d-block mb-1">
                    <i className="bi bi-building me-1"></i>Hospital Name
                  </small>
                  <span className="fw-bold">{hospitalDetails?.name || 'N/A'}</span>
                </div>
                <div className="col-md-4">
                  <small className="text-muted d-block mb-1">
                    <i className="bi bi-geo-alt me-1"></i>City
                  </small>
                  <span className="fw-semibold">{hospitalDetails?.city || 'N/A'}</span>
                </div>
                <div className="col-md-12">
                  <small className="text-muted d-block mb-1">
                    <i className="bi bi-person-badge me-1"></i>Treating Doctor
                  </small>
                  <span className="fw-semibold">Dr. {hospitalDetails?.doctorName || 'N/A'}</span>
                </div>
                <div className="col-md-4">
                  <small className="text-muted d-block mb-1">
                    <i className="bi bi-calendar-event me-1"></i>Admission Date
                  </small>
                  <span className="fw-semibold">{formatDate(hospitalDetails?.admissionDate)}</span>
                </div>
                <div className="col-md-4">
                  <small className="text-muted d-block mb-1">
                    <i className="bi bi-calendar-check me-1"></i>Discharge Date
                  </small>
                  <span className="fw-semibold">{formatDate(hospitalDetails?.dischargeDate)}</span>
                </div>
                <div className="col-md-4">
                  <small className="text-muted d-block mb-1">
                    <i className="bi bi-hourglass-split me-1"></i>Stay Duration
                  </small>
                  <span className="fw-semibold text-primary">{calculateStayDuration()}</span>
                </div>
              </div>

              {/* Treatment Info */}
              <div className="p-3 rounded-3 mt-3" style={{ backgroundColor: '#f8f9fa' }}>
                <div className="row g-3">
                  <div className="col-md-12">
                    <small className="text-muted d-block mb-1">
                      <i className="bi bi-clipboard2-pulse me-1"></i>Diagnosis
                    </small>
                    <span className="fw-bold text-danger">{treatmentDetails?.diagnosis || 'N/A'}</span>
                    {treatmentDetails?.isCritical && (
                      <span className="badge bg-danger ms-2">Critical</span>
                    )}
                  </div>
                  <div className="col-md-6">
                    <small className="text-muted d-block mb-1">
                      <i className="bi bi-heart-pulse me-1"></i>Treatment Type
                    </small>
                    <span className="fw-semibold">{treatmentDetails?.treatmentType || 'N/A'}</span>
                  </div>
                  <div className="col-md-6">
                    <small className="text-muted d-block mb-1">
                      <i className="bi bi-door-open me-1"></i>Room Category
                    </small>
                    <span className="fw-semibold">{treatmentDetails?.stayType || 'N/A'}</span>
                  </div>
                  <div className="col-md-12">
                    <small className="text-muted d-block mb-1">
                      <i className="bi bi-activity me-1"></i>Procedure Performed
                    </small>
                    <p className="mb-0 fw-normal" style={{ fontSize: '0.9rem' }}>
                      {treatmentDetails?.procedurePerformed || 'N/A'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Billing Information Card */}
          <div className="card border-0 shadow-sm mb-4" style={{ borderRadius: '12px' }}>
            <div className="card-body p-4">
              <h6 className="fw-bold mb-3 pb-2 border-bottom" style={{ color: '#667eea' }}>
                <i className="bi bi-calculator me-2"></i>Billing Details
              </h6>
              <div className="row g-3">
                <div className="col-md-4">
                  <div className="p-3 rounded-3 text-center" style={{ backgroundColor: '#e7f3ff' }}>
                    <small className="text-muted d-block mb-1">Total Bill Amount</small>
                    <h6 className="fw-bold mb-0 text-primary">
                      {formatCurrency(billing?.totalBillAmount || 0)}
                    </h6>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="p-3 rounded-3 text-center" style={{ backgroundColor: '#fff3e7' }}>
                    <small className="text-muted d-block mb-1">Room Rent/Day</small>
                    <h6 className="fw-bold mb-0 text-warning">
                      {formatCurrency(billing?.roomRentPerDay || 0)}
                    </h6>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="p-3 rounded-3 text-center" style={{ backgroundColor: '#e7ffe7' }}>
                    <small className="text-muted d-block mb-1">Claimed Amount</small>
                    <h6 className="fw-bold mb-0 text-success">
                      {formatCurrency(billing?.claimedAmount || 0)}
                    </h6>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Uploaded Documents Card */}
          <div className="card border-0 shadow-sm" style={{ borderRadius: '12px' }}>
            <div className="card-body p-4">
              <h6 className="fw-bold mb-3 pb-2 border-bottom" style={{ color: '#667eea' }}>
                <i className="bi bi-paperclip me-2"></i>Uploaded Documents
              </h6>
              {attachedDocuments && attachedDocuments.length > 0 ? (
                <div className="row g-2">
                  {attachedDocuments.map((file, idx) => (
                    <div key={idx} className="col-md-6">
                      <div className="d-flex align-items-center p-2 rounded-3 border">
                        <i className={`bi ${
                          file.name.endsWith('.pdf') 
                            ? 'bi-file-earmark-pdf text-danger' 
                            : 'bi-file-earmark-image text-success'
                        } fs-4 me-2`}></i>
                        <div className="flex-grow-1" style={{ minWidth: 0 }}>
                          <div className="small fw-semibold text-truncate">{file.name}</div>
                          <small className="text-muted">
                            {(file.size / 1024 / 1024).toFixed(2)} MB
                          </small>
                        </div>
                        <i className="bi bi-check-circle-fill text-success"></i>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center p-3 bg-light rounded-3">
                  <i className="bi bi-exclamation-triangle text-warning fs-3"></i>
                  <p className="mb-0 mt-2 text-muted small">No documents uploaded</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Summary & Actions */}
        <div className="col-lg-4">
          {/* Total Claim Amount Card */}
          <div className="card border-0 shadow-sm mb-4" style={{ borderRadius: '12px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
            <div className="card-body p-4 text-center text-white">
              <small className="text-white-50 text-uppercase fw-bold d-block mb-2">
                <i className="bi bi-cash-stack me-1"></i>Claimed Amount
              </small>
              <h2 className="display-5 fw-bold mb-0">{formatCurrency(claimedAmount || totalAmount)}</h2>
              <small className="text-white-50 mt-2 d-block">Subject to verification</small>
            </div>
          </div>

          {/* Payout Details Card */}
          <div className="card border-0 shadow-sm mb-4" style={{ borderRadius: '12px' }}>
            <div className="card-body p-4">
              <h6 className="fw-bold mb-3" style={{ color: '#667eea' }}>
                <i className="bi bi-bank2 me-2"></i>Payout Destination
              </h6>
              <div className="p-3 rounded-3" style={{ backgroundColor: '#f8f9fa' }}>
                <div className="d-flex align-items-center mb-3">
                  <div className="rounded-circle p-2 me-3" style={{ backgroundColor: '#667eea', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <i className="bi bi-bank text-white"></i>
                  </div>
                  <div>
                    <div className="fw-bold">{user?.payoutDetails?.bankName}</div>
                    <small className="text-muted">{user?.payoutDetails?.branchName}</small>
                  </div>
                </div>
                <div className="small">
                  <div className="d-flex justify-content-between mb-2">
                    <span className="text-muted">Account Number:</span>
                    <span className="fw-semibold">•••• {user?.payoutDetails?.accountNumber?.slice(-4)}</span>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span className="text-muted">IFSC Code:</span>
                    <span className="fw-semibold">{user?.payoutDetails?.ifscCode}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Declaration Card */}
          <div className="card border-0 shadow-sm" style={{ borderRadius: '12px', borderLeft: '4px solid #667eea' }}>
            <div className="card-body p-4">
              <h6 className="fw-bold mb-3" style={{ color: '#667eea' }}>
                <i className="bi bi-shield-check me-2"></i>Declaration
              </h6>
              <div className="form-check mb-3">
                <input 
                  className="form-check-input" 
                  type="checkbox" 
                  id="confirmData" 
                  checked={isConfirmed}
                  onChange={(e) => setIsConfirmed(e.target.checked)}
                  required 
                />
                <label className="form-check-label small" htmlFor="confirmData">
                  I hereby confirm that all the information provided is accurate and the documents uploaded are genuine. I understand that any false information may lead to claim rejection.
                </label>
              </div>
              <div className="alert alert-warning border-0 mb-0 small p-2">
                <i className="bi bi-exclamation-circle me-1"></i>
                <strong>Note:</strong> Review all details carefully before submission.
              </div>
            </div>
          </div>

          {/* Processing Info */}
          <div className="alert border-0 mt-3 small p-3" style={{ backgroundColor: '#e7f3ff', borderRadius: '12px' }}>
            <i className="bi bi-info-circle-fill me-2" style={{ color: '#667eea' }}></i>
            <strong>Processing Time:</strong> Claims are typically reviewed within 48-72 hours. You'll receive email updates at <strong>{user?.email}</strong>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReviewSubmit;