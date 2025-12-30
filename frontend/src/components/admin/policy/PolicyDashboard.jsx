import React, { useState } from 'react';
import { Container, Button, Modal, Form, Row, Col } from 'react-bootstrap';

const PolicyDashboard = () => {
  const [showModal, setShowModal] = useState(false);
  
  const COLORS = {
    bg: '#f9fafb',
    border: '#e5e7eb',
    textMain: '#111827',
    textMuted: '#6b7280',
    primary: '#4f46e5',
    success: '#10b981',
  };

  const allPolicies = [
    { id: "POL-001", name: "Care Shield Basic", number: "HLT-2024-0001", type: "Health", coverage: "₹10,00,000", waiting: "30 days", premium: "₹1,200/mo", rules: ["Pre-existing (2yr Wait)", "Accident Cover"], exclusions: ["Cosmetic Surgery", "Self-Injury"] },
    { id: "POL-002", name: "Gold Elite Health", number: "HLT-GLD-7782", type: "Health", coverage: "₹25,00,000", waiting: "15 days", premium: "₹2,500/mo", rules: ["Global Coverage", "Zero Co-pay"], exclusions: ["Weight Loss Treatment"] },
    { id: "POL-003", name: "Silver Saver Medical", number: "HLT-SLV-1102", type: "Health", coverage: "₹5,00,000", waiting: "30 days", premium: "₹800/mo", rules: ["OPD Cover (Lmt)", "Day Care"], exclusions: ["Dental (Unspecified)"] },
    { id: "POL-004", name: "Family Floater Plus", number: "HLT-FAM-5541", type: "Health", coverage: "₹15,00,000", waiting: "30 days", premium: "₹1,800/mo", rules: ["Maternity Benefit", "New Born Cover"], exclusions: ["External Congenital"] },
    { id: "POL-005", name: "Critical Care Pro", number: "HLT-PRO-9901", type: "Health", coverage: "₹50,00,000", waiting: "90 days", premium: "₹3,200/mo", rules: ["36 Critical Illnesses", "Lump Sum Payout"], exclusions: ["Pre-existing (4yr Wait)"] }
  ];

  const existingRuleset = ["Zero Co-pay", "Maternity Benefit", "Accident Cover", "OPD Cover", "Global Coverage", "Critical Illness Payout"];

  const SectionHeading = ({ title }) => (
    <div style={{ fontSize: '0.7rem', fontWeight: '700', color: COLORS.primary, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '1.5rem', marginTop: '1rem' }}>
      {title}
    </div>
  );

  return (
    <div style={{ backgroundColor: COLORS.bg, minHeight: '100vh', padding: '3rem 1rem' }}>
      <Container style={{ maxWidth: '1000px' }}>
        
        {/* Header Section */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
          <div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: COLORS.textMain, margin: 0 }}>Policy Repository</h2>
            <p style={{ color: COLORS.textMuted, fontSize: '0.85rem', margin: '4px 0 0' }}>Manage product rules and coverage limits</p>
          </div>
          <Button 
            onClick={() => setShowModal(true)}
            style={{ backgroundColor: COLORS.primary, border: 'none', fontWeight: '600', padding: '10px 24px', borderRadius: '8px', fontSize: '0.9rem' }}
          >
            + Add New Policy
          </Button>
        </div>

        {/* Policy List Layout */}
        <div style={{ backgroundColor: '#fff', borderRadius: '12px', border: `1px solid ${COLORS.border}`, overflow: 'hidden' }}>
          {allPolicies.map((p, idx) => (
            <div key={p.id} style={{ padding: '2rem', borderBottom: idx !== allPolicies.length - 1 ? `1px solid ${COLORS.border}` : 'none' }}>
              <Row>
                <Col md={4}>
                  <div style={{ fontSize: '0.65rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase' }}>{p.number}</div>
                  <div style={{ fontSize: '1.1rem', fontWeight: '700', color: COLORS.textMain }}>{p.name}</div>
                  <div style={{ marginTop: '12px' }}>
                    <span style={{ fontSize: '0.8rem', backgroundColor: '#eff6ff', color: COLORS.primary, padding: '4px 10px', borderRadius: '4px', fontWeight: '600' }}>{p.coverage}</span>
                  </div>
                </Col>
                
                <Col md={4} style={{ borderLeft: `1px solid ${COLORS.border}`, borderRight: `1px solid ${COLORS.border}`, paddingLeft: '2rem' }}>
                  <div style={{ fontSize: '0.65rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase', marginBottom: '8px' }}>Active Rules</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {p.rules.map(r => (
                      <span key={r} style={{ fontSize: '0.75rem', color: COLORS.textMain, backgroundColor: '#f3f4f6', padding: '2px 8px', borderRadius: '4px' }}>• {r}</span>
                    ))}
                  </div>
                </Col>

                <Col md={4} style={{ paddingLeft: '2rem' }}>
                  <div style={{ fontSize: '0.65rem', fontWeight: '700', color: '#dc2626', textTransform: 'uppercase', marginBottom: '8px' }}>Critical Exclusions</div>
                  <div style={{ fontSize: '0.8rem', color: COLORS.textMuted }}>
                    {p.exclusions.join(', ')}
                  </div>
                </Col>
              </Row>
            </div>
          ))}
        </div>
      </Container>

      {/* Add Policy Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg" centered border="none">
        <Modal.Body style={{ padding: '2.5rem' }}>
          <h4 style={{ fontWeight: '700', color: COLORS.textMain, marginBottom: '2rem' }}>Configure New Policy</h4>
          
          <Form>
            <Row className="mb-4">
              <Col md={6}>
                <Form.Group>
                  <Form.Label style={{ fontSize: '0.75rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase' }}>Policy Name</Form.Label>
                  <Form.Control type="text" placeholder="e.g. Platinum Health" style={{ fontSize: '0.9rem', padding: '10px' }} />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label style={{ fontSize: '0.75rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase' }}>Sum Insured Amount</Form.Label>
                  <Form.Control type="text" placeholder="₹ Amount" style={{ fontSize: '0.9rem', padding: '10px' }} />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-4">
              <Form.Label style={{ fontSize: '0.75rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase' }}>Apply Rules from Ruleset</Form.Label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', padding: '15px', border: `1px solid ${COLORS.border}`, borderRadius: '8px' }}>
                {existingRuleset.map(rule => (
                  <Form.Check key={rule} type="checkbox" label={rule} style={{ fontSize: '0.85rem' }} id={`rule-${rule}`} />
                ))}
              </div>
            </Form.Group>

            <Form.Group className="mb-4">
              <Form.Label style={{ fontSize: '0.75rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase' }}>Exclude Diseases/Treatments</Form.Label>
              <Form.Control as="textarea" rows={2} placeholder="Comma separated values..." style={{ fontSize: '0.9rem' }} />
            </Form.Group>

            <div className="d-flex justify-content-end gap-3 mt-5">
              <Button variant="link" onClick={() => setShowModal(false)} style={{ color: COLORS.textMuted, textDecoration: 'none', fontWeight: '600' }}>Cancel</Button>
              <Button style={{ backgroundColor: COLORS.primary, border: 'none', padding: '10px 30px', fontWeight: '600', borderRadius: '6px' }}>Save Policy</Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default PolicyDashboard;