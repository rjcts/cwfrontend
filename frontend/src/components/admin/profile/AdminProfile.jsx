import React, { useState } from 'react';
import { Container, Row, Col, Button, Form, Modal } from 'react-bootstrap';
import toast from 'react-hot-toast';

const AdminProfile = () => {
  const [showEditModal, setShowEditModal] = useState(false);
  const [editField, setEditField] = useState('');

  const COLORS = {
    bg: '#f9fafb',
    border: '#e5e7eb',
    textMain: '#111827',
    textMuted: '#6b7280',
    primary: '#4f46e5',
  };

  // Static company data
  const companyData = {
    companyName: 'ClaimWise Insurance Ltd.',
    registrationNumber: 'CIN: U66010MH2010PLC198765',
    gstNumber: 'GST: 27AABCC1234D1Z5',
    irdaiLicense: 'IRDAI License: 142/2010',
    headOffice: {
      address: '401, Fortune Towers, Andheri East',
      city: 'Mumbai',
      state: 'Maharashtra',
      zipCode: '400069',
      country: 'India'
    },
    contact: {
      phone: '+91 22 6789 5432',
      tollFree: '1800 123 4567',
      email: 'support@claimwise.in',
      website: 'www.claimwise.in'
    },
    operational: {
      establishedYear: '2010',
      totalPolicies: '2,45,678',
      activeClaims: '1,234',
      totalPayouts: '₹456.7 Cr',
      employees: '850+'
    },
    bankDetails: {
      bankName: 'HDFC Bank',
      accountNumber: '****7890',
      ifscCode: 'HDFC0001234',
      branch: 'Andheri East, Mumbai'
    },
    compliance: {
      panNumber: 'AABCC1234D',
      tanNumber: 'MBCC12345E',
      lastAuditDate: '31-Mar-2025',
      nextRenewal: '15-Jun-2026'
    }
  };

  const InfoRow = ({ label, value }) => (
    <div style={{ 
      display: 'flex', 
      padding: '12px 0', 
      borderBottom: `1px solid ${COLORS.border}`,
      fontSize: '0.9rem'
    }}>
      <div style={{ width: '200px', color: COLORS.textMuted, fontWeight: '500' }}>
        {label}
      </div>
      <div style={{ color: COLORS.textMain, fontWeight: '500', flex: 1 }}>
        {value || '—'}
      </div>
    </div>
  );

  const SectionHeading = ({ title }) => (
    <div style={{ 
      fontSize: '0.65rem', 
      fontWeight: '700', 
      color: COLORS.primary, 
      textTransform: 'uppercase', 
      letterSpacing: '0.08em',
      marginTop: '2rem',
      marginBottom: '1rem'
    }}>
      {title}
    </div>
  );

  return (
    <div style={{ backgroundColor: COLORS.bg, minHeight: '100vh', padding: '3rem 1rem' }}>
      <Container style={{ maxWidth: '1000px' }}>
        
        {/* Header */}
        <div style={{ marginBottom: '3rem' }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: '700', color: COLORS.textMain, margin: 0 }}>
            Admin Profile
          </h1>
          <p style={{ color: COLORS.textMuted, fontSize: '0.85rem', margin: '4px 0 0' }}>
            Organization details and compliance information
          </p>
        </div>

        {/* Main Content Card */}
        <div style={{ backgroundColor: '#fff', borderRadius: '12px', border: `1px solid ${COLORS.border}`, padding: '2.5rem' }}>
          
          {/* Company Identity */}
          <div style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.3rem', fontWeight: '700', color: COLORS.textMain, marginBottom: '0.5rem' }}>
              {companyData.companyName}
            </h2>
            <div style={{ fontSize: '0.8rem', color: COLORS.textMuted }}>
              {companyData.registrationNumber}
            </div>
          </div>

          <SectionHeading title="Registered Office" />
          <div className="mb-4">
            <InfoRow label="Address" value={companyData.headOffice.address} />
            <InfoRow label="City" value={companyData.headOffice.city} />
            <InfoRow label="State" value={companyData.headOffice.state} />
            <InfoRow label="PIN Code" value={companyData.headOffice.zipCode} />
            <InfoRow label="Country" value={companyData.headOffice.country} />
          </div>

          <SectionHeading title="Contact Information" />
          <div className="mb-4">
            <InfoRow label="Phone" value={companyData.contact.phone} />
            <InfoRow label="Toll-Free" value={companyData.contact.tollFree} />
            <InfoRow label="Email" value={companyData.contact.email} />
            <InfoRow label="Website" value={companyData.contact.website} />
          </div>

          <Row>
            <Col md={6}>
              <SectionHeading title="Operational Overview" />
              <div className="mb-4">
                <InfoRow label="Established" value={companyData.operational.establishedYear} />
                <InfoRow label="Total Policies" value={companyData.operational.totalPolicies} />
                <InfoRow label="Active Claims" value={companyData.operational.activeClaims} />
                <InfoRow label="Total Payouts" value={companyData.operational.totalPayouts} />
                <InfoRow label="Employees" value={companyData.operational.employees} />
              </div>
            </Col>

            <Col md={6}>
              <SectionHeading title="Compliance & Licenses" />
              <div className="mb-4">
                <InfoRow label="GST Number" value={companyData.gstNumber} />
                <InfoRow label="IRDAI License" value={companyData.irdaiLicense} />
                <InfoRow label="PAN" value={companyData.compliance.panNumber} />
                <InfoRow label="TAN" value={companyData.compliance.tanNumber} />
                <InfoRow label="Last Audit" value={companyData.compliance.lastAuditDate} />
              </div>
            </Col>
          </Row>

          <SectionHeading title="Bank Details" />
          <div className="mb-4">
            <InfoRow label="Bank Name" value={companyData.bankDetails.bankName} />
            <InfoRow label="Account Number" value={companyData.bankDetails.accountNumber} />
            <InfoRow label="IFSC Code" value={companyData.bankDetails.ifscCode} />
            <InfoRow label="Branch" value={companyData.bankDetails.branch} />
          </div>

          {/* Action Button */}
          {/* <div className="d-flex justify-content-end mt-5 pt-4" style={{ borderTop: `1px solid ${COLORS.border}` }}>
            <Button 
              variant="link" 
              onClick={() => setShowEditModal(true)}
              style={{ 
                color: COLORS.primary, 
                textDecoration: 'none', 
                fontWeight: '600',
                fontSize: '0.9rem'
              }}
            >
              Request Profile Update
            </Button>
          </div> */}
        </div>

        {/* Statistics Cards */}
        <Row className="mt-4 g-3">
          <Col md={3}>
            <div style={{ 
              backgroundColor: '#fff', 
              border: `1px solid ${COLORS.border}`, 
              borderRadius: '12px',
              padding: '20px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '0.65rem', color: COLORS.textMuted, textTransform: 'uppercase', fontWeight: '700', letterSpacing: '0.05em', marginBottom: '8px' }}>
                Uptime
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: '700', color: COLORS.primary }}>
                99.9%
              </div>
            </div>
          </Col>
          <Col md={3}>
            <div style={{ 
              backgroundColor: '#fff', 
              border: `1px solid ${COLORS.border}`, 
              borderRadius: '12px',
              padding: '20px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '0.65rem', color: COLORS.textMuted, textTransform: 'uppercase', fontWeight: '700', letterSpacing: '0.05em', marginBottom: '8px' }}>
                Claim Settled
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#10b981' }}>
                98.5%
              </div>
            </div>
          </Col>
          <Col md={3}>
            <div style={{ 
              backgroundColor: '#fff', 
              border: `1px solid ${COLORS.border}`, 
              borderRadius: '12px',
              padding: '20px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '0.65rem', color: COLORS.textMuted, textTransform: 'uppercase', fontWeight: '700', letterSpacing: '0.05em', marginBottom: '8px' }}>
                Avg. TAT
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#f59e0b' }}>
                3.2 Days
              </div>
            </div>
          </Col>
          <Col md={3}>
            <div style={{ 
              backgroundColor: '#fff', 
              border: `1px solid ${COLORS.border}`, 
              borderRadius: '12px',
              padding: '20px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '0.65rem', color: COLORS.textMuted, textTransform: 'uppercase', fontWeight: '700', letterSpacing: '0.05em', marginBottom: '8px' }}>
                CSAT Score
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#10b981' }}>
                4.8/5
              </div>
            </div>
          </Col>
        </Row>

      </Container>

      {/* Edit Request Modal */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)} centered>
        <Modal.Body style={{ padding: '2rem' }}>
          <h5 style={{ fontWeight: '700', color: COLORS.textMain, marginBottom: '1rem' }}>
            Request Profile Update
          </h5>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label style={{ fontSize: '0.75rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase' }}>
                Field to Update
              </Form.Label>
              <Form.Select 
                value={editField}
                onChange={(e) => setEditField(e.target.value)}
                style={{ fontSize: '0.9rem', padding: '10px', borderColor: COLORS.border }}
              >
                <option value="">Select field...</option>
                <option value="contact">Contact Information</option>
                <option value="address">Office Address</option>
                <option value="bank">Bank Details</option>
                <option value="compliance">Compliance Documents</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label style={{ fontSize: '0.75rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase' }}>
                Details / Reason
              </Form.Label>
              <Form.Control 
                as="textarea" 
                rows={3}
                placeholder="Describe the changes needed..."
                style={{ fontSize: '0.9rem', borderColor: COLORS.border }}
              />
            </Form.Group>
            <div className="d-flex justify-content-end gap-2 mt-4">
              <Button 
                variant="link" 
                onClick={() => setShowEditModal(false)}
                style={{ color: COLORS.textMuted, textDecoration: 'none', fontWeight: '600' }}
              >
                Cancel
              </Button>
              <Button 
                style={{ 
                  backgroundColor: COLORS.primary, 
                  border: 'none', 
                  padding: '10px 24px', 
                  fontWeight: '600', 
                  borderRadius: '8px' 
                }}
                onClick={() => {
                  toast.success('Update request submitted to Super Admin');
                  setShowEditModal(false);
                  setEditField('');
                }}
              >
                Submit Request
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default AdminProfile;