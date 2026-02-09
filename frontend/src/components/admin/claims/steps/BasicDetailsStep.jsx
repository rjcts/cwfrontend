import React from 'react';
import { Button, Form } from 'react-bootstrap';

const BasicDetailsStep = ({ claim, policyholder, policy, basicForm, onNext, onBack }) => {
  const COLORS = {
    border: '#e5e7eb',
    textMain: '#111827',
    textMuted: '#6b7280',
    primary: '#4f46e5',
  };

  // Debug logging
  React.useEffect(() => {
    console.log("=== BasicDetailsStep Props ===");
    console.log("Claim:", claim);
    console.log("Policyholder:", policyholder);
    console.log("Policy:", policy);
  }, [claim, policyholder, policy]);

  // Custom checkbox styles
  const checkboxStyles = `
    .form-check-input {
      width: 1.25rem;
      height: 1.25rem;
      border: 2px solid #d1d5db;
      border-radius: 4px;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .form-check-input:checked {
      background-color: ${COLORS.primary};
      border-color: ${COLORS.primary};
    }
    .form-check-input:focus {
      box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
      border-color: ${COLORS.primary};
    }
    .form-check-label {
      cursor: pointer;
      margin-left: 0.5rem;
    }
  `;

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { 
      day: '2-digit', 
      month: 'short', 
      year: 'numeric' 
    });
  };

  const getFullName = (nameObj) => {
    if (!nameObj) return 'N/A';
    if (typeof nameObj === 'string') return nameObj;
    
    // Handle nested object structure
    if (nameObj.firstName || nameObj.lastName || nameObj.middleName) {
      return `${nameObj.firstName || ''} ${nameObj.middleName || ''} ${nameObj.lastName || ''}`.trim();
    }
    
    // Handle flat structure
    return `${nameObj.firstName || ''} ${nameObj.middleName || ''} ${nameObj.lastName || ''}`.trim() || 'N/A';
  };

  const getAddress = (addressObj) => {
    if (!addressObj) return 'N/A';
    if (typeof addressObj === 'string') return addressObj;
    
    // Handle nested structure
    const parts = [
      addressObj.roomNo,
      addressObj.street,
      addressObj.city,
      addressObj.state,
      addressObj.zipCode
    ].filter(p => p);
    
    if (parts.length === 0) return 'N/A';
    return parts.join(', ');
  };

  const calculateAge = (dob) => {
    if (!dob) return 'N/A';
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  // Reusable component for clean, linear data rows
  const InfoRow = ({ label, value }) => (
    <div style={{ 
      display: 'flex', 
      padding: '10px 0', 
      borderBottom: `1px solid ${COLORS.border}`,
      fontSize: '0.9rem'
    }}>
      <div style={{ width: '220px', color: COLORS.textMuted, fontWeight: '500' }}>
        {label}
      </div>
      <div style={{ color: COLORS.textMain, fontWeight: '500', flex: 1 }}>
        {value || '—'}
      </div>
    </div>
  );

  // Small heading component
  const SmallHeading = ({ title }) => (
    <div style={{ 
      fontSize: '0.75rem', 
      fontWeight: '700', 
      color: COLORS.primary, 
      textTransform: 'uppercase', 
      letterSpacing: '0.05em',
      marginTop: '2rem',
      marginBottom: '0.5rem'
    }}>
      {title}
    </div>
  );

  return (
    <div>
      <style>{checkboxStyles}</style>
      {console.log(policyholder)}
      <Form onSubmit={basicForm.handleSubmit(onNext)}>
        
        {/* Policy Details */}
        <SmallHeading title="Policy Details" />
        <div className="mb-4">
          <InfoRow label="Policy Number" value={claim?.policyNumber || 'N/A'} />
          <InfoRow label="Policy Type" value={policy?.policyType || 'N/A'} />
          <InfoRow label="Sum Insured" value={policy ? formatCurrency(policy.coverageAmount) : 'N/A'} />
          <InfoRow label="Co-Pay" value={policy ? `${policy.coPayPercentage}%` : 'N/A'} />
          <InfoRow label="Room Rent Limit" value={policy ? formatCurrency(policy.roomRentLimit) + '/day' : 'N/A'} />
        </div>

        {/* Policyholder Details */}
        <SmallHeading title="Policyholder Details" />
        <div className="mb-4">
          {policyholder ? (
            <>
              <InfoRow 
                label="Full Name" 
                value={
                  policyholder.personal ? getFullName(policyholder.personal)
                    : policyholder.personal?.name
                    ? getFullName(policyholder.personal.name)
                    : policyholder.name || 'N/A'
                }
              />
              <InfoRow 
                label="Age / Gender" 
                value={
                  policyholder.dateOfBirth
                    ? `${calculateAge(policyholder.dateOfBirth)} / ${policyholder.gender || 'N/A'}`
                    : policyholder.personal?.dateOfBirth
                    ? `${calculateAge(policyholder.personal.dateOfBirth)} / ${policyholder.personal.gender || 'N/A'}`
                    : 'N/A'
                }
              />
              <InfoRow 
                label="Contact Number" 
                value={policyholder.mobileNo || policyholder.personal?.mobileNo || policyholder.phone || 'N/A'}
              />
              <InfoRow 
                label="Email" 
                value={policyholder.emailId || policyholder.account?.emailId || policyholder.email || 'N/A'}
              />
              <InfoRow 
                label="Residential Address" 
                value={
                  policyholder.address
                    ? getAddress(policyholder.address)
                    : policyholder.personal?.address
                    ? getAddress(policyholder.personal.address)
                    : 'N/A'
                }
              />
            </>
          ) : (
            <InfoRow label="Full Name" value="N/A" />
          )}
        </div>

        {/* Hospital Details */}
        <SmallHeading title="Hospital Details" />
        <div className="mb-4">
          <InfoRow label="Hospital Name" value={claim?.hospitalDetails?.name || 'N/A'} />
          <InfoRow label="City" value={claim?.hospitalDetails?.city || 'N/A'} />
          <InfoRow label="Attending Doctor" value={claim?.hospitalDetails?.doctorName || 'N/A'} />
        </div>

        {/* Treatment Details */}
        <SmallHeading title="Treatment Details" />
        <div className="mb-4">
          {claim?.patients && claim.patients.length > 0 ? (
            <>
              <InfoRow 
                label={`Patient Name${claim.patients.length > 1 ? ' (Primary)' : ''}`}
                value={claim.patients[0]?.name || claim.patientName || 'N/A'}
              />
              {claim.patients.length > 1 && (
                <InfoRow 
                  label={`Additional Patients (${claim.patients.length - 1})`}
                  value={claim.patients.slice(1).map((p, i) => (
                    <div key={i} style={{ marginBottom: i < claim.patients.length - 2 ? '8px' : 0 }}>
                      {p.name || 'N/A'} ({p.relationship || 'Self'})
                    </div>
                  ))}
                />
              )}
            </>
          ) : (
            <InfoRow label="Patient Name" value={claim?.patientName || 'N/A'} />
          )}
          <InfoRow label="Diagnosis" value={claim?.treatmentDetails?.diagnosis || 'N/A'} />
          <InfoRow label="Treatment Type" value={claim?.treatmentDetails?.treatmentType || 'N/A'} />
          <InfoRow label="Procedure Performed" value={claim?.treatmentDetails?.procedurePerformed || 'N/A'} />
          <InfoRow label="Stay Type" value={claim?.treatmentDetails?.stayType || 'N/A'} />
          <InfoRow label="Critical Case" value={claim?.treatmentDetails?.isCritical ? 'Yes' : 'No'} />
          <InfoRow label="Admission Date" value={formatDate(claim?.hospitalDetails?.admissionDate)} />
          <InfoRow label="Discharge Date" value={formatDate(claim?.hospitalDetails?.dischargeDate)} />
        </div>

        {/* Billing Details */}
        <SmallHeading title="Billing Details" />
        <div className="mb-4">
          <InfoRow label="Total Bill Amount" value={claim ? formatCurrency(claim.billing?.totalBillAmount) : 'N/A'} />
          <InfoRow label="Room Rent Per Day" value={claim ? formatCurrency(claim.billing?.roomRentPerDay) : 'N/A'} />
          <InfoRow label="Claimed Amount" value={claim ? formatCurrency(claim.billing?.claimedAmount) : 'N/A'} />
        </div>

        {/* Verification Checklist Section */}
        <div className="mt-5 mb-5" style={{ backgroundColor: '#f9fafb', padding: '24px', borderRadius: '8px', border: `1px solid ${COLORS.border}` }}>
          <p style={{ fontSize: '0.75rem', fontWeight: '700', color: COLORS.textMuted, marginBottom: '16px', textTransform: 'uppercase' }}>
            Verification Checklist <span style={{ color: '#ef4444' }}>*</span>
          </p>
          <Form.Check
            type="checkbox"
            id="v1"
            label={<span>Policyholder identity and enrollment status verified <span style={{ color: '#ef4444' }}>*</span></span>}
            className="mb-3"
            style={{ fontSize: '0.9rem' }}
            {...basicForm.register('policyholderVerified', { required: true })}
          />
          {basicForm.formState.errors.policyholderVerified && (
            <p style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '-10px', marginBottom: '10px' }}>This field is required</p>
          )}
          <Form.Check
            type="checkbox"
            id="v2"
            label={<span>Claim amount matches the hospital bill summary <span style={{ color: '#ef4444' }}>*</span></span>}
            className="mb-3"
            style={{ fontSize: '0.9rem' }}
            {...basicForm.register('amountVerified', { required: true })}
          />
          {basicForm.formState.errors.amountVerified && (
            <p style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '-10px', marginBottom: '10px' }}>This field is required</p>
          )}
          <Form.Check
            type="checkbox"
            id="v3"
            label={<span>Incident date falls within the policy coverage period <span style={{ color: '#ef4444' }}>*</span></span>}
            style={{ fontSize: '0.9rem' }}
            {...basicForm.register('dateVerified', { required: true })}
          />
          {basicForm.formState.errors.dateVerified && (
            <p style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '-10px' }}>This field is required</p>
          )}
        </div>

        {/* Auditor Notes */}
        <div className="mb-5">
          <Form.Label style={{ fontSize: '0.75rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase' }}>
            Notes / Observations
          </Form.Label>
          <Form.Control
            as="textarea"
            rows={3}
            {...basicForm.register('basicNotes')}
            placeholder="Enter any discrepancies or remarks here..."
            style={{ fontSize: '0.9rem', borderColor: COLORS.border }}
          />
        </div>

        {/* Action Buttons */}
        <div className="d-flex justify-content-between align-items-center pt-4" style={{ borderTop: `1px solid ${COLORS.border}` }}>
          <Button 
            variant="link" 
            onClick={onBack}
            style={{ color: COLORS.textMuted, textDecoration: 'none', fontWeight: '600', fontSize: '0.9rem' }}
          >
            ← Cancel Review
          </Button>
          <Button 
            type="submit" 
            style={{ backgroundColor: COLORS.primary, border: 'none', padding: '10px 32px', fontWeight: '600', borderRadius: '6px' }}
          >
            Save & Continue
          </Button>
        </div>
      </Form>
    </div>
  );
};

export default BasicDetailsStep;