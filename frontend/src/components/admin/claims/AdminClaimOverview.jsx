import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Button } from 'react-bootstrap';
import { useNavigate, useParams } from 'react-router-dom';
import { formatPremium } from '../../../utils/formatters';
import API_ENDPOINTS from '../../../config/apiConfig';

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
        // Fetch claim details from single claim API
        const claimResponse = await fetch(API_ENDPOINTS.CLAIMS.GET_BY_ID(claimId));
        if (!claimResponse.ok) {
          throw new Error('Failed to fetch claim data');
        }
        
        const claimResult = await claimResponse.json();
        console.log('Claim response:', claimResult);
        
        // Extract claim data from response (data can be object or array)
        let claimData = null;
        if (claimResult.data && typeof claimResult.data === 'object') {
          if (Array.isArray(claimResult.data)) {
            claimData = claimResult.data[0];
          } else {
            claimData = claimResult.data;
          }
        }
        
        if (claimData) {
          console.log('Claim data:', claimData);
          
          // Fetch insured members using the member IDs from the claim
          if (claimData.patients && claimData.patients.length > 0) {
            console.log("Fetching insured member details...");
            const memberDetailsPromises = claimData.patients.map(patientId =>
              fetch(API_ENDPOINTS.INSURED_MEMBERS.GET_BY_ID(patientId))
                .then(res => res.json())
                .then(response => {
                  console.log(`Member ${patientId} response:`, response);
                  // Extract data from the response structure
                  return response.data || response;
                })
                .catch(err => {
                  console.error(`Failed to fetch member ${patientId}:`, err);
                  return null;
                })
            );

            const memberDetails = await Promise.all(memberDetailsPromises);
            console.log("Fetched member details:", memberDetails);

            // Update patients with fetched member details
            const resolvedPatients = memberDetails.filter(Boolean);
            if (resolvedPatients.length > 0) {
              claimData.patients = resolvedPatients;
              console.log("Resolved patients:", resolvedPatients);
            }
          }
          
          setClaim(claimData);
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
    const normalizedStatus = status?.toUpperCase();
    const styles = {
      PENDING: { color: '#ffffff', bg: '#f59e0b' },
      'TRANSACTION PENDING': { color: '#ffffff', bg: '#3b82f6' },
      SUCCESS: { color: '#ffffff', bg: '#10b981' },
      REJECTED: { color: '#ffffff', bg: '#ef4444' },
      FRAUD: { color: '#ffffff', bg: '#8b5cf6' },
    };
    return styles[normalizedStatus] || { color: '#ffffff', bg: '#6b7280' };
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

  // Get full name helper
  const getFullName = (nameObj) => {
    if (!nameObj) return 'N/A';
    if (typeof nameObj === 'string') return nameObj;
    if (nameObj.fullName) return nameObj.fullName;
    return `${nameObj.firstName || ''} ${nameObj.middleName || ''} ${nameObj.lastName || ''}`.trim() || 'N/A';
  };

  // Get patient display name
  const getPatientDisplayName = () => {
    // If we have patients from insured members, use the first one's name
    if (claim.patients && claim.patients.length > 0 && claim.patients[0]) {
      const patient = claim.patients[0];
      return getFullName(patient.name || patient) || getFullName(patient) || 'N/A';
    }
    // Otherwise use claim.patientName
    return claim.patientName && claim.patientName !== '-' ? claim.patientName : 'N/A';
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
                <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.75rem' }}>Policyholder ID</label>
                <span style={{ fontWeight: '600', color: COLORS.textMain }}>{claim.policyholderId || 'N/A'}</span>
              </Col>
              <Col md={4}>
                <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.75rem' }}>Patient Name</label>
                <span style={{ fontWeight: '600', color: COLORS.textMain }}>{getPatientDisplayName()}</span>
              </Col>
              <Col md={4}>
                <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.75rem' }}>Claim Submission Date</label>
                <span style={{ fontWeight: '600', color: COLORS.textMain }}>{formatDate(claim.createdAt)}</span>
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
                <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.75rem' }}>Policy Number</label>
                <span style={{ fontWeight: '600', color: COLORS.textMain, fontFamily: 'monospace' }}>
                  {claim.policyNumber || 'N/A'}
                </span>
              </Col>
              <Col md={6}>
                <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.75rem' }}>Last Updated</label>
                <span style={{ fontWeight: '600', color: COLORS.textMain }}>
                  {formatDate(claim.updatedAt)}
                </span>
              </Col>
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
                    className={`${index > 0 ? 'mt-3 pt-3' : ''}`}
                    style={index > 0 ? { borderTop: `1px solid ${COLORS.border}` } : {}}
                  >
                    <Row className="g-4">
                      <Col md={6}>
                        <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.7rem' }}>
                          Patient Name {claim.patients.length > 1 && `(${index + 1})`}
                        </label>
                        <span style={{ fontWeight: '600', color: COLORS.textMain }}>
                          {getFullName(patient.name || patient) || (patient.name || 'N/A')}
                        </span>
                      </Col>
                      <Col md={6}>
                        <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.7rem' }}>
                          Relationship
                        </label>
                        <span style={{ fontWeight: '600', color: COLORS.textMain }}>
                          {patient.relationship || 'Self'}
                        </span>
                      </Col>
                      <Col md={6}>
                        <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.7rem' }}>
                          Date of Birth
                        </label>
                        <span style={{ fontWeight: '600', color: COLORS.textMain }}>
                          {patient.dob ? formatDate(patient.dob) : 'N/A'}
                        </span>
                      </Col>
                      {patient.preExistingDiseases && patient.preExistingDiseases.length > 0 && (
                        <Col md={6}>
                          <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.7rem' }}>
                            Pre-existing Conditions
                          </label>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                            {patient.preExistingDiseases.map((disease, idx) => (
                              <span
                                key={idx}
                                style={{
                                  backgroundColor: '#fef3c7',
                                  color: '#92400e',
                                  padding: '0.25rem 0.5rem',
                                  borderRadius: '4px',
                                  fontSize: '0.75rem',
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
              <div className="mb-4">
                <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.75rem', marginBottom: '1rem' }}>
                  Patient Name
                </label>
                <Row className="g-4">
                  <Col md={6}>
                    <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.7rem' }}>
                      Patient Name
                    </label>
                    <span style={{ fontWeight: '600', color: COLORS.textMain }}>
                      {getPatientDisplayName()}
                    </span>
                  </Col>
                </Row>
              </div>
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
            {claim.status?.toUpperCase() === 'PENDING' ? (
              <>
                <Button 
                  style={{ backgroundColor: COLORS.primary, border: 'none', padding: '0.6rem 2rem', fontWeight: '600', borderRadius: '8px' }}
                  onClick={() => navigate(`/admin/claims/${claim.claimId}/approve`)}
                >
                  Review Claim
                </Button>
                {/* {claim.attachedDocuments && claim.attachedDocuments.length > 0 && (
                  <Button 
                    variant="outline-secondary" 
                    style={{ borderRadius: '8px', padding: '0.6rem 2rem', fontWeight: '500' }}
                  >
                    Download Documents
                  </Button>
                )} */}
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