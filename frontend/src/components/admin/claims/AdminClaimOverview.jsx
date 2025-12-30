import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Button } from 'react-bootstrap';
import { useNavigate, useParams } from 'react-router-dom';

const AdminClaimOverview = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // Get Claim ID from URL
  const [claim, setClaim] = useState(null);

  const COLORS = {
    bg: '#f9fafb',
    border: '#e5e7eb',
    textMain: '#111827',
    textMuted: '#6b7280',
    primary: '#4f46e5',
  };

  useEffect(() => {
    // Mock fetching data based on ID
    const mockData = {
      claimId: id || 'CLM-0001',
      status: 'Pending',
      amount: '₹50,000',
      dateSubmitted: '10 May, 2024',
      description: 'Accident Recovery - Bone Fracture Treatment',
      policyholder: {
        name: 'John Doe',
        email: 'john.doe@example.com',
        phone: '+91 98765 43210',
        policyType: 'Family Health Optima',
        policyNumber: 'POL-882299'
      },
      medicalDetails: {
        hospital: 'City General Hospital',
        admissionDate: '08 May, 2024',
        dischargeDate: '12 May, 2024',
        diagnosis: 'Compound fracture in right radius'
      }
    };
    setClaim(mockData);
  }, [id]);

  const getStatusStyle = (status) => {
    const styles = {
      Pending: { color: '#ffffff', bg: '#f59e0b' },
      Approved: { color: '#ffffff', bg: '#10b981' },
      Rejected: { color: '#ffffff', bg: '#ef4444' },
      Settled: { color: '#ffffff', bg: '#3b82f6' },
    };
    return styles[status] || { color: '#ffffff', bg: '#6b7280' };
  };

  if (!claim) return <div className="p-5 text-center">Loading...</div>;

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
                <span style={{ fontWeight: '600', color: COLORS.textMain }}>{claim.policyholder.name}</span>
              </Col>
              <Col md={4}>
                <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.75rem' }}>Policy Number</label>
                <span style={{ fontWeight: '600', color: COLORS.textMain }}>{claim.policyholder.policyNumber}</span>
              </Col>
              <Col md={4}>
                <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.75rem' }}>Contact</label>
                <span style={{ fontWeight: '600', color: COLORS.textMain }}>{claim.policyholder.phone}</span>
              </Col>
            </Row>
          </section>

          {/* Section: Claim Details */}
          <section className="mb-5">
            <h3 style={{ fontSize: '0.75rem', color: COLORS.textMuted, fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1.5rem', borderBottom: `1px solid ${COLORS.border}`, paddingBottom: '0.5rem' }}>
              Claim Details
            </h3>
            <Row className="g-4 mb-4">
              <Col md={4}>
                <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.75rem' }}>Claim Amount</label>
                <span style={{ fontWeight: '700', color: COLORS.primary, fontSize: '1.1rem' }}>{claim.amount}</span>
              </Col>
              <Col md={4}>
                <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.75rem' }}>Date Filed</label>
                <span style={{ fontWeight: '600', color: COLORS.textMain }}>{claim.dateSubmitted}</span>
              </Col>
            </Row>
            <Row>
              <Col xs={12}>
                <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.75rem' }}>Description</label>
                <p style={{ color: COLORS.textMain, fontSize: '0.9rem', lineHeight: '1.6' }}>{claim.description}</p>
              </Col>
            </Row>
          </section>

          {/* Section: Medical Info */}
          <section className="mb-4">
            <h3 style={{ fontSize: '0.75rem', color: COLORS.textMuted, fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1.5rem', borderBottom: `1px solid ${COLORS.border}`, paddingBottom: '0.5rem' }}>
              Medical & Hospitalization
            </h3>
            <Row className="g-4">
              <Col md={6}>
                <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.75rem' }}>Hospital</label>
                <span style={{ fontWeight: '600', color: COLORS.textMain }}>{claim.medicalDetails.hospital}</span>
              </Col>
              <Col md={6}>
                <label style={{ display: 'block', color: COLORS.textMuted, fontSize: '0.75rem' }}>Diagnosis</label>
                <span style={{ fontWeight: '600', color: COLORS.textMain }}>{claim.medicalDetails.diagnosis}</span>
              </Col>
            </Row>
          </section>

          {/* Actions */}
          <div className="d-flex gap-3 mt-5 pt-4" style={{ borderTop: `1px solid ${COLORS.border}` }}>
            <Button 
              style={{ backgroundColor: COLORS.primary, border: 'none', padding: '0.6rem 2rem', fontWeight: '600', borderRadius: '8px' }}
              onClick={() => navigate(`/admin/claims/${claim.claimId}/approve`)}
            >
              Review Claim
            </Button>
            <Button 
              variant="outline-secondary" 
              style={{ borderRadius: '8px', padding: '0.6rem 2rem', fontWeight: '500' }}
            >
              Download Documents
            </Button>
          </div>

        </div>
      </Container>
    </div>
  );
};

export default AdminClaimOverview;