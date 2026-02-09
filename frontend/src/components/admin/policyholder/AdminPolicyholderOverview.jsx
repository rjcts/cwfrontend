import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Button, Table } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import { formatPremium } from '../../../utils/formatters';
import API_ENDPOINTS from '../../../config/apiConfig';

const AdminPolicyholderOverview = () => {
  const { policyholderId } = useParams();
  const navigate = useNavigate();
  const [holderData, setHolderData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const COLORS = {
    bg: '#f9fafb',
    border: '#e5e7eb',
    textMain: '#111827',
    textMuted: '#6b7280',
    primary: '#4f46e5',
    success: '#10b981',
    warning: '#f59e0b'
  };

  useEffect(() => {
    const fetchPolicyholderData = async () => {
      setLoading(true);
      setError(null);
      
      try {
        // Fetch user details
        const userResponse = await fetch(API_ENDPOINTS.USERS.GET_BY_USER_ID(policyholderId));
        const userResult = await userResponse.json();
        
        // Extract user data - handle both array and object responses
        let user = null;
        if (Array.isArray(userResult)) {
          user = userResult.length > 0 ? userResult[0] : null;
        } else if (userResult.data) {
          user = Array.isArray(userResult.data) ? userResult.data[0] : userResult.data;
        } else if (userResult.id) {
          user = userResult;
        }
        
        if (!user) {
          setError('Policyholder not found');
          setLoading(false);
          return;
        }
        
        // Use registered policies directly from the user object
        const policiesWithDetails = (user.registeredPolicies || []).map((regPolicy) => ({
          ...regPolicy,
          details: regPolicy // Policy details are already in registeredPolicies
        }));
        
        // Fetch claims for this user
        const claimsResponse = await fetch(API_ENDPOINTS.CLAIMS.POLICYHOLDER(policyholderId));
        const claimsResult = await claimsResponse.json();
        
        let claimsData = [];
        if (Array.isArray(claimsResult)) {
          claimsData = claimsResult;
        } else if (claimsResult.data && Array.isArray(claimsResult.data)) {
          claimsData = claimsResult.data;
        }
        
        setHolderData({
          ...user,
          policiesWithDetails,
          claimsHistory: claimsData
        });
        setLoading(false);
      } catch (error) {
        console.error('Error fetching policyholder data:', error);
        setError('Failed to load policyholder data');
        setLoading(false);
      }
    };

    if (policyholderId) {
      fetchPolicyholderData();
    }
  }, [policyholderId]);

  // Helper functions
  const getFullName = (personal) => {
    if (!personal) return 'N/A';
    if (typeof personal === 'string') return personal;
    const { firstName = '', middleName = '', lastName = '' } = personal;
    return `${firstName} ${middleName} ${lastName}`.trim();
  };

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

  const getAddress = (addressObj) => {
    if (!addressObj) return 'N/A';
    return `${addressObj.roomNo || ''}, ${addressObj.street || ''}, ${addressObj.city || ''}, ${addressObj.state || ''} ${addressObj.zipCode || ''}`.trim();
  };

  const InfoField = ({ label, value }) => (
    <div className="mb-4">
      <div style={{ fontSize: '0.65rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</div>
      <div style={{ fontSize: '0.95rem', fontWeight: '500', color: COLORS.textMain }}>{value}</div>
    </div>
  );

  const SectionHeading = ({ title }) => (
    <div style={{ fontSize: '0.75rem', fontWeight: '700', color: COLORS.primary, textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '2.5rem', marginBottom: '1.2rem' }}>
      {title}
    </div>
  );

  // Loading state
  if (loading) {
    return (
      <div style={{ backgroundColor: COLORS.bg, minHeight: '100vh', padding: '3rem 1rem' }}>
        <Container style={{ maxWidth: '1000px' }}>
          <div className="text-center p-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3" style={{ color: COLORS.textMuted }}>Loading policyholder details...</p>
          </div>
        </Container>
      </div>
    );
  }

  // Error state
  if (error || !holderData) {
    return (
      <div style={{ backgroundColor: COLORS.bg, minHeight: '100vh', padding: '3rem 1rem' }}>
        <Container style={{ maxWidth: '1000px' }}>
          <Button 
            variant="link" 
            onClick={() => navigate(-1)} 
            style={{ color: COLORS.textMuted, textDecoration: 'none', padding: 0, marginBottom: '2rem', fontWeight: '600', fontSize: '0.9rem' }}
          >
            ← Back to Policyholders
          </Button>
          <div className="text-center p-5">
            <i className="bi bi-exclamation-triangle-fill text-warning" style={{ fontSize: '3rem' }}></i>
            <h3 className="mt-3" style={{ color: COLORS.textMain }}>{error || 'Policyholder Not Found'}</h3>
            <p style={{ color: COLORS.textMuted }}>The requested policyholder could not be loaded.</p>
          </div>
        </Container>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: COLORS.bg, minHeight: '100vh', padding: '3rem 1rem' }}>
      <Container style={{ maxWidth: '1000px' }}>
        
        {/* Back Button */}
        <Button 
          variant="link" 
          onClick={() => navigate(-1)} 
          style={{ color: COLORS.textMuted, textDecoration: 'none', padding: 0, marginBottom: '2rem', fontWeight: '600', fontSize: '0.9rem' }}
        >
          ← Back to Policyholders
        </Button>

        {/* Profile Header Card */}
        <div style={{ backgroundColor: '#fff', borderRadius: '12px', border: `1px solid ${COLORS.border}`, padding: '2.5rem' }}>
          <Row>
            <Col md={8}>
              <h2 style={{ fontSize: '1.75rem', fontWeight: '700', color: COLORS.textMain, margin: 0 }}>
                {getFullName(holderData.personal)}
              </h2>
              <p style={{ color: COLORS.textMuted, fontSize: '0.9rem' }}>
                Member ID: {holderData.userId} • Registered since {
                  holderData.registeredPolicies && holderData.registeredPolicies.length > 0
                    ? formatDate(holderData.registeredPolicies[0].startDate)
                    : 'N/A'
                }
              </p>
              
              <Row className="mt-4">
                <Col md={6}>
                  <InfoField label="Email Address" value={holderData.emailId || 'N/A'} />
                </Col>
                <Col md={6}>
                  <InfoField label="Phone Number" value={holderData.personal?.mobileNo || 'N/A'} />
                </Col>
                <Col md={12}>
                  <InfoField label="Residential Address" value={getAddress(holderData.personal?.address)} />
                </Col>
              </Row>
            </Col>
          </Row>

          {/* Active Policies Section */}
          <SectionHeading title="Enrolled Policies" />
          {holderData.policiesWithDetails && holderData.policiesWithDetails.length > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              {holderData.policiesWithDetails.map((p, index) => (
                <div key={index} style={{ border: `1px solid ${COLORS.border}`, borderRadius: '8px', padding: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ fontSize: '0.65rem', fontWeight: '700', color: COLORS.textMuted }}>{p.policyNumber}</div>
                      <div style={{ fontWeight: '700', color: COLORS.textMain }}>{p.policyName || 'N/A'}</div>
                    </div>
                    <span style={{ 
                      fontSize: '0.7rem', 
                      fontWeight: '700', 
                      // color:  COLORS.success, 
                      backgroundColor: p.status.toUpperCase() === 'ACTIVE' ? '#ecfdf5' : '#f3f4f6', 
                      color: p.status.toUpperCase() === 'ACTIVE' ? COLORS.success : COLORS.textMuted, 
                      padding: '2px 8px', 
                      borderRadius: '4px' 
                    }}>
                      {p.status === 'ACTIVE' ? 'Active' : p.status}
                    </span>
                  </div>
                  <hr style={{ margin: '15px 0', borderTop: `1px solid ${COLORS.border}` }} />
                  <div className="d-flex justify-content-between" style={{ fontSize: '0.85rem' }}>
                    <div>
                      <span style={{ color: COLORS.textMuted }}>Coverage:</span>{' '}
                      <span style={{ fontWeight: '600' }}>
                        {p.totalSumInsured ? formatCurrency(p.totalSumInsured) : 'N/A'}
                      </span>
                    </div>
                    <div>
                      <span style={{ color: COLORS.textMuted }}>Premium:</span>{' '}
                      <span style={{ fontWeight: '600' }}>{p.premium ? formatPremium(p.premium) : 'N/A'}</span>
                    </div>
                  </div>
                  <div className="mt-2" style={{ fontSize: '0.75rem' }}>
                    <span style={{ color: COLORS.textMuted }}>Valid:</span>{' '}
                    <span style={{ fontWeight: '500' }}>
                      {formatDate(p.startDate)} - {formatDate(p.endDate)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ 
              textAlign: 'center', 
              padding: '2rem', 
              backgroundColor: '#f9fafb', 
              borderRadius: '8px',
              border: `1px dashed ${COLORS.border}`
            }}>
              <p style={{ color: COLORS.textMuted, margin: 0 }}>No policies enrolled</p>
            </div>
          )}

          {/* Claims History Table */}
          <SectionHeading title="Claims History" />
          {holderData.claimsHistory && holderData.claimsHistory.length > 0 ? (
            <Table responsive style={{ fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ borderBottom: `2px solid ${COLORS.border}` }}>
                  <th style={{ color: COLORS.textMuted, fontWeight: '600', padding: '12px 0' }}>Claim ID</th>
                  <th style={{ color: COLORS.textMuted, fontWeight: '600', padding: '12px 0' }}>Patient</th>
                  <th style={{ color: COLORS.textMuted, fontWeight: '600', padding: '12px 0' }}>Amount</th>
                  <th style={{ color: COLORS.textMuted, fontWeight: '600', padding: '12px 0' }}>Status</th>
                  <th style={{ padding: '12px 0' }}></th>
                </tr>
              </thead>
              <tbody>
                {holderData.claimsHistory.map(claim => (
                  <tr key={claim.claimId}>
                    <td style={{ padding: '16px 0', fontWeight: '600' }}>{claim.claimId}</td>
                    <td style={{ padding: '16px 0', color: COLORS.textMain }}>
                      <div>{claim.patientName}</div>
                      <div style={{ fontSize: '0.75rem', color: COLORS.textMuted }}>
                        {formatDate(claim.hospitalDetails?.admissionDate)}
                      </div>
                    </td>
                    <td style={{ padding: '16px 0', color: COLORS.textMain }}>
                      {formatCurrency(claim.billing?.claimedAmount || 0)}
                    </td>
                    <td style={{ padding: '16px 0' }}>
                      <span style={{ 
                        fontSize: '0.7rem', 
                        fontWeight: '700', 
                        color: claim.status === 'SUCCESS' ? COLORS.success : 
                               claim.status === 'PENDING' ? COLORS.warning :
                               claim.status === 'REJECTED' ? '#ef4444' : COLORS.textMuted,
                      }}>
                        ● {claim.status.toUpperCase()}
                      </span>
                    </td>
                    <td style={{ padding: '16px 0', textAlign: 'right' }}>
                      <Button 
                        variant="link" 
                        size="sm" 
                        style={{ color: COLORS.primary, fontWeight: '600', textDecoration: 'none' }}
                        onClick={() => navigate(`/admin/claims/${claim.claimId}`)}
                      >
                        Details
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <div style={{ 
              textAlign: 'center', 
              padding: '2rem', 
              backgroundColor: '#f9fafb', 
              borderRadius: '8px',
              border: `1px dashed ${COLORS.border}`
            }}>
              <p style={{ color: COLORS.textMuted, margin: 0 }}>No claims submitted yet</p>
            </div>
          )}
        </div>
      </Container>
    </div>
  );
};

export default AdminPolicyholderOverview;