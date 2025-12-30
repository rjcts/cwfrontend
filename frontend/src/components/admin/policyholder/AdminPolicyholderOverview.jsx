import React from 'react';
import { Container, Row, Col, Button, Table } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';

const AdminPolicyholderOverview = () => {
  const { policyholderId } = useParams();
  const navigate = useNavigate();

  const COLORS = {
    bg: '#f9fafb',
    border: '#e5e7eb',
    textMain: '#111827',
    textMuted: '#6b7280',
    primary: '#4f46e5',
    success: '#10b981',
    warning: '#f59e0b'
  };

  // Static Data for the specific policyholder
  const holderData = {
    id: policyholderId || "PH-9920",
    name: "John Alexander Doe",
    email: "john.doe@example.com",
    phone: "+91 98765 43210",
    address: "123, Park Avenue, Sector 15, Gurgaon, HR 122001",
    joined: "12 Jan 2024",
    policies: [
      { id: "POL-002", name: "Gold Elite Health", number: "HLT-GLD-7782", status: "Active", coverage: "₹25,00,000", premium: "₹2,500/mo" },
      { id: "POL-005", name: "Critical Care Pro", number: "HLT-PRO-9901", status: "Active", coverage: "₹50,00,000", premium: "₹3,200/mo" }
    ],
    claimsHistory: [
      { id: "CLM-99281", date: "15 May 2024", type: "Hospitalization", amount: "₹2,45,000", status: "In Review" },
      { id: "CLM-88102", date: "12 Dec 2023", type: "Reimbursement", amount: "₹15,200", status: "Settled" }
    ]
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
              <h2 style={{ fontSize: '1.75rem', fontWeight: '700', color: COLORS.textMain, margin: 0 }}>{holderData.name}</h2>
              <p style={{ color: COLORS.textMuted, fontSize: '0.9rem' }}>Member ID: {holderData.id} • Registered since {holderData.joined}</p>
              
              <Row className="mt-4">
                <Col md={6}><InfoField label="Email Address" value={holderData.email} /></Col>
                <Col md={6}><InfoField label="Phone Number" value={holderData.phone} /></Col>
                <Col md={12}><InfoField label="Residential Address" value={holderData.address} /></Col>
              </Row>
            </Col>
            {/* <Col md={4} className="text-md-end">
              <Button style={{ backgroundColor: COLORS.primary, border: 'none', padding: '10px 24px', fontWeight: '600', borderRadius: '8px' }}>
                Edit Member Info
              </Button>
            </Col> */}
          </Row>

          {/* Active Policies Section */}
          <SectionHeading title="Enrolled Policies" />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            {holderData.policies.map(p => (
              <div key={p.id} style={{ border: `1px solid ${COLORS.border}`, borderRadius: '8px', padding: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontSize: '0.65rem', fontWeight: '700', color: COLORS.textMuted }}>{p.number}</div>
                    <div style={{ fontWeight: '700', color: COLORS.textMain }}>{p.name}</div>
                  </div>
                  <span style={{ fontSize: '0.7rem', fontWeight: '700', color: COLORS.success, backgroundColor: '#ecfdf5', padding: '2px 8px', borderRadius: '4px' }}>{p.status}</span>
                </div>
                <hr style={{ margin: '15px 0', borderTop: `1px solid ${COLORS.border}` }} />
                <div className="d-flex justify-content-between" style={{ fontSize: '0.85rem' }}>
                  <div><span style={{ color: COLORS.textMuted }}>Coverage:</span> <span style={{ fontWeight: '600' }}>{p.coverage}</span></div>
                  <div><span style={{ color: COLORS.textMuted }}>Premium:</span> <span style={{ fontWeight: '600' }}>{p.premium}</span></div>
                </div>
              </div>
            ))}
          </div>

          {/* Claims History Table */}
          <SectionHeading title="Claims History" />
          <Table responsive style={{ fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: `2px solid ${COLORS.border}` }}>
                <th style={{ color: COLORS.textMuted, fontWeight: '600', padding: '12px 0' }}>Claim ID</th>
                <th style={{ color: COLORS.textMuted, fontWeight: '600', padding: '12px 0' }}>Type</th>
                <th style={{ color: COLORS.textMuted, fontWeight: '600', padding: '12px 0' }}>Amount</th>
                <th style={{ color: COLORS.textMuted, fontWeight: '600', padding: '12px 0' }}>Status</th>
                <th style={{ padding: '12px 0' }}></th>
              </tr>
            </thead>
            <tbody>
              {holderData.claimsHistory.map(claim => (
                <tr key={claim.id}>
                  <td style={{ padding: '16px 0', fontWeight: '600' }}>{claim.id}</td>
                  <td style={{ padding: '16px 0', color: COLORS.textMain }}>{claim.type}</td>
                  <td style={{ padding: '16px 0', color: COLORS.textMain }}>{claim.amount}</td>
                  <td style={{ padding: '16px 0' }}>
                    <span style={{ 
                      fontSize: '0.7rem', 
                      fontWeight: '700', 
                      color: claim.status === 'Settled' ? COLORS.success : COLORS.warning,
                    }}>
                      ● {claim.status.toUpperCase()}
                    </span>
                  </td>
                  <td style={{ padding: '16px 0', textAlign: 'right' }}>
                    <Button variant="link" size="sm" style={{ color: COLORS.primary, fontWeight: '600', textDecoration: 'none' }}
                    onClick={()=>navigate("/admin/claims/"+claim.id)}
                    >
                      Details
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      </Container>
    </div>
  );
};

export default AdminPolicyholderOverview;