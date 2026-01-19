import {  useEffect } from 'react';
import { useFormContext, Controller } from 'react-hook-form';
import { getFullName, formatCurrency } from '../../../../utils/formatters';

const PatientIdentity = ({ user, policy }) => {
  const { control, setValue, watch } = useFormContext();
  const selectedPatients = watch('selectedPatients'); 
  
  // Check if policy is NOT Individual (includes Family Floater, Senior Citizen, etc.)
  const isNonIndividual = policy?.policyType && policy.policyType !== 'Individual';
  
  // Create self member object for policyholder
  const getSelfMember = () => {
    if (!user?.personal) return null;
    
    // Get pre-existing diseases from policy if available
    const userPolicy = user?.registeredPolicies?.find(p => p.policyNumber === policy.policyNumber);
    const selfMemberData = userPolicy?.insuredMembers?.find(m => m.relationship === 'Self');
    
    return {
      memberId: selfMemberData?.memberId || 'SELF',
      name: getFullName(user.personal.name),
      relationship: 'Self',
      dob: user.personal.dateOfBirth || user.personal.dob,
      preExistingDiseases: selfMemberData?.preExistingDiseases || []
    };
  };
  
  // Initialize selected patients on component mount
  useEffect(() => {
    if (!user || !policy) return;
    
    // Only run once on mount, not when selectedPatients changes
    if (selectedPatients && selectedPatients.length > 0) return;
    
    if (!isNonIndividual && user.personal) {
      // For individual plans, use policyholder details
      const selfMember = getSelfMember();
      if (selfMember) {
        setValue('selectedPatients', [selfMember]);
      }
    }
    // For non-individual plans (Family Floater, etc.), leave empty (user will select)
  }, [isNonIndividual, policy, user, setValue]); // Removed selectedPatients from dependencies

  // Safety check to ensure data exists - after all hooks
  if (!user || !policy) {
    return <div className="p-4 text-center text-muted">Loading details...</div>;
  }

  const { id, personal } = user;
  
  // Format validity dates
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  return (
    <div className="container-fluid px-0">
      
      {/* Policyholder Information - Minimal */}
      <div className="alert alert-light border mb-4 d-flex align-items-center justify-content-between">
        <div className="d-flex align-items-center">
          <i className="bi bi-person-badge me-3 fs-5 text-primary"></i>
          <div>
            <small className="text-muted d-block">Policyholder</small>
            <span className="fw-bold">{getFullName(personal.name)}</span>
            <span className="text-muted ms-2">| ID: <span className="font-monospace">{id}</span></span>
          </div>
        </div>
        <div className="text-end">
          <small className="text-muted d-block">Contact</small>
          <span className="fw-semibold">{personal.mobileNo}</span>
        </div>
      </div>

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
                <span className="fw-bold text-primary">{policy.policyName || 'Health Insurance'}</span>
              </div>
              <div className="col-md-4">
                <small className="text-muted d-block">Policy Number</small>
                <span className="fw-bold">{policy.policyNumber}</span>
              </div>
              <div className="col-md-4">
                <small className="text-muted d-block">Coverage Amount</small>
                <span className="fw-bold text-success">
                  {policy.coverageAmount 
                    ? formatCurrency(policy.coverageAmount)
                    : formatCurrency(policy.totalSumInsured || 0)
                  }
                </span>
              </div>
              <div className="col-md-6">
                <small className="text-muted d-block">Remaining Balance</small>
                <span className="fw-semibold text-info">
                  {formatCurrency(policy.remainingBalance || policy.totalSumInsured || 0)}
                </span>
              </div>
              <div className="col-md-6">
                <small className="text-muted d-block">Policy Type</small>
                <span className="fw-semibold">
                  {policy.policyType || policy.sumInsuredType || 'Individual'}
                </span>
              </div>
              <div className="col-12">
                <hr className="my-2 opacity-25" />
                <div className="d-flex justify-content-between align-items-center">
                   <small className="text-muted">
                     Status: <span className={`fw-bold ${policy.status === 'Active' ? 'text-success' : 'text-warning'}`}>
                       {policy.status || 'Active'}
                     </span>
                   </small>
                   <small className="text-muted">
                     Valid: {formatDate(policy.validity?.startDate)} - {formatDate(policy.validity?.endDate)}
                   </small>
                </div>
              </div>
              
              {/* Insured Members Section */}
              {policy.insuredMembers && policy.insuredMembers.length > 0 && (
                <div className="col-12">
                  <hr className="my-2 opacity-25" />
                  <small className="text-muted d-block mb-2">Insured Members:</small>
                  <div className="d-flex flex-wrap gap-2">
                    {policy.insuredMembers.map((member, index) => (
                      <span key={index} className="badge bg-primary-subtle text-primary px-3 py-2">
                        <i className="bi bi-person-fill me-1"></i>
                        {member.name} ({member.relationship})
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Patient Selection/Display Section */}
      <div className="mb-4">
        <h5 className="text-secondary fw-bold mb-3">
          <i className="bi bi-people-fill me-2 text-primary"></i>
          {isNonIndividual ? 'Select Patients for Claim' : 'Patient Details'}
          {isNonIndividual && <span className="text-danger">*</span>}
        </h5>

        {isNonIndividual ? (
          // Non-Individual Plan (Family Floater, etc.): Show selection UI with all insured members
          <Controller
            name="selectedPatients"
            control={control}
            rules={{ 
              validate: (value) => {
                if (!value || value.length === 0) {
                  return "Please select at least one patient for this claim";
                }
                return true;
              }
            }}
            render={({ field, fieldState: { error } }) => {
              // Get insured members from the user's registered policy
              const userPolicy = user?.registeredPolicies?.find(p => p.policyNumber === policy.policyNumber);
              const allMembers = userPolicy?.insuredMembers || [];
              const selectedIds = (field.value || []).map(p => p.memberId);
              
              const togglePatient = (member) => {
                console.log('Toggle clicked for:', member.name, 'memberId:', member.memberId);
                const currentSelected = field.value || [];
                const isSelected = currentSelected.some(p => p.memberId === member.memberId);
                
                if (isSelected) {
                  const updated = currentSelected.filter(p => p.memberId !== member.memberId);
                  console.log('Removing, new selection:', updated);
                  field.onChange(updated);
                } else {
                  const updated = [...currentSelected, member];
                  console.log('Adding, new selection:', updated);
                  field.onChange(updated);
                }
              };

              return (
                <>
                  <div className="card border-0 bg-light shadow-sm" style={{ borderRadius: '12px' }}>
                    <div className="card-body p-4">
                      <p className="text-muted small mb-3">
                        This is a {policy.policyType} plan. Select all patients for whom you're filing this claim:
                      </p>
                      
                      {/* Button Selection Grid */}
                      <div className="row g-3">
                        {allMembers.map((member) => {
                          const isSelected = selectedIds.includes(member.memberId);
                          
                          return (
                            <div key={member.memberId} className="col-md-6 col-lg-4">
                              <div 
                                className={`card border-2 h-100 ${isSelected ? 'border-primary bg-primary bg-opacity-10' : 'border-light'}`}
                                style={{ borderRadius: '12px', transition: 'all 0.3s', cursor: 'pointer' }}
                                onClick={() => {
                                  console.log('Card clicked for:', member.name);
                                  togglePatient(member);
                                }}
                              >
                                <div className="card-body p-3">
                                  <div className="d-flex justify-content-between align-items-start mb-2">
                                    <div className="flex-grow-1">
                                      <h6 className="fw-bold mb-1">{member.name}</h6>
                                      <span className={`badge ${member.relationship === 'Self' ? 'bg-success' : 'bg-secondary'}`}>
                                        {member.relationship}
                                      </span>
                                    </div>
                                    <div
                                      className={`${isSelected ? 'bg-primary' : 'bg-light border'} text-center`}
                                      style={{ 
                                        width: '35px', 
                                        height: '35px', 
                                        borderRadius: '50%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                      }}
                                    >
                                      {isSelected ? (
                                        <i className="bi bi-check-lg text-white fw-bold"></i>
                                      ) : (
                                        <i className="bi bi-plus text-muted"></i>
                                      )}
                                    </div>
                                  </div>
                                  <div className="small text-muted">
                                    <div className="mb-1">
                                      <i className="bi bi-calendar3 me-2"></i>
                                      DOB: {formatDate(member.dob)}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                  {error && (
                    <div className="text-danger small mt-2">
                      <i className="bi bi-exclamation-circle me-1"></i>
                      {error.message}
                    </div>
                  )}
                </>
              );
            }}
          />
        ) : (
          // Individual Plan: Show patient details directly
          <div className="card border-0 bg-light shadow-sm" style={{ borderRadius: '12px' }}>
            <div className="card-body p-4">
              <p className="text-muted small mb-3">
                This is an Individual plan. The policyholder is the patient for this claim:
              </p>
              <div className="row g-3">
                <div className="col-md-6">
                  <small className="text-muted d-block mb-1">
                    <i className="bi bi-person me-1"></i>Patient Name
                  </small>
                  <span className="fw-bold">{getFullName(personal.name)}</span>
                </div>
                <div className="col-md-6">
                  <small className="text-muted d-block mb-1">
                    <i className="bi bi-calendar3 me-1"></i>Date of Birth
                  </small>
                  <span className="fw-semibold">{formatDate(personal.dateOfBirth || personal.dob)}</span>
                </div>
                <div className="col-md-6">
                  <small className="text-muted d-block mb-1">
                    <i className="bi bi-people me-1"></i>Relationship
                  </small>
                  <span className="badge bg-success">Self</span>
                </div>
                <div className="col-md-6">
                  <small className="text-muted d-block mb-1">
                    <i className="bi bi-telephone me-1"></i>Contact
                  </small>
                  <span className="fw-semibold">{personal.mobileNo}</span>
                </div>
                {user?.registeredPolicies?.find(p => p.policyNumber === policy.policyNumber)?.insuredMembers?.[0]?.preExistingDiseases && 
                 user.registeredPolicies.find(p => p.policyNumber === policy.policyNumber).insuredMembers[0].preExistingDiseases.length > 0 &&
                 user.registeredPolicies.find(p => p.policyNumber === policy.policyNumber).insuredMembers[0].preExistingDiseases[0] !== 'None' && (
                  <div className="col-12">
                    <small className="text-muted d-block mb-2">
                      <i className="bi bi-clipboard2-pulse me-1"></i>Pre-existing Conditions
                    </small>
                    <div className="d-flex flex-wrap gap-1">
                      {user.registeredPolicies.find(p => p.policyNumber === policy.policyNumber).insuredMembers[0].preExistingDiseases.map((disease, idx) => (
                        <span key={idx} className="badge bg-warning-subtle text-warning">
                          {disease}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Selected Patients Details - Only for Non-Individual Plans */}
      {isNonIndividual && selectedPatients && selectedPatients.length > 0 && (
        <div className="mb-4">
          <h5 className="text-secondary fw-bold mb-3">
            <i className="bi bi-check-circle me-2 text-success"></i>Selected Patient Details ({selectedPatients.length})
          </h5>
          <div className="card border-0 shadow-sm" style={{ borderRadius: '12px' }}>
            <div className="card-body p-4">
              {selectedPatients.map((patient, index) => (
                <div key={index} className={`${index > 0 ? 'mt-4 pt-4 border-top' : ''}`}>
                  <div className="d-flex align-items-center mb-3">
                    <span className="badge bg-primary me-2">Patient {index + 1}</span>
                    <h6 className="mb-0 fw-bold">{patient.name}</h6>
                    <span className={`badge ${patient.relationship === 'Self' ? 'bg-success' : 'bg-secondary'} ms-2`}>
                      {patient.relationship}
                    </span>
                  </div>
                  <div className="row g-3">
                    <div className="col-md-12">
                      <small className="text-muted d-block mb-1">
                        <i className="bi bi-calendar3 me-1"></i>Date of Birth
                      </small>
                      <span className="fw-semibold">{formatDate(patient.dob)}</span>
                    </div>
                    <div className="col-12">
                      <small className="text-muted d-block mb-2">
                        <i className="bi bi-clipboard2-pulse me-1"></i>Pre-existing Conditions
                      </small>
                      <div className="d-flex flex-wrap gap-1">
                        {patient.preExistingDiseases && patient.preExistingDiseases.length > 0 && patient.preExistingDiseases[0] !== 'None' ? (
                          patient.preExistingDiseases.map((disease, idx) => (
                            <span key={idx} className="badge bg-warning-subtle text-warning">
                              {disease}
                            </span>
                          ))
                        ) : (
                          <span className="badge bg-secondary-subtle text-secondary">None</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default PatientIdentity;