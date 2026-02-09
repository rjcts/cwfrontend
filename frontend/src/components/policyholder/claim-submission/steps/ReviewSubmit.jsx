import { useFormContext } from 'react-hook-form';
import { getFullName, formatCurrency } from '../../../../utils/formatters';

const ReviewSubmit = ({ user, policy, formData }) => {
  const { register, formState: { errors } } = useFormContext();

  // Destructuring for easier access
  const { patientName, patients, hospitalDetails, treatmentDetails, billing, attachedDocuments } = formData;

  // Get patients info - lookup from policy insuredMembers or use policyholder
  const getPatientsInfo = () => {
    // For individual policies or when no patientName is selected, show the policyholder (Self)
    if (!patientName || patientName === '-' || patientName.trim() === '') {
      return [{
        name: getFullName(user?.personal) || 'N/A',
        dob: user?.personal?.dateOfBirth || user?.personal?.dob,
        relationship: 'Self'
      }];
    }
    
    // For non-individual policies, lookup from insured members
    if (policy?.insuredMembers && policy.insuredMembers.length > 0) {
      // patientName can be a single name or comma-separated names
      const patientNames = patientName.split(',').map(n => n.trim()).filter(n => n && n !== '-');
      
      if (patientNames.length === 0) {
        // If no valid patient names, show policyholder
        return [{
          name: getFullName(user?.personal) || 'N/A',
          dob: user?.personal?.dateOfBirth || user?.personal?.dob,
          relationship: 'Self'
        }];
      }
      
      const results = patientNames.map(name => {
        // Find member by name
        const member = policy.insuredMembers.find(m => {
          const memberName = m.name || `${m.firstName} ${m.lastName}`.trim();
          return memberName === name;
        });
        
        if (member) {
          return {
            name: member.name || name,
            dob: member.dateOfBirth || member.dob,
            relationship: member.relationship || 'N/A'
          };
        }
        
        // If no match found, return the name we have
        return {
          name: name || 'N/A',
          dob: 'N/A',
          relationship: 'N/A'
        };
      });
      
      return results;
    }
    
    // Fallback: show policyholder for individual policies
    return [{
      name: getFullName(user?.personal) || 'N/A',
      dob: user?.personal?.dateOfBirth || user?.personal?.dob,
      relationship: 'Self'
    }];
  };

  const patientsInfo = getPatientsInfo();

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  // Calculate number of days
  const calculateNoOfDays = () => {
    if (!hospitalDetails?.admissionDate || !hospitalDetails?.dischargeDate) return 0;
    const admission = new Date(hospitalDetails.admissionDate);
    const discharge = new Date(hospitalDetails.dischargeDate);
    return Math.ceil((discharge - admission) / (1000 * 60 * 60 * 24));
  };

  // Calculate total amount: totalBillAmount + (noOfDays * roomRentPerDay)
  const noOfDays = calculateNoOfDays();
  const roomRentTotal = noOfDays * Number(billing?.roomRentPerDay || 0);
  const calculatedTotalAmount = Number(billing?.totalBillAmount || 0) + roomRentTotal;

  return (
    <div className="container-fluid px-0">
      {/* Header */}
      <div className="mb-4">
        <h4 className="fw-bold mb-1" style={{ color: '#2c3e50' }}>
          Review Your Claim
        </h4>
        <p className="text-muted mb-0">Please verify all details before submitting your claim</p>
      </div>

      {/* Main Content */}
      <div className="row g-3">
        {/* Patient Information */}
        <div className="col-12">
          <div className="card border-0 shadow-sm">
            <div className="card-body p-4">
              <h6 className="fw-bold mb-3 text-primary">
                <i className="bi bi-person-fill me-2"></i>Patient Information
              </h6>
              
              {patientsInfo.map((patientInfo, index) => (
                <div key={index} className={`${index > 0 ? 'mt-3 pt-3 border-top' : ''}`}>
                  <div className="row g-3">
                    <div className="col-md-4">
                      <label className="small text-muted mb-1">Name</label>
                      <p className="mb-0 fw-semibold">
                        {patientInfo.name && patientInfo.name !== '-' ? patientInfo.name : 'N/A'}
                      </p>
                    </div>
                    <div className="col-md-4">
                      <label className="small text-muted mb-1">Date of Birth</label>
                      <p className="mb-0 fw-semibold">{formatDate(patientInfo.dob)}</p>
                    </div>
                    <div className="col-md-4">
                      <label className="small text-muted mb-1">Relationship</label>
                      <p className="mb-0 fw-semibold">{patientInfo.relationship || 'N/A'}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Hospital & Treatment Details */}
        <div className="col-md-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body p-4">
              <h6 className="fw-bold mb-3 text-primary">
                <i className="bi bi-hospital me-2"></i>Hospital Details
              </h6>
              
              <div className="mb-3">
                <label className="small text-muted mb-1">Hospital Name</label>
                <p className="mb-0 fw-semibold">{hospitalDetails?.name || 'N/A'}</p>
              </div>
              
              <div className="row g-3">
                <div className="col-6">
                  <label className="small text-muted mb-1">City</label>
                  <p className="mb-0 fw-semibold">{hospitalDetails?.city || 'N/A'}</p>
                </div>
                <div className="col-6">
                  <label className="small text-muted mb-1">Doctor</label>
                  <p className="mb-0 fw-semibold">Dr. {hospitalDetails?.doctorName || 'N/A'}</p>
                </div>
                <div className="col-6">
                  <label className="small text-muted mb-1">Admission Date</label>
                  <p className="mb-0 fw-semibold">{formatDate(hospitalDetails?.admissionDate)}</p>
                </div>
                <div className="col-6">
                  <label className="small text-muted mb-1">Discharge Date</label>
                  <p className="mb-0 fw-semibold">{formatDate(hospitalDetails?.dischargeDate)}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Treatment Details */}
        <div className="col-md-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body p-4">
              <h6 className="fw-bold mb-3 text-primary">
                <i className="bi bi-clipboard2-pulse me-2"></i>Treatment Details
              </h6>
              
              <div className="mb-3">
                <label className="small text-muted mb-1">Diagnosis</label>
                <p className="mb-0 fw-semibold text-danger">
                  {treatmentDetails?.diagnosis || 'N/A'}
                  {treatmentDetails?.isCritical && (
                    <span className="badge bg-danger ms-2">Critical</span>
                  )}
                </p>
              </div>
              
              <div className="row g-3">
                <div className="col-6">
                  <label className="small text-muted mb-1">Treatment Type</label>
                  <p className="mb-0 fw-semibold">{treatmentDetails?.treatmentType || 'N/A'}</p>
                </div>
                <div className="col-6">
                  <label className="small text-muted mb-1">Room Type</label>
                  <p className="mb-0 fw-semibold">{treatmentDetails?.stayType || 'N/A'}</p>
                </div>
                <div className="col-12">
                  <label className="small text-muted mb-1">Procedure</label>
                  <p className="mb-0 fw-semibold">{treatmentDetails?.procedurePerformed || 'N/A'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Billing Summary */}
        <div className="col-12">
          <div className="card border-0 shadow-sm">
            <div className="card-body p-4">
              <h6 className="fw-bold mb-3 text-primary">
                <i className="bi bi-calculator me-2"></i>Billing Summary
              </h6>
              
              <div className="row g-3 align-items-end">
                <div className="col-md-3">
                  <label className="small text-muted mb-1">Total Bill</label>
                  <h5 className="mb-0 fw-bold">{formatCurrency(billing?.totalBillAmount || 0)}</h5>
                </div>
                <div className="col-md-3">
                  <label className="small text-muted mb-1">Room Rent ({noOfDays} days)</label>
                  <h5 className="mb-0 fw-bold">{formatCurrency(roomRentTotal)}</h5>
                </div>
                <div className="col-md-3">
                  <label className="small text-muted mb-1">Claimed Amount</label>
                  <h5 className="mb-0 fw-bold text-success">{formatCurrency(calculatedTotalAmount)}</h5>
                </div>
                <div className="col-md-3">
                  <div className="p-3 rounded" style={{ backgroundColor: '#f0f7ff' }}>
                    <label className="small text-muted mb-1 d-block">Payout To</label>
                    <p className="mb-0 fw-semibold small">{user?.payoutDetails?.bankName}</p>
                    <p className="mb-0 text-muted" style={{ fontSize: '0.75rem' }}>
                      A/C: •••• {user?.payoutDetails?.accountNumber?.slice(-4)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Documents */}
        <div className="col-12">
          <div className="card border-0 shadow-sm">
            <div className="card-body p-4">
              <h6 className="fw-bold mb-3 text-primary">
                <i className="bi bi-paperclip me-2"></i>Uploaded Documents ({attachedDocuments?.length || 0})
              </h6>
              
              {attachedDocuments && attachedDocuments.length > 0 ? (
                <div className="row g-2">
                  {attachedDocuments.map((doc, idx) => (
                    <div key={idx} className="col-md-3 col-sm-6">
                      <div className="d-flex align-items-center p-2 border rounded">
                        <i className={`bi ${
                          doc.name?.endsWith('.pdf') 
                            ? 'bi-file-earmark-pdf text-danger' 
                            : 'bi-file-earmark-image text-primary'
                        } fs-4 me-2`}></i>
                        <div className="flex-grow-1" style={{ minWidth: 0 }}>
                          <div className="small fw-semibold text-truncate" title={doc.name}>
                            {doc.name || 'Document'}
                          </div>
                          <small className="text-muted">
                            {((doc.size || 0) / 1024 / 1024).toFixed(1)} MB
                          </small>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-3 text-muted">
                  <i className="bi bi-inbox fs-3 d-block mb-2"></i>
                  <small>No documents uploaded</small>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Declaration - At Bottom */}
        <div className="col-12">
          <div className="card border-0 shadow-sm" style={{ borderLeft: '4px solid #0d6efd' }}>
            <div className="card-body p-4">
              <h6 className="fw-bold mb-3 text-primary">
                <i className="bi bi-shield-check me-2"></i>Declaration
              </h6>
              
              <div className="form-check">
                <input 
                  {...register("isConfirmed", {
                    required: "You must confirm the declaration before submitting"
                  })}
                  className={`form-check-input ${errors.isConfirmed ? 'is-invalid' : ''}`}
                  type="checkbox" 
                  id="confirmData"
                  style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                />
                <label className="form-check-label ms-2" htmlFor="confirmData" style={{ cursor: 'pointer', lineHeight: '1.6' }}>
                  I hereby declare that all the information provided above is true and accurate to the best of my knowledge. 
                  I understand that any false or misleading information may result in claim rejection and legal action. 
                  I authorize the insurance company to verify the details with the hospital and medical professionals.
                </label>
                {errors.isConfirmed && (
                  <div className="invalid-feedback d-block">
                    {errors.isConfirmed.message}
                  </div>
                )}
              </div>
              
              <div className="mt-3 p-3 rounded" style={{ backgroundColor: '#fff3cd', border: '1px solid #ffc107' }}>
                <div className="d-flex align-items-start">
                  <i className="bi bi-exclamation-triangle-fill text-warning me-2 mt-1"></i>
                  <small>
                    <strong>Important:</strong> Please review all information carefully before submission. 
                    Claims typically take 48-72 hours for processing. You will receive updates via email.
                  </small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReviewSubmit;