import React, { useState, useEffect } from 'react';
import { Container, Button, Modal, Form, Row, Col } from 'react-bootstrap';

const PolicyDashboard = () => {
  const [showModal, setShowModal] = useState(false);
  const [allPolicies, setAllPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const COLORS = {
    bg: '#f9fafb',
    border: '#e5e7eb',
    textMain: '#111827',
    textMuted: '#6b7280',
    primary: '#4f46e5',
    success: '#10b981',
  };

  useEffect(() => {
    const fetchPolicies = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const response = await fetch('http://localhost:5000/allPolicies');
        const data = await response.json();
        setAllPolicies(data || []);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching policies:', error);
        setError('Failed to load policies');
        setLoading(false);
      }
    };

    fetchPolicies();
  }, []);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getPolicyRules = (policy) => {
    const rules = [];
    if (policy.coPayPercentage === 0) rules.push('Zero Co-pay');
    if (policy.coPayPercentage > 0) rules.push(`${policy.coPayPercentage}% Co-pay`);
    if (policy.maxInsuredMembers > 1) rules.push(`Family Cover (${policy.maxInsuredMembers} members)`);
    if (policy.waitingPeriodDays <= 15) rules.push('Quick Activation');
    if (policy.coverageAmount >= 2500000) rules.push('Premium Coverage');
    if (policy.roomRentLimit >= 10000) rules.push('High Room Rent Limit');
    return rules.length > 0 ? rules : ['Standard Coverage'];
  };

  const getPolicyExclusions = (policy) => {
    const exclusions = [];
    if (policy.coPayPercentage > 15) exclusions.push('High Co-pay Required');
    if (policy.waitingPeriodDays > 60) exclusions.push('Extended Waiting Period');
    if (policy.coverageAmount < 1000000) exclusions.push('Limited Coverage');
    return exclusions.length > 0 ? exclusions : ['Standard Exclusions Apply'];
  };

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
            <p style={{ color: COLORS.textMuted, fontSize: '0.85rem', margin: '4px 0 0' }}>
              Manage product rules and coverage limits • {allPolicies.length} {allPolicies.length === 1 ? 'policy' : 'policies'}
            </p>
          </div>
          <Button 
            onClick={() => setShowModal(true)}
            style={{ backgroundColor: COLORS.primary, border: 'none', fontWeight: '600', padding: '10px 24px', borderRadius: '8px', fontSize: '0.9rem' }}
          >
            + Add New Policy
          </Button>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="text-center p-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3" style={{ color: COLORS.textMuted }}>Loading policies...</p>
          </div>
        ) : error ? (
          <div className="text-center p-5">
            <i className="bi bi-exclamation-triangle-fill text-warning" style={{ fontSize: '3rem' }}></i>
            <p className="mt-3" style={{ color: COLORS.textMain }}>{error}</p>
          </div>
        ) : allPolicies.length === 0 ? (
          <div style={{ 
            textAlign: 'center', 
            padding: '3rem', 
            backgroundColor: '#fff', 
            borderRadius: '12px',
            border: `1px dashed ${COLORS.border}`
          }}>
            <p style={{ color: COLORS.textMuted, margin: 0 }}>No policies available</p>
          </div>
        ) : (
          /* Policy List Layout */
          <div style={{ backgroundColor: '#fff', borderRadius: '12px', border: `1px solid ${COLORS.border}`, overflow: 'hidden' }}>
            {allPolicies.map((p, idx) => (
              <div key={p.id} style={{ padding: '2rem', borderBottom: idx !== allPolicies.length - 1 ? `1px solid ${COLORS.border}` : 'none' }}>
                <Row>
                  <Col md={4}>
                    <div style={{ fontSize: '0.65rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase' }}>{p.policyNumber}</div>
                    <div style={{ fontSize: '1.1rem', fontWeight: '700', color: COLORS.textMain }}>{p.policyName}</div>
                    <div style={{ marginTop: '12px' }}>
                      <span style={{ fontSize: '0.8rem', backgroundColor: '#eff6ff', color: COLORS.primary, padding: '4px 10px', borderRadius: '4px', fontWeight: '600' }}>
                        {formatCurrency(p.coverageAmount)}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: COLORS.textMuted, marginLeft: '10px' }}>
                        {p.policyType}
                      </span>
                    </div>
                    <div style={{ marginTop: '8px', fontSize: '0.8rem', color: COLORS.textMuted }}>
                      {p.premium} • {p.waitingPeriodDays} days waiting
                    </div>
                  </Col>
                  
                  <Col md={4} style={{ borderLeft: `1px solid ${COLORS.border}`, borderRight: `1px solid ${COLORS.border}`, paddingLeft: '2rem' }}>
                    <div style={{ fontSize: '0.65rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase', marginBottom: '8px' }}>Active Rules</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {getPolicyRules(p).map((r, rIdx) => (
                        <span key={rIdx} style={{ fontSize: '0.75rem', color: COLORS.textMain, backgroundColor: '#f3f4f6', padding: '2px 8px', borderRadius: '4px' }}>• {r}</span>
                      ))}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: COLORS.textMuted, marginTop: '8px' }}>
                      Room Rent: {formatCurrency(p.roomRentLimit)}/day
                    </div>
                  </Col>

                  <Col md={4} style={{ paddingLeft: '2rem' }}>
                    <div style={{ fontSize: '0.65rem', fontWeight: '700', color: '#dc2626', textTransform: 'uppercase', marginBottom: '8px' }}>Coverage Details</div>
                    <div style={{ fontSize: '0.8rem', color: COLORS.textMuted }}>
                      {getPolicyExclusions(p).join(', ')}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: COLORS.textMain, marginTop: '8px', fontWeight: '500' }}>
                      Max Members: {p.maxInsuredMembers}
                    </div>
                  </Col>
                </Row>
              </div>
            ))}
          </div>
        )}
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