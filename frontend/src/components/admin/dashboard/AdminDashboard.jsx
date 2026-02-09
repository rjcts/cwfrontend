import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Table, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import API_ENDPOINTS from '../../../config/apiConfig';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalClaims: 0,
    pendingClaims: 0,
    approvedClaims: 0,
    rejectedClaims: 0,
    totalPayout: 0
  });
  const [recentClaims, setRecentClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const COLORS = {
    bg: '#f9fafb',
    border: '#e5e7eb',
    textMain: '#111827',
    textMuted: '#6b7280',
    primary: '#4f46e5',
    success: '#10b981',
    warning: '#f59e0b',
    danger: '#ef4444'
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      setError(null);
      
      try {
        // Fetch all claims
        const claimsResponse = await fetch(API_ENDPOINTS.CLAIMS.GET_ALL());
        const claimsResult = await claimsResponse.json();
        
        // Extract claims data from wrapped response
        let claimsData = [];
        if (claimsResult.data && Array.isArray(claimsResult.data)) {
          claimsData = claimsResult.data;
        } else if (Array.isArray(claimsResult)) {
          claimsData = claimsResult;
        } else {
          console.warn('Unexpected claims response format:', claimsResult);
          claimsData = [];
        }
        
        // Calculate statistics
        const totalClaims = claimsData.length;
        const pendingClaims = claimsData.filter(c => c.status?.toUpperCase() === 'PENDING').length;
        const approvedClaims = claimsData.filter(c => c.status?.toUpperCase() === 'SUCCESS').length;
        const rejectedClaims = claimsData.filter(c => c.status?.toUpperCase() === 'REJECTED').length;
        
        // Calculate total payout (sum of approved amounts)
        const totalPayout = claimsData
          .filter(c => c.status?.toUpperCase() === 'SUCCESS')
          .reduce((sum, claim) => sum + (claim.billing?.approvedAmount || 0), 0);
        
        setStats({
          totalClaims,
          pendingClaims,
          approvedClaims,
          rejectedClaims,
          totalPayout
        });
        
        // Get recent claims (last 5, sorted by creation date)
        const sortedClaims = [...claimsData]
          .sort((a, b) => {
            const dateA = new Date(a.createdAt || a.hospitalDetails?.admissionDate || 0);
            const dateB = new Date(b.createdAt || b.hospitalDetails?.admissionDate || 0);
            return dateB - dateA;
          })
          .slice(0, 5);
        
        setRecentClaims(sortedClaims);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        setError('Failed to load dashboard data');
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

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

  const StatBox = ({ label, value, color }) => (
    <div style={{ 
      padding: '24px', 
      backgroundColor: '#fff', 
      border: `1px solid ${COLORS.border}`, 
      borderRadius: '12px' 
    }}>
      <div style={{ fontSize: '0.7rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>
        {label}
      </div>
      <div style={{ fontSize: '1.5rem', fontWeight: '700', color: color || COLORS.textMain }}>
        {value}
      </div>
    </div>
  );

  const SectionHeading = ({ title }) => (
    <div style={{ 
      fontSize: '0.75rem', 
      fontWeight: '700', 
      color: COLORS.primary, 
      textTransform: 'uppercase', 
      letterSpacing: '0.05em', 
      marginBottom: '1.2rem', 
      marginTop: '2.5rem' 
    }}>
      {title}
    </div>
  );

  return (
    <div style={{ backgroundColor: COLORS.bg, minHeight: '100vh', padding: '3rem 1rem' }}>
      <Container style={{ maxWidth: '1100px' }}>
        
        {/* Header */}
        <div className="mb-5 d-flex justify-content-between align-items-end">
          <div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: COLORS.textMain, margin: 0 }}>System Overview</h2>
            <p style={{ color: COLORS.textMuted, fontSize: '0.85rem', margin: '4px 0 0' }}>Real-time claim processing and payout metrics</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.7rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase' }}>Total Approved Payout</div>
            <div style={{ fontSize: '1.5rem', fontWeight: '700', color: COLORS.success }}>
              {loading ? '...' : formatCurrency(stats.totalPayout)}
            </div>
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="text-center p-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3" style={{ color: COLORS.textMuted }}>Loading dashboard...</p>
          </div>
        ) : error ? (
          <div className="text-center p-5">
            <i className="bi bi-exclamation-triangle-fill text-warning" style={{ fontSize: '3rem' }}></i>
            <p className="mt-3" style={{ color: COLORS.textMain }}>{error}</p>
          </div>
        ) : (
          <>
            {/* Stats Grid */}
            <Row className="g-3">
              <Col md={3}><StatBox label="Total Claims" value={stats.totalClaims} /></Col>
              <Col md={3}><StatBox label="Pending Review" value={stats.pendingClaims} color={COLORS.warning} /></Col>
              <Col md={3}><StatBox label="Approved" value={stats.approvedClaims} color={COLORS.success} /></Col>
              <Col md={3}><StatBox label="Flagged/Rejected" value={stats.rejectedClaims} color={COLORS.danger} /></Col>
            </Row>

        <Row className="mt-2">
            {/* Recent Claims Table */}
            <Col md={8}>
              <SectionHeading title="Queue: Recent Claims" />
              <div style={{ backgroundColor: '#fff', borderRadius: '12px', border: `1px solid ${COLORS.border}`, overflow: 'hidden' }}>
                <Table hover responsive style={{ margin: 0, fontSize: '0.9rem' }}>
                  <thead style={{ backgroundColor: '#fcfcfd' }}>
                    <tr>
                      <th style={{ padding: '16px', color: COLORS.textMuted, fontWeight: '600' }}>ID</th>
                      <th style={{ padding: '16px', color: COLORS.textMuted, fontWeight: '600' }}>Policyholder</th>
                      <th style={{ padding: '16px', color: COLORS.textMuted, fontWeight: '600' }}>Status</th>
                      <th style={{ padding: '16px', color: COLORS.textMuted, fontWeight: '600', textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentClaims.length > 0 ? (
                      recentClaims.map((claim) => (
                        <tr key={claim.claimId}>
                          <td style={{ padding: '16px', fontWeight: '600' }}>{claim.claimId}</td>
                          <td style={{ padding: '16px' }}>
                            <div style={{ fontWeight: '500' }}>{claim.patientName}</div>
                            <div style={{ fontSize: '0.75rem', color: COLORS.textMuted }}>
                              {formatDate(claim.hospitalDetails?.admissionDate)} • {formatCurrency(claim.billing?.claimedAmount || 0)}
                            </div>
                          </td>
                          <td style={{ padding: '16px', verticalAlign: 'middle' }}>
                            <span style={{ 
                              fontSize: '0.65rem', 
                              fontWeight: '700', 
                              textTransform: 'uppercase',
                              color: claim.status?.toUpperCase() === 'SUCCESS' ? COLORS.success : 
                                     claim.status?.toUpperCase() === 'REJECTED' ? COLORS.danger : COLORS.warning
                            }}>
                              ● {claim.status}
                            </span>
                          </td>
                          <td style={{ padding: '16px', textAlign: 'right', verticalAlign: 'middle' }}>
                            <Button 
                              variant="link" 
                              size="sm" 
                              style={{ color: COLORS.primary, textDecoration: 'none', fontWeight: '600' }}
                              onClick={() => navigate(`/admin/claims/${claim.claimId}`)}
                            >
                              Review →
                            </Button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="4" style={{ padding: '3rem', textAlign: 'center', color: COLORS.textMuted }}>
                          No recent claims
                        </td>
                      </tr>
                    )}
                  </tbody>
                </Table>
              </div>
              </Col>

            {/* Quick Actions Sidebar */}
            <Col md={4}>
              <SectionHeading title="Operations" />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <Button 
                  style={{ 
                    backgroundColor: COLORS.primary, 
                    border: 'none', 
                    padding: '14px', 
                    fontWeight: '600', 
                    borderRadius: '8px',
                    textAlign: 'left',
                    fontSize: '0.85rem'
                  }}
                  onClick={() => navigate('/admin/claims')}
                >
                  Process Approval Queue
                </Button>
                <Button 
                  variant="outline-secondary" 
                  style={{ 
                    padding: '14px', 
                    fontWeight: '600', 
                    borderRadius: '8px',
                    textAlign: 'left',
                    fontSize: '0.85rem',
                    backgroundColor: '#fff',
                    borderColor: COLORS.border,
                    color: COLORS.textMain
                  }}
                  onClick={() => navigate('/admin/payouts')}
                >
                  Manage Payouts
                </Button>
                <div style={{ 
                  marginTop: '10px',
                  padding: '20px', 
                  backgroundColor: '#fff', 
                  border: `1px dashed ${COLORS.border}`, 
                  borderRadius: '8px' 
                }}>
                  <div style={{ fontSize: '0.7rem', fontWeight: '700', color: COLORS.danger, textTransform: 'uppercase', marginBottom: '4px' }}>
                    System Alert
                  </div>
                  <div style={{ fontSize: '0.85rem', color: COLORS.textMuted }}>
                    {stats.pendingClaims} {stats.pendingClaims === 1 ? 'claim' : 'claims'} pending review
                  </div>
                  <Button 
                    variant="link" 
                    className="p-0 mt-2" 
                    style={{ color: COLORS.danger, fontSize: '0.8rem', fontWeight: '700', textDecoration: 'none' }}
                    onClick={() => navigate('/admin/claims')}
                  >
                    Review Claims
                  </Button>
                </div>
              </div>
            </Col>
          </Row>
          </>
        )}
      </Container>
    </div>
  );
};

export default AdminDashboard;