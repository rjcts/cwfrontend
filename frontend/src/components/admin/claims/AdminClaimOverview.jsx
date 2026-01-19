import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Button } from 'react-bootstrap';
import { useNavigate, useParams } from 'react-router-dom';
import { formatPremium } from '../../../utils/formatters';

const AdminClaimOverview = () => {
  const navigate = useNavigate();
  const { claimId } = useParams(); // Get Claim ID from URL
  const [claim, setClaim] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const COLORS = {
    bg: '#f9fafb',
    border: '#e5e7eb',
    textMain: '#111827',
    textMuted: '#6b7280',
    primary: '#4f46e5',
  };

  useEffect(() => {
    const fetchClaimData = async () => {
      setLoading(true);
      setError(null);
      console.log('Fetching claim with ID:', claimId);
      
      try {
        // Fetch claim details
        const claimResponse = await fetch(`http://localhost:5000/allClaims?claimId=${claimId}`);
        if (!claimResponse.ok) {
          throw new Error('Failed to fetch claim data');
        }
        const claimData = await claimResponse.json();
        console.log('Claim data received:', claimData);
        
        if (claimData && claimData.length > 0) {
          const claimInfo = claimData[0];
          console.log('Claim info:', claimInfo);
          
          // Fetch policyholder details using policyholderId
          const userResponse = await fetch(`http://localhost:5000/users?id=${claimInfo.policyholderId}`);
          const userData = await userResponse.json();
          console.log('User data:', userData);
          
          // Fetch policy details using policyNumber
          const policyResponse = await fetch(`http://localhost:5000/allPolicies?policyNumber=${claimInfo.policyNumber}`);
          const policyData = await policyResponse.json();
          console.log('Policy data:', policyData);
          
          // Get user's registered policy to access insured members
          const policyholder = userData && userData.length > 0 ? userData[0] : null;
          const userPolicy = policyholder?.registeredPolicies?.find(p => p.policyNumber === claimInfo.policyNumber);
          
          // If claim doesn't have patients array but has patientName, try to reconstruct it
          if (!claimInfo.patients || claimInfo.patients.length === 0) {
            if (claimInfo.patientName && userPolicy?.insuredMembers) {
              console.log('Trying to match patient(s):', claimInfo.patientName);
              console.log('Available insured members:', userPolicy.insuredMembers);
              
              // patientName might be comma-separated list of names
              const patientNames = claimInfo.patientName.split(',').map(name => name.trim());
              const matchedPatients = [];
              
              for (const pName of patientNames) {
                const matchingMember = userPolicy.insuredMembers.find(m => 
                  m.name.trim().toLowerCase() === pName.toLowerCase()
                );
                
                if (matchingMember) {
                  console.log('Found matching member:', matchingMember);
                  matchedPatients.push(matchingMember);
                } else {
                  console.log('No match for:', pName, '- checking Self');
                  // If no match found, try to find Self
                  const selfMember = userPolicy.insuredMembers.find(m => m.relationship === 'Self');
                  if (selfMember && selfMember.name.toLowerCase().includes(pName.toLowerCase())) {
                    matchedPatients.push(selfMember);
                  }
                }
              }
              
              if (matchedPatients.length > 0) {
                claimInfo.patients = matchedPatients;
              }
            }
          }
          
          // Combine all data
          const combinedData = {
            ...claimInfo,
            policyholder: policyholder,
            policy: policyData && policyData.length > 0 ? policyData[0] : null
          };
          console.log('Final combined claim data:', combinedData);
          setClaim(combinedData);
        } else {
          setError('Claim not found');
        }
      } catch (error) {
        console.error('Error fetching claim data:', error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    if (claimId) {
      fetchClaimData();
    }
  }, [claimId]);

  const getStatusStyle = (status) => {
    const styles = {
      Pending: { color: '#ffffff', bg: '#f59e0b' },
      'Transaction Pending': { color: '#ffffff', bg: '#3b82f6' },
      Success: { color: '#ffffff', bg: '#10b981' },
      Rejected: { color: '#ffffff', bg: '#ef4444' }
    };
    return styles[status] || { color: '#ffffff', bg: '#6b7280' };
  };

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { 
      day: '2-digit', 
      month: 'short', 
      year: 'numeric' 
    });
  };

  // Format file size
  const formatFileSize = (bytes) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  // Get full name
  const getFullName = (nameObj) => {
    if (!nameObj) return 'N/A';
    if (typeof nameObj === 'string') return nameObj;
    return `${nameObj.firstName || ''} ${nameObj.middleName || ''} ${nameObj.lastName || ''}`.trim();
  };

  // Download document handler
  const handleDownloadDocument = (doc) => {
    if (!doc || !doc.path) {
      console.error('No file data available');
      return;
    }

    try {
      // Create a temporary link element
      const link = document.createElement('a');
      link.href = doc.path; // base64 data URL
      link.download = doc.name || 'document';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Error downloading file:', error);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div style={{ backgroundColor: COLORS.bg, minHeight: '100vh', padding: '3rem 1rem' }}>
        <Container style={{ maxWidth: '900px' }}>
          <div className="text-center p-5">
            <div className="spinner-border text-primary mb-3" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p style={{ color: COLORS.textMuted }}>Loading claim details...</p>
          </div>
        </Container>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div style={{ backgroundColor: COLORS.bg, minHeight: '100vh', padding: '3rem 1rem' }}>
        <Container style={{ maxWidth: '900px' }}>
          <div className="text-center p-5">
            <i className="bi bi-exclamation-triangle-fill text-danger" style={{ fontSize: '3rem' }}></i>
            <h3 className="mt-3" style={{ color: COLORS.textMain }}>Error Loading Claim</h3>
            <p style={{ color: COLORS.textMuted }}>{error}</p>
            <Button 
              variant="primary" 
              onClick={() => navigate('/admin/claims')}
              className="mt-3"
            >
              Back to Claims Dashboard
            </Button>
          </div>
        </Container>
      </div>
    );
  }

  // No claim found
  if (!claim) {
    return (
      <div style={{ backgroundColor: COLORS.bg, minHeight: '100vh', padding: '3rem 1rem' }}>
        <Container style={{ maxWidth: '900px' }}>
          <div className="text-center p-5">
            <i className="bi bi-file-earmark-x text-muted" style={{ fontSize: '3rem' }}></i>
            <h3 className="mt-3" style={{ color: COLORS.textMain }}>Claim Not Found</h3>
            <p style={{ color: COLORS.textMuted }}>The claim with ID "{claimId}" could not be found.</p>
            <Button 
              variant="primary" 
              onClick={() => navigate('/admin/claims')}
              className="mt-3"
            >
              Back to Claims Dashboard
            </Button>
          </div>
        </Container>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: COLORS.bg, minHeight: '100vh', padding: '3rem 1rem' }}>
      <Container style={{ maxWidth: '900px' }}>
        
        {/* Header with Back Button */}
        <div className="d-flex justify-content-between align-items-start mb-5">
          <div>
            <Button 
              variant="link" 
              className="p-0 mb-3 text-decoration-none" 
              onClick={() => navigate(-1)}
              style={{ color: COLORS.textMuted, fontSize: '0.85rem' }}
            >
              ← Back to Dashboard
            </Button>
            <h1 style={{ fontSize: '1.5rem', fontWeight: '700', color: COLORS.textMain, margin: 0 }}>
              Claim {claim.claimId}
            </h1>
          </div>
          <div className="text-end">
            <span style={{ 
              backgroundColor: getStatusStyle(claim.status).bg, 
              color: getStatusStyle(claim.status).color, 
              padding: '0.5rem 1rem', 
              borderRadius: '6px', 
              fontSize: '0.75rem',
              fontWeight: '700',
              textTransform: 'uppercase',
              display: 'inline-block'
            }}>
              {claim.status}
            </span>
          </div>
        </div>

        {/* Info Grid */}
        <div style={{ backgroundColor: '#fff', borderRadius: '12px', border: `1px solid ${COLORS.border}`, padding: '2rem' }}>
          
          {/* Section: Policyholder Details */}
          <section className="mb-5">
            <h3 style={{ fontSize: '0.75rem', color: COLORS.textMuted, fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1.5rem', borderBottom: `1px solid ${COLORS.border}`, paddingBottom: '0.5rem' }}>
              Policyholder Information
            </h3>
            <Row className="g-4">
              <Col md={4}>
                <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.75rem' }}>Name</label>
                <span style={{ fontWeight: '600', color: COLORS.textMain }}>
                  {getFullName(claim.policyholder?.personal?.name)}
                </span>
              </Col>
              <Col md={4}>
                <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.75rem' }}>Policyholder ID</label>
                <span style={{ fontWeight: '600', color: COLORS.textMain }}>{claim.policyholderId}</span>
              </Col>
              <Col md={4}>
                <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.75rem' }}>Contact</label>
                <span style={{ fontWeight: '600', color: COLORS.textMain }}>
                  {claim.policyholder?.personal?.mobileNo || 'N/A'}
                </span>
              </Col>
              <Col md={4}>
                <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.75rem' }}>Email</label>
                <span style={{ fontWeight: '600', color: COLORS.textMain }}>
                  {claim.policyholder?.account?.emailId || 'N/A'}
                </span>
              </Col>
            </Row>
          </section>

          {/* Section: Policy Details */}
          <section className="mb-5">
            <h3 style={{ fontSize: '0.75rem', color: COLORS.textMuted, fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1.5rem', borderBottom: `1px solid ${COLORS.border}`, paddingBottom: '0.5rem' }}>
              Policy Details
            </h3>
            <Row className="g-4">
              <Col md={6}>
                <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.75rem' }}>Policy Name</label>
                <span style={{ fontWeight: '600', color: COLORS.textMain }}>
                  {claim.policy?.policyName || 'N/A'}
                </span>
              </Col>
              <Col md={6}>
                <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.75rem' }}>Policy Number</label>
                <span style={{ fontWeight: '600', color: COLORS.textMain, fontFamily: 'monospace' }}>
                  {claim.policyNumber}
                </span>
              </Col>
              <Col md={4}>
                <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.75rem' }}>Policy Type</label>
                <span style={{ 
                  display: 'inline-block',
                  padding: '0.3rem 0.75rem',
                  borderRadius: '4px',
                  backgroundColor: claim.policy?.policyType === 'Floater' ? '#e0f2fe' : '#fef3c7',
                  color: claim.policy?.policyType === 'Floater' ? '#0369a1' : '#92400e',
                  fontWeight: '600',
                  fontSize: '0.8rem'
                }}>
                  {claim.policy?.policyType || 'N/A'}
                </span>
              </Col>
              <Col md={4}>
                <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.75rem' }}>Coverage Amount</label>
                <span style={{ fontWeight: '700', color: '#10b981', fontSize: '1rem' }}>
                  {claim.policy?.coverageAmount ? formatCurrency(claim.policy.coverageAmount) : 'N/A'}
                </span>
              </Col>
              <Col md={4}>
                <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.75rem' }}>Premium</label>
                <span style={{ fontWeight: '600', color: COLORS.textMain }}>
                  {claim.policy?.premium ? formatPremium(claim.policy.premium) : 'N/A'}
                </span>
              </Col>
              <Col md={4}>
                <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.75rem' }}>Room Rent Limit</label>
                <span style={{ fontWeight: '600', color: COLORS.textMain }}>
                  {claim.policy?.roomRentLimit ? formatCurrency(claim.policy.roomRentLimit) + '/day' : 'N/A'}
                </span>
              </Col>
              <Col md={4}>
                <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.75rem' }}>Co-Pay Percentage</label>
                <span style={{ fontWeight: '600', color: COLORS.textMain }}>
                  {claim.policy?.coPayPercentage !== undefined ? `${claim.policy.coPayPercentage}%` : 'N/A'}
                </span>
              </Col>
              <Col md={4}>
                <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.75rem' }}>Max Insured Members</label>
                <span style={{ fontWeight: '600', color: COLORS.textMain }}>
                  {claim.policy?.maxInsuredMembers || 'N/A'}
                </span>
              </Col>
              {claim.policy?.summary && (
                <Col md={12}>
                  <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.75rem', marginBottom: '0.5rem' }}>Policy Summary</label>
                  <p style={{ 
                    color: COLORS.textMain, 
                    fontSize: '0.85rem', 
                    margin: 0,
                    padding: '0.75rem',
                    backgroundColor: '#f9fafb',
                    borderRadius: '6px',
                    borderLeft: `3px solid ${COLORS.primary}`
                  }}>
                    {claim.policy.summary}
                  </p>
                </Col>
              )}
            </Row>
          </section>

          {/* Section: Patient & Treatment Details */}
          <section className="mb-5">
            <h3 style={{ fontSize: '0.75rem', color: COLORS.textMuted, fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1.5rem', borderBottom: `1px solid ${COLORS.border}`, paddingBottom: '0.5rem' }}>
              Patient & Treatment Information
            </h3>
            
            {/* Patient Details */}
            {claim.patients && claim.patients.length > 0 ? (
              <div className="mb-4">
                <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.75rem', marginBottom: '1rem' }}>
                  Patient Details ({claim.patients.length} {claim.patients.length === 1 ? 'Patient' : 'Patients'})
                </label>
                {claim.patients.map((patient, index) => (
                  <div 
                    key={index}
                    style={{
                      marginBottom: index < claim.patients.length - 1 ? '1.5rem' : '0',
                      paddingBottom: index < claim.patients.length - 1 ? '1.5rem' : '0',
                      borderBottom: index < claim.patients.length - 1 ? `1px solid ${COLORS.border}` : 'none'
                    }}
                  >
                    <Row className="g-4">
                      <Col md={4}>
                        <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.7rem' }}>
                          Patient Name {claim.patients.length > 1 && `(${index + 1})`}
                        </label>
                        <span style={{ fontWeight: '600', color: COLORS.textMain }}>{patient.name}</span>
                      </Col>
                      <Col md={4}>
                        <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.7rem' }}>Relationship</label>
                        <span style={{ fontWeight: '600', color: COLORS.textMain }}>{patient.relationship}</span>
                      </Col>
                      <Col md={4}>
                        <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.7rem' }}>Date of Birth</label>
                        <span style={{ fontWeight: '600', color: COLORS.textMain }}>{formatDate(patient.dob)}</span>
                      </Col>
                      {patient.preExistingDiseases && patient.preExistingDiseases.length > 0 && 
                       patient.preExistingDiseases[0] !== 'None' && (
                        <Col md={12}>
                          <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.7rem', marginBottom: '0.5rem' }}>
                            Pre-existing Conditions
                          </label>
                          <div className="d-flex flex-wrap gap-2">
                            {patient.preExistingDiseases.map((disease, idx) => (
                              <span 
                                key={idx} 
                                style={{
                                  fontSize: '0.75rem',
                                  padding: '0.3rem 0.6rem',
                                  borderRadius: '4px',
                                  backgroundColor: '#fef3c7',
                                  color: '#92400e',
                                  fontWeight: '500'
                                }}
                              >
                                {disease}
                              </span>
                            ))}
                          </div>
                        </Col>
                      )}
                    </Row>
                  </div>
                ))}
              </div>
            ) : (
              <Row className="g-4 mb-4">
                <Col md={6}>
                  <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.75rem' }}>Patient Name</label>
                  <span style={{ fontWeight: '600', color: COLORS.textMain }}>{claim.patientName}</span>
                </Col>
              </Row>
            )}

            {/* Treatment Details */}
            <div style={{ borderTop: `1px solid ${COLORS.border}`, paddingTop: '1.5rem' }}>
              <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.75rem', marginBottom: '1rem' }}>
                Treatment Details
              </label>
              <Row className="g-4">
                <Col md={6}>
                  <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.7rem' }}>Diagnosis</label>
                  <span style={{ fontWeight: '600', color: COLORS.textMain }}>
                    {claim.treatmentDetails?.diagnosis || 'N/A'}
                  </span>
                </Col>
                <Col md={6}>
                  <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.7rem' }}>Treatment Type</label>
                  <span style={{ fontWeight: '600', color: COLORS.textMain }}>
                    {claim.treatmentDetails?.treatmentType || 'N/A'}
                  </span>
                </Col>
                <Col md={6}>
                  <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.7rem' }}>Procedure Performed</label>
                  <span style={{ fontWeight: '600', color: COLORS.textMain }}>
                    {claim.treatmentDetails?.procedurePerformed || 'N/A'}
                  </span>
                </Col>
                <Col md={6}>
                  <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.7rem' }}>Room Type</label>
                  <span style={{ fontWeight: '600', color: COLORS.textMain }}>
                    {claim.treatmentDetails?.stayType || 'N/A'}
                  </span>
                </Col>
                <Col md={6}>
                  <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.7rem' }}>Critical Condition</label>
                  <span style={{ 
                    fontWeight: '600', 
                    color: claim.treatmentDetails?.isCritical ? '#ef4444' : '#10b981',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.3rem'
                  }}>
                    {claim.treatmentDetails?.isCritical ? (
                      <>
                        <i className="bi bi-exclamation-triangle-fill"></i> Yes
                      </>
                    ) : (
                      <>
                        <i className="bi bi-check-circle-fill"></i> No
                      </>
                    )}
                  </span>
                </Col>
              </Row>
            </div>
          </section>

          {/* Section: Hospital Details */}
          <section className="mb-5">
            <h3 style={{ fontSize: '0.75rem', color: COLORS.textMuted, fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1.5rem', borderBottom: `1px solid ${COLORS.border}`, paddingBottom: '0.5rem' }}>
              Hospital & Admission Details
            </h3>
            <Row className="g-4">
              <Col md={6}>
                <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.75rem' }}>Hospital Name</label>
                <span style={{ fontWeight: '600', color: COLORS.textMain }}>
                  {claim.hospitalDetails?.name || 'N/A'}
                </span>
              </Col>
              <Col md={6}>
                <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.75rem' }}>City</label>
                <span style={{ fontWeight: '600', color: COLORS.textMain }}>
                  {claim.hospitalDetails?.city || 'N/A'}
                </span>
              </Col>
              <Col md={6}>
                <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.75rem' }}>Treating Doctor</label>
                <span style={{ fontWeight: '600', color: COLORS.textMain }}>
                  {claim.hospitalDetails?.doctorName || 'N/A'}
                </span>
              </Col>
              <Col md={6}>
                <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.75rem' }}>Stay Duration</label>
                <span style={{ fontWeight: '600', color: COLORS.textMain }}>
                  {claim.hospitalDetails?.admissionDate && claim.hospitalDetails?.dischargeDate
                    ? Math.ceil((new Date(claim.hospitalDetails.dischargeDate) - new Date(claim.hospitalDetails.admissionDate)) / (1000 * 60 * 60 * 24)) + ' days'
                    : 'N/A'}
                </span>
              </Col>
              <Col md={6}>
                <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.75rem' }}>Admission Date</label>
                <span style={{ fontWeight: '600', color: COLORS.textMain }}>
                  {formatDate(claim.hospitalDetails?.admissionDate)}
                </span>
              </Col>
              <Col md={6}>
                <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.75rem' }}>Discharge Date</label>
                <span style={{ fontWeight: '600', color: COLORS.textMain }}>
                  {formatDate(claim.hospitalDetails?.dischargeDate)}
                </span>
              </Col>
            </Row>
          </section>

          {/* Section: Billing Details */}
          <section className="mb-5">
            <h3 style={{ fontSize: '0.75rem', color: COLORS.textMuted, fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1.5rem', borderBottom: `1px solid ${COLORS.border}`, paddingBottom: '0.5rem' }}>
              Billing & Payment Information
            </h3>
            <Row className="g-4">
              <Col md={3}>
                <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.75rem' }}>Total Bill Amount</label>
                <span style={{ fontWeight: '700', color: COLORS.textMain, fontSize: '1.1rem' }}>
                  {formatCurrency(claim.billing?.totalBillAmount || 0)}
                </span>
              </Col>
              <Col md={3}>
                <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.75rem' }}>Room Rent/Day</label>
                <span style={{ fontWeight: '700', color: COLORS.textMain, fontSize: '1.1rem' }}>
                  {formatCurrency(claim.billing?.roomRentPerDay || 0)}
                </span>
              </Col>
              <Col md={3}>
                <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.75rem' }}>Claimed Amount</label>
                <span style={{ fontWeight: '700', color: '#f59e0b', fontSize: '1.1rem' }}>
                  {formatCurrency(claim.billing?.claimedAmount || 0)}
                </span>
              </Col>
              <Col md={3}>
                <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.75rem' }}>Approved Amount</label>
                <span style={{ fontWeight: '700', color: '#10b981', fontSize: '1.1rem' }}>
                  {formatCurrency(claim.billing?.approvedAmount || 0)}
                </span>
              </Col>
              {claim.billing?.transactionId && (
                <Col md={12}>
                  <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.75rem' }}>Transaction ID</label>
                  <span style={{ fontWeight: '600', color: COLORS.textMain, fontFamily: 'monospace' }}>
                    {claim.billing.transactionId}
                  </span>
                </Col>
              )}
            </Row>
          </section>

          {/* Section: Attached Documents */}
          <section className="mb-4">
            <h3 style={{ fontSize: '0.75rem', color: COLORS.textMuted, fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1.5rem', borderBottom: `1px solid ${COLORS.border}`, paddingBottom: '0.5rem' }}>
              Attached Documents {claim.attachedDocuments && claim.attachedDocuments.length > 0 && `(${claim.attachedDocuments.length})`}
            </h3>
            {claim.attachedDocuments && claim.attachedDocuments.length > 0 ? (
              <Row className="g-3">
                {claim.attachedDocuments.map((doc, index) => (
                  <Col md={6} key={index}>
                    <div style={{ 
                      border: `1px solid ${COLORS.border}`, 
                      borderRadius: '8px', 
                      padding: '1rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '1rem',
                      backgroundColor: '#fafafa'
                    }}>
                      <div style={{ fontSize: '2rem', color: COLORS.primary }}>
                        {doc.name?.endsWith('.pdf') ? (
                          <i className="bi bi-file-earmark-pdf-fill" style={{ color: '#ef4444' }}></i>
                        ) : (
                          <i className="bi bi-file-earmark-image-fill" style={{ color: '#10b981' }}></i>
                        )}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: '600', fontSize: '0.85rem', color: COLORS.textMain, marginBottom: '0.25rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {doc.name || 'Unnamed Document'}
                        </div>
                        <div style={{ fontSize: '0.7rem', color: COLORS.textMuted }}>
                          {doc.type || 'N/A'} • {formatFileSize(doc.size || 0)}
                        </div>
                        <div style={{ fontSize: '0.65rem', color: COLORS.textMuted }}>
                          Uploaded: {formatDate(doc.uploadedDate)}
                        </div>
                      </div>
                      <Button 
                        size="sm" 
                        variant="outline-primary"
                        onClick={() => handleDownloadDocument(doc)}
                        style={{ borderRadius: '6px', fontSize: '0.7rem', padding: '0.25rem 0.75rem' }}
                      >
                        <i className="bi bi-download me-1"></i>
                        Download
                      </Button>
                    </div>
                  </Col>
                ))}
              </Row>
            ) : (
              <div style={{ 
                textAlign: 'center', 
                padding: '3rem 2rem',
                backgroundColor: '#f9fafb',
                borderRadius: '8px',
                border: `1px dashed ${COLORS.border}`
              }}>
                <i className="bi bi-inbox" style={{ fontSize: '3rem', color: COLORS.textMuted, display: 'block', marginBottom: '1rem' }}></i>
                <p style={{ color: COLORS.textMuted, fontWeight: '500', marginBottom: '0.5rem' }}>No documents uploaded</p>
                <p style={{ color: COLORS.textMuted, fontSize: '0.85rem', margin: 0 }}>No supporting documents have been attached to this claim yet.</p>
              </div>
            )}
          </section>

          {/* Actions */}
          <div className="d-flex gap-3 mt-5 pt-4" style={{ borderTop: `1px solid ${COLORS.border}` }}>
            {claim.status === 'Pending' ? (
              <>
                <Button 
                  style={{ backgroundColor: COLORS.primary, border: 'none', padding: '0.6rem 2rem', fontWeight: '600', borderRadius: '8px' }}
                  onClick={() => navigate(`/admin/claims/${claim.claimId}/approve`)}
                >
                  Review Claim
                </Button>
                {claim.attachedDocuments && claim.attachedDocuments.length > 0 && (
                  <Button 
                    variant="outline-secondary" 
                    style={{ borderRadius: '8px', padding: '0.6rem 2rem', fontWeight: '500' }}
                  >
                    Download Documents
                  </Button>
                )}
              </>
            ) : (
              <Button 
                variant="outline-secondary"
                style={{ borderRadius: '8px', padding: '0.6rem 2rem', fontWeight: '500' }}
                onClick={() => navigate('/admin/claims')}
              >
                <i className="bi bi-arrow-left me-2"></i>
                Back to Claims
              </Button>
            )}
          </div>

        </div>
      </Container>
    </div>
  );
};

export default AdminClaimOverview;