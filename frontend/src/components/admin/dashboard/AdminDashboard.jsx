import React from 'react';
import { Container, Row, Col, Table, Button } from 'react-bootstrap';

const AdminDashboard = () => {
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

  const stats = {
    totalClaims: 150,
    pendingClaims: 45,
    approvedClaims: 98,
    rejectedClaims: 7,
    totalPayout: '₹24,50,000'
  };

  const recentClaims = [
    { id: 'CLM001', holder: 'John Doe', amount: '₹5,000', status: 'Pending', date: 'Oct 01, 2025' },
    { id: 'CLM002', holder: 'Jane Smith', amount: '₹12,000', status: 'Approved', date: 'Oct 02, 2025' },
    { id: 'CLM003', holder: 'Bob Johnson', amount: '₹8,000', status: 'Under Review', date: 'Oct 03, 2025' },
    { id: 'CLM004', holder: 'Alice Brown', amount: '₹3,000', status: 'Rejected', date: 'Oct 04, 2025' }
  ];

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
            <div style={{ fontSize: '0.7rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase' }}>Current Month Payout</div>
            <div style={{ fontSize: '1.5rem', fontWeight: '700', color: COLORS.success }}>{stats.totalPayout}</div>
          </div>
        </div>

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
                  {recentClaims.map((claim) => (
                    <tr key={claim.id}>
                      <td style={{ padding: '16px', fontWeight: '600' }}>{claim.id}</td>
                      <td style={{ padding: '16px' }}>
                        <div style={{ fontWeight: '500' }}>{claim.holder}</div>
                        <div style={{ fontSize: '0.75rem', color: COLORS.textMuted }}>{claim.date} • {claim.amount}</div>
                      </td>
                      <td style={{ padding: '16px', verticalAlign: 'middle' }}>
                        <span style={{ 
                          fontSize: '0.65rem', 
                          fontWeight: '700', 
                          textTransform: 'uppercase',
                          color: claim.status === 'Approved' ? COLORS.success : claim.status === 'Rejected' ? COLORS.danger : COLORS.warning
                        }}>
                          ● {claim.status}
                        </span>
                      </td>
                      <td style={{ padding: '16px', textAlign: 'right', verticalAlign: 'middle' }}>
                        <Button variant="link" size="sm" style={{ color: COLORS.primary, textDecoration: 'none', fontWeight: '600' }}>
                          Review →
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          </Col>

          {/* Quick Actions Sidebar */}
          <Col md={4}>
            <SectionHeading title="Operations" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <Button style={{ 
                backgroundColor: COLORS.primary, 
                border: 'none', 
                padding: '14px', 
                fontWeight: '600', 
                borderRadius: '8px',
                textAlign: 'left',
                fontSize: '0.85rem'
              }}>
                Process Approval Queue
              </Button>
              <Button variant="outline-secondary" style={{ 
                padding: '14px', 
                fontWeight: '600', 
                borderRadius: '8px',
                textAlign: 'left',
                fontSize: '0.85rem',
                backgroundColor: '#fff',
                borderColor: COLORS.border,
                color: COLORS.textMain
              }}>
                Generate Rejection Letters
              </Button>
              <div style={{ 
                marginTop: '10px',
                padding: '20px', 
                backgroundColor: '#fff', 
                border: `1px dashed ${COLORS.border}`, 
                borderRadius: '8px' 
              }}>
                <div style={{ fontSize: '0.7rem', fontWeight: '700', color: COLORS.danger, textTransform: 'uppercase', marginBottom: '4px' }}>
                  Fraud Alert
                </div>
                <div style={{ fontSize: '0.85rem', color: COLORS.textMuted }}>
                  3 claims flagged by AI for inconsistent hospital billing.
                </div>
                <Button variant="link" className="p-0 mt-2" style={{ color: COLORS.danger, fontSize: '0.8rem', fontWeight: '700', textDecoration: 'none' }}>
                  Investigate Flags
                </Button>
              </div>
            </div>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default AdminDashboard;