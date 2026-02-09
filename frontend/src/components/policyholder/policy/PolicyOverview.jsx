import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Table, Badge, Button, Accordion, OverlayTrigger, Tooltip, Spinner, Alert } from 'react-bootstrap';
import { formatPremium } from '../../../utils/formatters';
import API_ENDPOINTS from '../../../config/apiConfig';

export default function PolicyOverview() {
  const { policyNumber } = useParams();
  const navigate = useNavigate();
  
  const [policy, setPolicy] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const ICONS = {
    shield: '🛡️',
    check: '✅',
    cross: '❌',
    prohibited: '🚫'
  };

  useEffect(() => {
    const fetchPolicyData = async () => {
      try {
        setLoading(true);

        const response = await fetch(API_ENDPOINTS.POLICIES.GET_BY_NUMBER(policyNumber));
        const payload = await response.json();

        const policyData = payload?.data ?? (Array.isArray(payload) && payload.length > 0 ? payload[0] : null);

        if (!policyData) {
          setError(payload?.message || 'Policy not found');
          setLoading(false);
          return;
        }

        setPolicy(policyData);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching policy data:', err);
        setError('Failed to load policy data');
        setLoading(false);
      }
    };

    if (policyNumber) {
      fetchPolicyData();
    }
  }, [policyNumber]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getPolicyRulesList = () => {
    if (!policy) return [];

    if (Array.isArray(policy.rules) && policy.rules.length > 0) {
      return policy.rules.map((rule) => ({
        title: rule.name,
        description: rule.description,
      }));
    }

    const fallbackRules = [];

    if (policy.coPayPercentage > 0) {
      fallbackRules.push({
        title: 'Co-payment',
        description: `Co-payment of ${policy.coPayPercentage}% applicable on all claims`,
      });
    } else {
      fallbackRules.push({
        title: 'Co-payment',
        description: 'Zero co-payment - Full claim amount payable',
      });
    }

    if (policy.maxInsuredMembers) {
      fallbackRules.push({
        title: 'Insured Members',
        description: `Maximum ${policy.maxInsuredMembers} member(s) can be covered under this policy`,
      });
    }

    if (policy.waitingPeriodDays) {
      fallbackRules.push({
        title: 'Waiting Period',
        description: `Waiting period of ${policy.waitingPeriodDays} days applies for certain conditions`,
      });
    }

    if (policy.roomRentLimit) {
      fallbackRules.push({
        title: 'Room Rent Limit',
        description: `Room rent coverage limited to ${formatCurrency(policy.roomRentLimit)} per day`,
      });
    }

    fallbackRules.push({
      title: 'Coverage',
      description: `Total coverage amount: ${formatCurrency(policy.coverageAmount)}`,
    });
    fallbackRules.push({
      title: 'Network Hospitals',
      description: 'Cashless treatment available at network hospitals',
    });

    return fallbackRules;
  };

  const getPolicyExclusions = () => {
    if (!policy) return [];
    
    return [
      'Pre-existing diseases (subject to waiting period)',
      'Cosmetic and plastic surgery (unless medically necessary)',
      'Dental treatment (unless arising from accident)',
      'Self-inflicted injuries and suicide attempts',
      'War, invasion, and nuclear risks',
      'Treatment outside India (unless specified in policy)',
      'Experimental or investigational treatments',
      'Alcohol or drug-related treatments'
    ];
  };

  if (loading) {
    return (
      <Container className="mt-4 text-center">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Loading policy details...</p>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="mt-4">
        <Alert variant="danger">
          <Alert.Heading>Error</Alert.Heading>
          <p>{error}</p>
          <Button variant="outline-danger" onClick={() => navigate('/policyholder/policies')}>
            Back to Policies
          </Button>
        </Alert>
      </Container>
    );
  }

  if (!policy) {
    return (
      <Container className="mt-4">
        <Alert variant="warning">
          <p>Policy not found</p>
        </Alert>
      </Container>
    );
  }

  const policyRulesList = getPolicyRulesList();
  
  return (
    <Container className="mt-5 mb-5" style={{ maxWidth: '1200px' }}>
      {/* Header */}
      <div className="mb-4">
        <h2 className="mb-1" style={{ fontSize: '1.75rem', fontWeight: '600', color: '#1a1a1a' }}>
          Policy Overview
        </h2>
        <p className="text-muted mb-0" style={{ fontSize: '0.95rem' }}>
          {policy.policyNumber}
        </p>
      </div>

      {/* Summary cards */}
      <Row className="g-3 mb-4">
        <Col md={3}>
          <Card className="border" style={{ borderRadius: '8px', borderColor: '#e0e0e0' }}>
            <Card.Body className="p-3">
              <p className="text-muted mb-1" style={{ fontSize: '0.8rem', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Coverage
              </p>
              <h5 className="mb-0" style={{ fontSize: '1.25rem', fontWeight: '600', color: '#2e7d32' }}>
                {formatCurrency(policy.coverageAmount)}
              </h5>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="border" style={{ borderRadius: '8px', borderColor: '#e0e0e0' }}>
            <Card.Body className="p-3">
              <p className="text-muted mb-1" style={{ fontSize: '0.8rem', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Premium
              </p>
              <h5 className="mb-0" style={{ fontSize: '1.25rem', fontWeight: '600', color: '#1a1a1a' }}>
                {formatPremium(policy.premium)}
              </h5>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="border" style={{ borderRadius: '8px', borderColor: '#e0e0e0' }}>
            <Card.Body className="p-3">
              <p className="text-muted mb-1" style={{ fontSize: '0.8rem', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Policy Type
              </p>
              <h5 className="mb-0" style={{ fontSize: '1.25rem', fontWeight: '600', color: '#1a1a1a' }}>
                {policy.policyType}
              </h5>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="border" style={{ borderRadius: '8px', borderColor: '#e0e0e0' }}>
            <Card.Body className="p-3">
              <p className="text-muted mb-1" style={{ fontSize: '0.8rem', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Waiting Period
              </p>
              <h5 className="mb-0" style={{ fontSize: '1.25rem', fontWeight: '600', color: '#1a1a1a' }}>
                {policy.waitingPeriodDays} days
              </h5>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Main content */}
      <Card className="border" style={{ borderRadius: '8px', borderColor: '#e0e0e0' }}>
        <Card.Header className="bg-white" style={{ borderBottom: '1px solid #e0e0e0', padding: '1.25rem' }}>
          <h5 className="mb-1" style={{ fontSize: '1.25rem', fontWeight: '600', color: '#1a1a1a' }}>
            {policy.policyName}
          </h5>
          <p className="text-muted mb-0" style={{ fontSize: '0.875rem' }}>
            {policy.summary}
          </p>
        </Card.Header>
        <Card.Body style={{ padding: '1.5rem' }}>
          {/* Policy Information Grid */}
          <div className="mb-4" style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
            gap: '1.5rem' 
          }}>
            <div>
              <p className="mb-2" style={{ fontSize: '0.875rem', color: '#666' }}>Policy Type</p>
              <p className="mb-0" style={{ fontSize: '0.95rem', fontWeight: '500', color: '#1a1a1a' }}>
                {policy.policyType}
              </p>
            </div>
            <div>
              <p className="mb-2" style={{ fontSize: '0.875rem', color: '#666' }}>Coverage Amount</p>
              <p className="mb-0" style={{ fontSize: '0.95rem', fontWeight: '500', color: '#1a1a1a' }}>
                {formatCurrency(policy.coverageAmount)}
              </p>
            </div>
            <div>
              <p className="mb-2" style={{ fontSize: '0.875rem', color: '#666' }}>Premium</p>
              <p className="mb-0" style={{ fontSize: '0.95rem', fontWeight: '500', color: '#1a1a1a' }}>
                {formatPremium(policy.premium)}
              </p>
            </div>
            <div>
              <p className="mb-2" style={{ fontSize: '0.875rem', color: '#666' }}>Maximum Insured Members</p>
              <p className="mb-0" style={{ fontSize: '0.95rem', fontWeight: '500', color: '#1a1a1a' }}>
                {policy.maxInsuredMembers}
              </p>
            </div>
            <div>
              <p className="mb-2" style={{ fontSize: '0.875rem', color: '#666' }}>Waiting Period</p>
              <p className="mb-0" style={{ fontSize: '0.95rem', fontWeight: '500', color: '#1a1a1a' }}>
                {policy.waitingPeriodDays} days
              </p>
            </div>
            <div>
              <OverlayTrigger
                placement="top"
                overlay={<Tooltip>Maximum daily hospital room rent covered</Tooltip>}
              >
                <div>
                  <p className="mb-2" style={{ fontSize: '0.875rem', color: '#666' }}>Room Rent Limit</p>
                  <p className="mb-0" style={{ fontSize: '0.95rem', fontWeight: '500', color: '#1a1a1a' }}>
                    {formatCurrency(policy.roomRentLimit)}/day
                  </p>
                </div>
              </OverlayTrigger>
            </div>
            <div>
              <OverlayTrigger
                placement="top"
                overlay={<Tooltip>Percentage of claim paid by insured</Tooltip>}
              >
                <div>
                  <p className="mb-2" style={{ fontSize: '0.875rem', color: '#666' }}>Co-Pay</p>
                  <p className="mb-0" style={{ fontSize: '0.95rem', fontWeight: '500', color: '#1a1a1a' }}>
                    {policy.coPayPercentage}%
                  </p>
                </div>
              </OverlayTrigger>
            </div>
          </div>

          {/* Divider */}
          <hr style={{ margin: '1.5rem 0', borderColor: '#e0e0e0' }} />

          {/* Accordion */}
          <Accordion flush>
            <Accordion.Item eventKey="0" style={{ border: 'none', borderBottom: '1px solid #e0e0e0' }}>
              <Accordion.Header style={{ fontSize: '0.95rem', fontWeight: '500' }}>
                Policy Rules & Benefits
              </Accordion.Header>
              <Accordion.Body style={{ paddingTop: '1rem', paddingBottom: '1rem' }}>
                <ul style={{ 
                  listStyle: 'none', 
                  padding: 0, 
                  margin: 0 
                }}>
                  {policyRulesList.map((rule, idx) => (
                    <li key={idx} style={{ 
                      padding: '0.75rem 0', 
                      fontSize: '0.9rem', 
                      color: '#4a4a4a',
                      borderBottom: idx !== policyRulesList.length - 1 ? '1px solid #f5f5f5' : 'none'
                    }}>
                      <div className="d-flex align-items-start gap-2">
                        <span style={{ color: '#2e7d32', fontSize: '1rem' }}>✓</span>
                        <div>
                          <strong style={{ display: 'block', fontSize: '0.95rem', color: '#1a1a1a' }}>{rule.title}</strong>
                          <p className="mb-0" style={{ fontSize: '0.85rem', color: '#444' }}>{rule.description}</p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </Accordion.Body>
            </Accordion.Item>
            <Accordion.Item eventKey="1" style={{ border: 'none' }}>
              <Accordion.Header style={{ fontSize: '0.95rem', fontWeight: '500' }}>
                Exclusions
              </Accordion.Header>
              <Accordion.Body style={{ paddingTop: '1rem', paddingBottom: '1rem' }}>
                <ul style={{ 
                  listStyle: 'none', 
                  padding: 0, 
                  margin: 0 
                }}>
                  {getPolicyExclusions().map((exclusion, idx) => (
                    <li key={idx} style={{ 
                      padding: '0.5rem 0', 
                      fontSize: '0.9rem', 
                      color: '#4a4a4a',
                      borderBottom: idx !== getPolicyExclusions().length - 1 ? '1px solid #f5f5f5' : 'none'
                    }}>
                      <span style={{ color: '#d32f2f', marginRight: '0.5rem' }}>✕</span>
                      {exclusion}
                    </li>
                  ))}
                </ul>
              </Accordion.Body>
            </Accordion.Item>
          </Accordion>

          {/* Action Button */}
          <div className="mt-4 pt-3" style={{ borderTop: '1px solid #e0e0e0' }}>
            <Button
              onClick={() => navigate(`/policyholder/claims/new/${policyNumber}`)}
              style={{
                backgroundColor: '#1976d2',
                border: 'none',
                padding: '0.625rem 1.5rem',
                fontSize: '0.95rem',
                fontWeight: '500',
                borderRadius: '6px',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#1565c0'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#1976d2'}
            >
              Submit New Claim
            </Button>
          </div>
        </Card.Body>
      </Card>
    </Container>
  );
}
