import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Button, Table } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import { formatPremium } from '../../../utils/formatters';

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
        const userResponse = await fetch(`http://localhost:5000/users?id=${policyholderId}`);
        const userData = await userResponse.json();
        
        if (!userData || userData.length === 0) {
          setError('Policyholder not found');
          setLoading(false);
          return;
        }
        
        const user = userData[0];
        
        // Fetch policy details for all registered policies
        const policiesWithDetails = await Promise.all(
          (user.registeredPolicies || []).map(async (regPolicy) => {
            const policyResponse = await fetch(`http://localhost:5000/allPolicies?policyNumber=${regPolicy.policyNumber}`);
            const policyData = await policyResponse.json();
            return {
              ...regPolicy,
              details: policyData && policyData.length > 0 ? policyData[0] : null
            };
          })
        );
        
        // Fetch claims for this user
        const claimsResponse = await fetch(`http://localhost:5000/allClaims?policyholderId=${policyholderId}`);
        const claimsData = await claimsResponse.json();
        
        setHolderData({
          ...user,
          policiesWithDetails,
          claimsHistory: claimsData || []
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
  const getFullName = (nameObj) => {
    if (!nameObj) return 'N/A';
    if (typeof nameObj === 'string') return nameObj;
    return `${nameObj.firstName || ''} ${nameObj.middleName || ''} ${nameObj.lastName || ''}`.trim();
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
                {getFullName(holderData.personal?.name)}
              </h2>
              <p style={{ color: COLORS.textMuted, fontSize: '0.9rem' }}>
                Member ID: {holderData.id} • Registered since {
                  holderData.registeredPolicies && holderData.registeredPolicies.length > 0
                    ? formatDate(holderData.registeredPolicies[0].validity.startDate)
                    : 'N/A'
                }
              </p>
              
              <Row className="mt-4">
                <Col md={6}>
                  <InfoField label="Email Address" value={holderData.account?.emailId || 'N/A'} />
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
                      <div style={{ fontWeight: '700', color: COLORS.textMain }}>{p.details?.policyName || 'N/A'}</div>
                    </div>
                    <span style={{ 
                      fontSize: '0.7rem', 
                      fontWeight: '700', 
                      color: p.status === 'Active' ? COLORS.success : COLORS.textMuted, 
                      backgroundColor: p.status === 'Active' ? '#ecfdf5' : '#f3f4f6', 
                      padding: '2px 8px', 
                      borderRadius: '4px' 
                    }}>
                      {p.status}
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
                      <span style={{ fontWeight: '600' }}>{p.details?.premium ? formatPremium(p.details.premium) : 'N/A'}</span>
                    </div>
                  </div>
                  <div className="mt-2" style={{ fontSize: '0.75rem' }}>
                    <span style={{ color: COLORS.textMuted }}>Valid:</span>{' '}
                    <span style={{ fontWeight: '500' }}>
                      {formatDate(p.validity?.startDate)} - {formatDate(p.validity?.endDate)}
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
                        color: claim.status === 'Success' ? COLORS.success : 
                               claim.status === 'Pending' ? COLORS.warning :
                               claim.status === 'Rejected' ? '#ef4444' : COLORS.textMuted,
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