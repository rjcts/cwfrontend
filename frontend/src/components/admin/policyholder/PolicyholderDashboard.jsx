import React from 'react';
import { Container, Form, Row, Col, Table, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

const AdminPolicyholderList = () => {
  const navigate = useNavigate();
  
  const COLORS = {
    bg: '#f9fafb',
    border: '#e5e7eb',
    textMain: '#111827',
    textMuted: '#6b7280',
    primary: '#4f46e5',
    success: '#10b981',
  };

  // Static Policyholder Data
  const policyholders = [
    { id: "PH-9920", name: "John Alexander Doe", email: "john.doe@example.com", policy: "Gold Elite Health", premium: "Paid", joined: "12 Jan 2024" },
    { id: "PH-9921", name: "Sarah Jenkins", email: "s.jenkins@provider.com", policy: "Care Shield Basic", premium: "Due", joined: "05 Feb 2024" },
    { id: "PH-9922", name: "Michael Vance", email: "m.vance@workmail.com", policy: "Critical Care Pro", premium: "Paid", joined: "20 Mar 2024" },
    { id: "PH-9923", name: "Elena Rodriguez", email: "elena.rod@gmail.com", policy: "Family Floater Plus", premium: "Paid", joined: "15 Apr 2024" },
    { id: "PH-9924", name: "David Kim", email: "d.kim@outlook.com", policy: "Silver Saver Medical", premium: "Grace Period", joined: "02 May 2024" },
  ];

  return (
    <div style={{ backgroundColor: COLORS.bg, minHeight: '100vh', padding: '3rem 1rem' }}>
      <Container style={{ maxWidth: '1100px' }}>
        
        {/* Header Section */}
        <div className="mb-4">
          <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: COLORS.textMain, margin: 0 }}>Registered Policyholders</h2>
          <p style={{ color: COLORS.textMuted, fontSize: '0.85rem', margin: '4px 0 0' }}>Manage member accounts and coverage status</p>
        </div>

        {/* Search and Filter Bar */}
        <div style={{ 
          backgroundColor: '#fff', 
          padding: '1.5rem', 
          borderRadius: '12px 12px 0 0', 
          border: `1px solid ${COLORS.border}`,
          borderBottom: 'none'
        }}>
          <Row className="g-3">
            <Col md={6}>
              <Form.Control 
                placeholder="Search by name, email or ID..." 
                style={{ fontSize: '0.9rem', padding: '10px', borderColor: COLORS.border }}
              />
            </Col>
            <Col md={3}>
              <Form.Select style={{ fontSize: '0.9rem', padding: '10px', borderColor: COLORS.border }}>
                <option>All Policies</option>
                <option>Gold Elite Health</option>
                <option>Care Shield Basic</option>
              </Form.Select>
            </Col>
            <Col md={3}>
              <Form.Select style={{ fontSize: '0.9rem', padding: '10px', borderColor: COLORS.border }}>
                <option>Payment Status</option>
                <option>Paid</option>
                <option>Due</option>
              </Form.Select>
            </Col>
          </Row>
        </div>

        {/* Data Table */}
        <div style={{ 
          backgroundColor: '#fff', 
          borderRadius: '0 0 12px 12px', 
          border: `1px solid ${COLORS.border}`,
          overflow: 'hidden'
        }}>
          <Table hover responsive style={{ margin: 0, fontSize: '0.9rem' }}>
            <thead style={{ backgroundColor: '#fcfcfd' }}>
              <tr>
                <th style={{ padding: '16px', color: COLORS.textMuted, fontWeight: '600', borderBottom: `1px solid ${COLORS.border}` }}>ID</th>
                <th style={{ padding: '16px', color: COLORS.textMuted, fontWeight: '600', borderBottom: `1px solid ${COLORS.border}` }}>Member</th>
                <th style={{ padding: '16px', color: COLORS.textMuted, fontWeight: '600', borderBottom: `1px solid ${COLORS.border}` }}>Primary Policy</th>
                <th style={{ padding: '16px', color: COLORS.textMuted, fontWeight: '600', borderBottom: `1px solid ${COLORS.border}` }}>Premium</th>
                <th style={{ padding: '16px', color: COLORS.textMuted, fontWeight: '600', borderBottom: `1px solid ${COLORS.border}` }}>Joined</th>
                <th style={{ padding: '16px', borderBottom: `1px solid ${COLORS.border}` }}></th>
              </tr>
            </thead>
            <tbody>
              {policyholders.map((ph) => (
                <tr key={ph.id}>
                  <td style={{ padding: '16px', verticalAlign: 'middle', color: COLORS.textMuted }}>{ph.id}</td>
                  <td style={{ padding: '16px', verticalAlign: 'middle' }}>
                    <div style={{ fontWeight: '600', color: COLORS.textMain }}>{ph.name}</div>
                    <div style={{ fontSize: '0.75rem', color: COLORS.textMuted }}>{ph.email}</div>
                  </td>
                  <td style={{ padding: '16px', verticalAlign: 'middle', fontWeight: '500' }}>{ph.policy}</td>
                  <td style={{ padding: '16px', verticalAlign: 'middle' }}>
                    <span style={{ 
                      fontSize: '0.7rem', 
                      fontWeight: '700', 
                      padding: '4px 10px', 
                      borderRadius: '4px',
                      backgroundColor: ph.premium === 'Paid' ? '#ecfdf5' : '#fff1f2',
                      color: ph.premium === 'Paid' ? COLORS.success : '#e11d48',
                      textTransform: 'uppercase'
                    }}>
                      {ph.premium}
                    </span>
                  </td>
                  <td style={{ padding: '16px', verticalAlign: 'middle', color: COLORS.textMuted }}>{ph.joined}</td>
                  <td style={{ padding: '16px', verticalAlign: 'middle', textAlign: 'right' }}>
                    <Button 
                      variant="link" 
                      size="sm" 
                      onClick={() => navigate(`/admin/policyholder/${ph.id}`)}
                      style={{ color: COLORS.primary, fontWeight: '600', textDecoration: 'none' }}
                    >
                      View Profile
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>

        {/* Footer */}
        <div className="d-flex justify-content-between align-items-center mt-3" style={{ fontSize: '0.8rem', color: COLORS.textMuted }}>
          <div>Showing {policyholders.length} policyholders</div>
          <div className="d-flex gap-2">
            <Button variant="outline-secondary" size="sm" disabled>Previous</Button>
            <Button variant="outline-secondary" size="sm">Next</Button>
          </div>
        </div>
      </Container>
    </div>
  );
};

export default AdminPolicyholderList;