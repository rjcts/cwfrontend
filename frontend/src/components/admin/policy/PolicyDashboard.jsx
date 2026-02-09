import React, { useState, useEffect } from 'react';
import { Container, Button, Modal, Form, Row, Col } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { formatPremium } from '../../../utils/formatters';
import { generatePolicyId } from '../../../utils/generators';
import toast from "react-hot-toast";
import API_ENDPOINTS from '../../../config/apiConfig';

const PolicyDashboard = () => {
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedPolicy, setSelectedPolicy] = useState(null);
  const [allPolicies, setAllPolicies] = useState([]);
  const [allRules, setAllRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedRules, setSelectedRules] = useState([]);
  
  const { register, handleSubmit: handleFormSubmit, reset, watch, setValue, formState: { errors } } = useForm({
    defaultValues: {
      policyName: '',
      policyNumber: '',
      policyType: 'INDIVIDUAL',
      coverageAmount: '',
      waitingPeriodDays: '',
      premium: '',
      roomRentLimit: '',
      coPayPercentage: 0,
      maxInsuredMembers: '',
      summary: ''
    }
  });

  const selectedPolicyType = watch('policyType');
  
  const COLORS = {
    bg: '#f9fafb',
    border: '#e5e7eb',
    textMain: '#111827',
    textMuted: '#6b7280',
    primary: '#4f46e5',
    success: '#10b981',
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Sync form when selectedPolicy changes (for edit mode)
  useEffect(() => {
    if (editMode && selectedPolicy) {
      reset({
        policyName: selectedPolicy.policyName,
        policyNumber: selectedPolicy.policyNumber,
        policyType: selectedPolicy.policyType || 'INDIVIDUAL',
        coverageAmount: selectedPolicy.coverageAmount,
        waitingPeriodDays: selectedPolicy.waitingPeriodDays,
        premium: selectedPolicy.premium,
        roomRentLimit: selectedPolicy.roomRentLimit,
        coPayPercentage: selectedPolicy.coPayPercentage || 0,
        maxInsuredMembers: selectedPolicy.maxInsuredMembers,
        summary: selectedPolicy.summary
      });
    }
  }, [editMode, selectedPolicy, reset]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const [policiesRes, rulesRes] = await Promise.all([
        fetch(API_ENDPOINTS.POLICIES.GET_ALL()),
        fetch(API_ENDPOINTS.RULES.GET_ALL())
      ]);
      
      const policiesResult = await policiesRes.json();
      const rulesResult = await rulesRes.json();
      
      // Handle different response formats for policies
      let policiesData = [];
      if (policiesResult.data && Array.isArray(policiesResult.data)) {
        policiesData = policiesResult.data;
      } else if (Array.isArray(policiesResult)) {
        policiesData = policiesResult;
      } else {
        console.error('Unexpected policies response format:', policiesResult);
        policiesData = [];
      }
      
      // Handle different response formats for rules
      let rulesData = [];
      if (rulesResult.data && Array.isArray(rulesResult.data)) {
        rulesData = rulesResult.data;
      } else if (Array.isArray(rulesResult)) {
        rulesData = rulesResult;
      } else {
        console.error('Unexpected rules response format:', rulesResult);
        rulesData = [];
      }
      
      setAllPolicies(policiesData);
      setAllRules(rulesData);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setError('Failed to load data');
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getRuleDetails = (rules) => {
    if (!rules || rules.length === 0) return [];
    
    // Check if rules contain full rule objects or just IDs
    if (rules[0] && typeof rules[0] === 'object' && rules[0].name) {
      // Rules are full objects from the API response
      return rules;
    }
    
    // Rules are IDs, look them up from allRules
    return rules.map(ruleId => {
      const rule = allRules.find(r => r.ruleId === ruleId);
      return rule || { ruleId, name: ruleId, description: 'Rule not found' };
    });
  };

  const getPolicyRules = (policy) => {
    if (policy.rules && policy.rules.length > 0) {
      return getRuleDetails(policy.rules);
    }
    // Fallback to old logic if no rules array
    const rules = [];
    if (policy.coPayPercentage === 0) rules.push({ name: 'Zero Co-pay' });
    if (policy.coPayPercentage > 0) rules.push({ name: `${policy.coPayPercentage}% Co-pay` });
    if (policy.maxInsuredMembers > 1) rules.push({ name: `Family Cover (${policy.maxInsuredMembers} members)` });
    if (policy.waitingPeriodDays <= 15) rules.push({ name: 'Quick Activation' });
    if (policy.coverageAmount >= 2500000) rules.push({ name: 'Premium Coverage' });
    if (policy.roomRentLimit >= 10000) rules.push({ name: 'High Room Rent Limit' });
    return rules.length > 0 ? rules : [{ name: 'Standard Coverage' }];
  };

  const getPolicyExclusions = (policy) => {
    const exclusions = [];
    if (policy.coPayPercentage > 15) exclusions.push('High Co-pay Required');
    if (policy.waitingPeriodDays > 60) exclusions.push('Extended Waiting Period');
    if (policy.coverageAmount < 1000000) exclusions.push('Limited Coverage');
    return exclusions.length > 0 ? exclusions : ['Standard Exclusions Apply'];
  };

  const handleRuleToggle = (ruleId) => {
    setSelectedRules(prev => 
      prev.includes(ruleId) 
        ? prev.filter(id => id !== ruleId)
        : [...prev, ruleId]
    );
  };

  const handleOpenModal = () => {
    const generatedPolicyNumber = generatePolicyId();
    setEditMode(false);
    setSelectedPolicy(null);
    reset({
      policyName: '',
      policyNumber: generatedPolicyNumber,
      policyType: 'Individual',
      coverageAmount: '',
      waitingPeriodDays: '',
      premium: '',
      roomRentLimit: '',
      coPayPercentage: 0,
      maxInsuredMembers: '',
      summary: ''
    });
    setSelectedRules([]);
    setShowModal(true);
  };

  const handleEditPolicy = (policy) => {
    // Extract rule IDs from the policy rules
    let ruleIds = [];
    if (policy.rules && policy.rules.length > 0) {
      ruleIds = policy.rules.map(rule => {
        // If rule is an object with ruleId, use that; otherwise use the rule itself as ID
        return typeof rule === 'object' && rule.ruleId ? rule.ruleId : rule;
      });
    }
    
    // Set selected policy and rules
    setSelectedPolicy(policy);
    setEditMode(true);
    setSelectedRules(ruleIds);
    setShowModal(true);
  };

  const handleViewPolicy = (policy) => {
    setSelectedPolicy(policy);
    setShowViewModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditMode(false);
    setSelectedPolicy(null);
    reset({
      policyName: '',
      policyNumber: '',
      policyType: 'INDIVIDUAL',
      coverageAmount: '',
      waitingPeriodDays: '',
      premium: '',
      roomRentLimit: '',
      coPayPercentage: 0,
      maxInsuredMembers: '',
      summary: ''
    });
    setSelectedRules([]);
  };

  const handleCloseViewModal = () => {
    setShowViewModal(false);
    setSelectedPolicy(null);
  };

  const handleSavePolicy = async (data) => {
    console.log(editMode ? '=== UPDATING POLICY ===' : '=== SAVING POLICY ===');
    console.log('Form data:', data);
    console.log('Selected rules:', selectedRules);

    // Set coPayPercentage to 0 if not Family Floater (only in create mode)
    // In edit mode, allow any policy type to have co-pay percentage
    const coPayValue = editMode 
      ? parseFloat(data.coPayPercentage || 0)
      : data.policyType === 'FAMILY_FLOATER' 
        ? parseFloat(data.coPayPercentage) 
        : 0;

    const policyData = {
      policyName: data.policyName,
      policyNumber: data.policyNumber,
      policyType: data.policyType,
      coverageAmount: parseFloat(data.coverageAmount),
      waitingPeriodDays: parseInt(data.waitingPeriodDays),
      premium: parseFloat(data.premium),
      roomRentLimit: parseFloat(data.roomRentLimit),
      coPayPercentage: coPayValue,
      maxInsuredMembers: parseInt(data.maxInsuredMembers),
      summary: data.summary,
      rules: selectedRules
    };

    console.log('Prepared policy data:', policyData);

    try {
      const url = editMode 
        ? API_ENDPOINTS.POLICIES.UPDATE(selectedPolicy.id)
        : API_ENDPOINTS.POLICIES.CREATE();
      
      const method = editMode ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(policyData)
      });

      console.log('Response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Server error:', errorText);
        throw new Error(`Failed to save policy: ${response.status}`);
      }

      const result = await response.json();
      console.log('Policy saved successfully:', result);

      // Close modal and refresh data
      handleCloseModal();
      await fetchData();
      
      toast.success(editMode ? 'Policy updated successfully!' : 'Policy created successfully!');
    } catch (error) {
      console.error('=== ERROR SAVING POLICY ===');
      console.error('Error:', error);
      toast.error(`Failed to ${editMode ? 'update' : 'save'} policy. ${error.message}`);
    }
  };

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
          <div style={{ display: 'flex', gap: '12px' }}>
            <Button 
              onClick={() => navigate('/admin/policies/rulecatalog')}
              style={{ 
                backgroundColor: 'white', 
                border: `1px solid ${COLORS.border}`, 
                color: COLORS.textMain,
                fontWeight: '600', 
                padding: '10px 24px', 
                borderRadius: '8px', 
                fontSize: '0.9rem' 
              }}
            >
              View Rule Catalog
            </Button>
            <Button 
              onClick={handleOpenModal}
              style={{ backgroundColor: COLORS.primary, border: 'none', fontWeight: '600', padding: '10px 24px', borderRadius: '8px', fontSize: '0.9rem' }}
            >
              + Add New Policy
            </Button>
          </div>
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
          /* Policy List Layout - Card Grid */
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', 
            gap: '1.5rem' 
          }}>
            {allPolicies.map((p) => (
              <div 
                key={p.id} 
                style={{ 
                  backgroundColor: '#fff', 
                  borderRadius: '16px', 
                  border: `1px solid ${COLORS.border}`,
                  padding: '1.5rem',
                  transition: 'all 0.3s ease',
                  cursor: 'pointer',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = '0 8px 20px rgba(0,0,0,0.1)';
                  e.currentTarget.style.transform = 'translateY(-4px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.05)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                {/* Header */}
                <div style={{ marginBottom: '1rem', paddingBottom: '1rem', borderBottom: `1px solid ${COLORS.border}` }}>
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'flex-start',
                    marginBottom: '0.5rem'
                  }}>
                    <span style={{ 
                      fontSize: '0.7rem', 
                      fontWeight: '700', 
                      color: COLORS.primary,
                      backgroundColor: '#eff6ff',
                      padding: '4px 8px',
                      borderRadius: '6px',
                      letterSpacing: '0.5px'
                    }}>
                      {p.policyNumber}
                    </span>
                    <span style={{ 
                      fontSize: '0.75rem', 
                      fontWeight: '600',
                      color: p.policyType === 'FAMILY_FLOATER' ? '#059669' : 
                             p.policyType === 'SENIOR_CITIZEN' ? '#dc2626' : 
                             p.policyType === 'CRITICAL_ILLNESS' ? '#ea580c' :
                             p.policyType === 'GROUP' ? '#7c3aed' : '#4f46e5',
                      backgroundColor: p.policyType === 'FAMILY_FLOATER' ? '#d1fae5' : 
                                      p.policyType === 'SENIOR_CITIZEN' ? '#fee2e2' : 
                                      p.policyType === 'CRITICAL_ILLNESS' ? '#fed7aa' :
                                      p.policyType === 'GROUP' ? '#ede9fe' : '#e0e7ff',
                      padding: '4px 10px',
                      borderRadius: '6px'
                    }}>
                      {p.policyType === 'INDIVIDUAL' ? 'Individual' :
                       p.policyType === 'FAMILY_FLOATER' ? 'Family Floater' :
                       p.policyType === 'SENIOR_CITIZEN' ? 'Senior Citizen' :
                       p.policyType === 'CRITICAL_ILLNESS' ? 'Critical Illness' :
                       p.policyType === 'GROUP' ? 'Group' : p.policyType}
                    </span>
                  </div>
                  <h5 style={{ 
                    fontSize: '1.1rem', 
                    fontWeight: '700', 
                    color: COLORS.textMain,
                    margin: '0.5rem 0',
                    lineHeight: '1.3'
                  }}>
                    {p.policyName}
                  </h5>
                  <p style={{ 
                    fontSize: '0.8rem', 
                    color: COLORS.textMuted,
                    margin: 0,
                    lineHeight: '1.4'
                  }}>
                    {p.summary}
                  </p>
                </div>

                {/* Coverage & Premium */}
                <div style={{ marginBottom: '1rem' }}>
                  <div style={{ 
                    display: 'grid', 
                    gridTemplateColumns: '1fr 1fr',
                    gap: '0.75rem'
                  }}>
                    <div>
                      <div style={{ fontSize: '0.65rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase', marginBottom: '4px' }}>
                        Coverage
                      </div>
                      <div style={{ fontSize: '1rem', fontWeight: '700', color: COLORS.success }}>
                        {formatCurrency(p.coverageAmount)}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.65rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase', marginBottom: '4px' }}>
                        Premium
                      </div>
                      <div style={{ fontSize: '1rem', fontWeight: '700', color: COLORS.primary }}>
                        {formatPremium(p.premium)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Policy Details */}
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: '1fr 1fr',
                  gap: '0.5rem',
                  marginBottom: '1rem',
                  padding: '0.75rem',
                  backgroundColor: '#f9fafb',
                  borderRadius: '8px'
                }}>
                  <div style={{ fontSize: '0.75rem', color: COLORS.textMuted }}>
                    <i className="bi bi-clock" style={{ marginRight: '4px' }}></i>
                    Waiting: {p.waitingPeriodDays} days
                  </div>
                  <div style={{ fontSize: '0.75rem', color: COLORS.textMuted }}>
                    <i className="bi bi-house-door" style={{ marginRight: '4px' }}></i>
                    Room: {formatCurrency(p.roomRentLimit)}/day
                  </div>
                  <div style={{ fontSize: '0.75rem', color: COLORS.textMuted }}>
                    <i className="bi bi-people" style={{ marginRight: '4px' }}></i>
                    Max Members: {p.maxInsuredMembers}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: COLORS.textMuted }}>
                    <i className="bi bi-percent" style={{ marginRight: '4px' }}></i>
                    Co-pay: {p.coPayPercentage}%
                  </div>
                </div>

                {/* Active Rules */}
                {getPolicyRules(p).length > 0 && (
                  <div style={{ marginBottom: '1rem' }}>
                    <div style={{ 
                      fontSize: '0.65rem', 
                      fontWeight: '700', 
                      color: COLORS.textMuted, 
                      textTransform: 'uppercase', 
                      marginBottom: '6px' 
                    }}>
                      Active Rules ({getPolicyRules(p).length})
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                      {getPolicyRules(p).slice(0, 3).map((rule, rIdx) => (
                        <span 
                          key={rIdx} 
                          style={{ 
                            fontSize: '0.7rem', 
                            color: '#374151', 
                            backgroundColor: '#e5e7eb', 
                            padding: '3px 8px', 
                            borderRadius: '4px',
                            fontWeight: '500'
                          }}
                          title={rule.description || ''}
                        >
                          {rule.ruleId || rule.name}
                        </span>
                      ))}
                      {getPolicyRules(p).length > 3 && (
                        <span style={{ 
                          fontSize: '0.7rem', 
                          color: COLORS.textMuted,
                          padding: '3px 8px'
                        }}>
                          +{getPolicyRules(p).length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div style={{ 
                  display: 'flex', 
                  gap: '0.5rem', 
                  marginTop: '0.75rem',
                  paddingTop: '0.75rem',
                  borderTop: `1px solid ${COLORS.border}`
                }}>
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleViewPolicy(p);
                    }}
                    style={{
                      flex: 1,
                      fontSize: '0.75rem',
                      fontWeight: '600',
                      padding: '6px 10px',
                      backgroundColor: '#fff',
                      color: COLORS.primary,
                      border: `1px solid ${COLORS.primary}`,
                      borderRadius: '5px'
                    }}
                  >
                    <i className="bi bi-eye" style={{ marginRight: '3px' }}></i>
                    View
                  </Button>
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEditPolicy(p);
                    }}
                    style={{
                      flex: 1,
                      fontSize: '0.75rem',
                      fontWeight: '600',
                      padding: '6px 10px',
                      backgroundColor: COLORS.primary,
                      color: '#fff',
                      border: 'none',
                      borderRadius: '5px'
                    }}
                  >
                    <i className="bi bi-pencil" style={{ marginRight: '3px' }}></i>
                    Edit
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Container>

      {/* Add/Edit Policy Modal */}
      <Modal show={showModal} onHide={handleCloseModal} size="xl" centered>
        <Modal.Body style={{ padding: '2.5rem' }}>
          <h4 style={{ fontWeight: '700', color: COLORS.textMain, marginBottom: '2rem' }}>
            {editMode ? 'Edit Policy' : 'Configure New Policy'}
          </h4>
          
          <Form onSubmit={handleFormSubmit(handleSavePolicy)}>
            <Row className="mb-3">
              <Col md={6}>
                <Form.Group>
                  <Form.Label style={{ fontSize: '0.75rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase' }}>
                    Policy Name *
                  </Form.Label>
                  <Form.Control 
                    type="text" 
                    {...register('policyName', { required: 'Policy name is required' })}
                    placeholder="e.g. Platinum Health" 
                    style={{ fontSize: '0.9rem', padding: '10px', borderColor: errors.policyName ? '#ef4444' : COLORS.border }} 
                    isInvalid={!!errors.policyName}
                  />
                  {errors.policyName && <Form.Control.Feedback type="invalid">{errors.policyName.message}</Form.Control.Feedback>}
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label style={{ fontSize: '0.75rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase' }}>
                    Policy Number *
                  </Form.Label>
                  <Form.Control 
                    type="text" 
                    {...register('policyNumber', { required: 'Policy number is required' })}
                    placeholder="e.g. HLT-PLT-0001" 
                    style={{ fontSize: '0.9rem', padding: '10px', borderColor: errors.policyNumber ? '#ef4444' : COLORS.border }} 
                    isInvalid={!!errors.policyNumber}
                  />
                  {errors.policyNumber && <Form.Control.Feedback type="invalid">{errors.policyNumber.message}</Form.Control.Feedback>}
                </Form.Group>
              </Col>
            </Row>

            <Row className="mb-3">
              <Col md={4}>
                <Form.Group>
                  <Form.Label style={{ fontSize: '0.75rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase' }}>
                    Policy Type *
                  </Form.Label>
                  <Form.Select 
                    {...register('policyType', { required: 'Policy type is required' })}
                    value={watch('policyType')}
                    style={{ fontSize: '0.9rem', padding: '10px', borderColor: errors.policyType ? '#ef4444' : COLORS.border }} 
                    isInvalid={!!errors.policyType}
                  >
                    <option value="INDIVIDUAL">Individual</option>
                    <option value="FAMILY_FLOATER">Family Floater</option>
                    <option value="SENIOR_CITIZEN">Senior Citizen</option>
                    <option value="CRITICAL_ILLNESS">Critical Illness</option>
                    <option value="GROUP">Group</option>
                  </Form.Select>
                  {errors.policyType && <Form.Control.Feedback type="invalid">{errors.policyType.message}</Form.Control.Feedback>}
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group>
                  <Form.Label style={{ fontSize: '0.75rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase' }}>
                    Sum Insured (₹) *
                  </Form.Label>
                  <Form.Control 
                    type="number" 
                    {...register('coverageAmount', { 
                      required: 'Coverage amount is required',
                      min: { value: 100000, message: 'Minimum coverage is ₹1,00,000' }
                    })}
                    placeholder="e.g. 500000" 
                    style={{ fontSize: '0.9rem', padding: '10px', borderColor: errors.coverageAmount ? '#ef4444' : COLORS.border }} 
                    isInvalid={!!errors.coverageAmount}
                  />
                  {errors.coverageAmount && <Form.Control.Feedback type="invalid">{errors.coverageAmount.message}</Form.Control.Feedback>}
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group>
                  <Form.Label style={{ fontSize: '0.75rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase' }}>
                    Premium (₹/month) *
                  </Form.Label>
                  <Form.Control 
                    type="number" 
                    {...register('premium', { 
                      required: 'Premium is required',
                      min: { value: 0, message: 'Premium must be at least 0' }
                    })}
                    placeholder="e.g. 2500" 
                    style={{ fontSize: '0.9rem', padding: '10px', borderColor: errors.premium ? '#ef4444' : COLORS.border }} 
                    isInvalid={!!errors.premium}
                  />
                  {errors.premium && <Form.Control.Feedback type="invalid">{errors.premium.message}</Form.Control.Feedback>}
                </Form.Group>
              </Col>
            </Row>

            <Row className="mb-3">
              <Col md={4}>
                <Form.Group>
                  <Form.Label style={{ fontSize: '0.75rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase' }}>
                    Waiting Period (Days) *
                  </Form.Label>
                  <Form.Control 
                    type="number" 
                    {...register('waitingPeriodDays', { 
                      required: 'Waiting period is required',
                      min: { value: 0, message: 'Must be 0 or more' }
                    })}
                    placeholder="e.g. 30" 
                    style={{ fontSize: '0.9rem', padding: '10px', borderColor: errors.waitingPeriodDays ? '#ef4444' : COLORS.border }} 
                    isInvalid={!!errors.waitingPeriodDays}
                  />
                  {errors.waitingPeriodDays && <Form.Control.Feedback type="invalid">{errors.waitingPeriodDays.message}</Form.Control.Feedback>}
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group>
                  <Form.Label style={{ fontSize: '0.75rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase' }}>
                    Room Rent Limit (₹/day) *
                  </Form.Label>
                  <Form.Control 
                    type="number" 
                    {...register('roomRentLimit', { 
                      required: 'Room rent limit is required',
                      min: { value: 0, message: 'Must be 0 or more' }
                    })}
                    placeholder="e.g. 5000" 
                    style={{ fontSize: '0.9rem', padding: '10px', borderColor: errors.roomRentLimit ? '#ef4444' : COLORS.border }} 
                    isInvalid={!!errors.roomRentLimit}
                  />
                  {errors.roomRentLimit && <Form.Control.Feedback type="invalid">{errors.roomRentLimit.message}</Form.Control.Feedback>}
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group>
                  <Form.Label style={{ fontSize: '0.75rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase' }}>
                    Co-pay Percentage (%) {selectedPolicyType === 'FAMILY_FLOATER' && !editMode && '*'}
                  </Form.Label>
                  <Form.Control 
                    type="number" 
                    {...register('coPayPercentage', { 
                      required: selectedPolicyType === 'FAMILY_FLOATER' && !editMode ? 'Co-pay percentage is required for Family Floater' : false,
                      min: { value: 0, message: 'Must be between 0-100' },
                      max: { value: 100, message: 'Must be between 0-100' }
                    })}
                    placeholder={selectedPolicyType === 'FAMILY_FLOATER' && !editMode ? "e.g. 10" : "0"}
                    disabled={selectedPolicyType !== 'FAMILY_FLOATER' && !editMode}
                    style={{ 
                      fontSize: '0.9rem', 
                      padding: '10px', 
                      borderColor: errors.coPayPercentage ? '#ef4444' : COLORS.border,
                      backgroundColor: selectedPolicyType !== 'FAMILY_FLOATER' && !editMode ? '#f3f4f6' : 'white'
                    }} 
                    isInvalid={!!errors.coPayPercentage}
                  />
                  {/* <Form.Text style={{ fontSize: '0.7rem', color: COLORS.textMuted, marginTop: '4px' }}>
                    {editMode ? 'You can modify co-pay for any policy type' : selectedPolicyType === 'Family Floater' ? 'Required for Family Floater policies' : 'Not applicable for this policy type'}
                  </Form.Text> */}
                  {errors.coPayPercentage && <Form.Control.Feedback type="invalid">{errors.coPayPercentage.message}</Form.Control.Feedback>}
                </Form.Group>
              </Col>
            </Row>

            <Row className="mb-3">
              <Col md={4}>
                <Form.Group>
                  <Form.Label style={{ fontSize: '0.75rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase' }}>
                    Max Insured Members *
                  </Form.Label>
                  <Form.Control 
                    type="number" 
                    {...register('maxInsuredMembers', { 
                      required: 'Max insured members is required',
                      min: { value: 1, message: 'Must be at least 1' }
                    })}
                    placeholder="e.g. 1" 
                    style={{ fontSize: '0.9rem', padding: '10px', borderColor: errors.maxInsuredMembers ? '#ef4444' : COLORS.border }} 
                    isInvalid={!!errors.maxInsuredMembers}
                  />
                  {errors.maxInsuredMembers && <Form.Control.Feedback type="invalid">{errors.maxInsuredMembers.message}</Form.Control.Feedback>}
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={14}>
                <Form.Group>
                  <Form.Label style={{ fontSize: '0.75rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase' }}>
                    Policy Summary *
                  </Form.Label>
                  <Form.Control 
                    as="textarea"
                    rows={3}
                    {...register('summary', { required: 'Policy summary is required' })}
                    placeholder="Brief description of policy coverage and benefits..." 
                    style={{ fontSize: '0.9rem', padding: '10px', borderColor: errors.summary ? '#ef4444' : COLORS.border }} 
                    isInvalid={!!errors.summary}
                  />
                  {errors.summary && <Form.Control.Feedback type="invalid">{errors.summary.message}</Form.Control.Feedback>}
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-4">
              <Form.Label style={{ fontSize: '0.75rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase' }}>
                Select Rules ({selectedRules.length} selected)
              </Form.Label>
              <div style={{ 
                maxHeight: '300px', 
                overflowY: 'auto', 
                padding: '15px', 
                border: `1px solid ${COLORS.border}`, 
                borderRadius: '8px',
                backgroundColor: '#f9fafb'
              }}>
                {allRules.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '2rem', color: COLORS.textMuted }}>
                    <p>No rules available. Please create rules first.</p>
                    <Button 
                      variant="link" 
                      onClick={() => navigate('/admin/policies/rulecatalog')}
                      style={{ color: COLORS.primary }}
                    >
                      Go to Rule Catalog
                    </Button>
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    {allRules.filter(rule => rule.active !== false).map(rule => (
                      <div 
                        key={rule.id}
                        style={{
                          padding: '10px',
                          backgroundColor: selectedRules.includes(rule.ruleId) ? '#eff6ff' : 'white',
                          border: `1px solid ${selectedRules.includes(rule.ruleId) ? COLORS.primary : COLORS.border}`,
                          borderRadius: '6px',
                          cursor: 'pointer',
                          transition: 'all 0.2s'
                        }}
                        onClick={() => handleRuleToggle(rule.ruleId)}
                      >
                        <Form.Check 
                          type="checkbox"
                          id={`rule-${rule.id}`}
                          checked={selectedRules.includes(rule.ruleId)}
                          onChange={() => handleRuleToggle(rule.ruleId)}
                          label={
                            <div>
                              <div style={{ fontWeight: '600', fontSize: '0.85rem', color: COLORS.textMain }}>
                                <span style={{ color: COLORS.primary, fontSize: '0.7rem', marginRight: '4px' }}>
                                  {rule.ruleId}
                                </span>
                                {rule.name}
                              </div>
                              <div style={{ fontSize: '0.75rem', color: COLORS.textMuted, marginTop: '2px' }}>
                                {rule.description}
                              </div>
                              <div style={{ fontSize: '0.7rem', color: COLORS.primary, marginTop: '4px', fontWeight: '600' }}>
                                {rule.category}
                              </div>
                            </div>
                          }
                          style={{ fontSize: '0.85rem' }}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Form.Group>

            <div className="d-flex justify-content-end gap-3 mt-5">
              <Button 
                variant="link" 
                onClick={handleCloseModal} 
                type="button"
                style={{ color: COLORS.textMuted, textDecoration: 'none', fontWeight: '600' }}
              >
                Cancel
              </Button>
              <Button 
                type="submit"
                style={{ backgroundColor: COLORS.primary, border: 'none', padding: '10px 30px', fontWeight: '600', borderRadius: '6px' }}
                disabled={selectedRules.length === 0}
              >
                {editMode ? 'Update Policy' : 'Save Policy'}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>

      {/* View Policy Modal */}
      <Modal show={showViewModal} onHide={handleCloseViewModal} size="lg" centered>
        <Modal.Header closeButton style={{ border: 'none', padding: '1.25rem 1.5rem 0.5rem' }}>
          <Modal.Title style={{ fontSize: '1.25rem', fontWeight: '700', color: COLORS.textMain }}>
            Policy Details
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ padding: '0 1.5rem 1.5rem 1.5rem' }}>
          {selectedPolicy && (
            <div>
              {/* Policy Header */}
              <div style={{ marginBottom: '1rem' }}>
                <h5 style={{ fontSize: '1.1rem', fontWeight: '600', color: COLORS.textMain, marginBottom: '0.4rem' }}>
                  {selectedPolicy.policyName}
                </h5>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                  <span style={{ 
                    fontSize: '0.75rem', 
                    color: COLORS.primary,
                    fontWeight: '600'
                  }}>
                    {selectedPolicy.policyNumber}
                  </span>
                  <span style={{ color: COLORS.border }}>•</span>
                  <span style={{ 
                    fontSize: '0.75rem', 
                    fontWeight: '600',
                    color: selectedPolicy.policyType === 'Family Floater' ? '#059669' : 
                           selectedPolicy.policyType === 'Senior Citizen' ? '#dc2626' : '#4f46e5'
                  }}>
                    {selectedPolicy.policyType}
                  </span>
                </div>
              </div>

              {/* Summary */}
              <p style={{ 
                fontSize: '0.875rem', 
                color: COLORS.textMuted, 
                lineHeight: '1.5', 
                marginBottom: '1.25rem',
                padding: '0.75rem',
                backgroundColor: '#f9fafb',
                borderRadius: '6px',
                borderLeft: `3px solid ${COLORS.primary}`
              }}>
                {selectedPolicy.summary}
              </p>

              {/* Key Metrics */}
              <div style={{ marginBottom: '1.25rem' }}>
                <h6 style={{ fontSize: '0.75rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase', marginBottom: '0.75rem', letterSpacing: '0.5px' }}>
                  Coverage & Premium
                </h6>
                <Row>
                  <Col xs={6}>
                    <div style={{ marginBottom: '0.75rem' }}>
                      <div style={{ fontSize: '0.7rem', color: COLORS.textMuted, marginBottom: '0.2rem' }}>Coverage Amount</div>
                      <div style={{ fontSize: '1.15rem', fontWeight: '700', color: COLORS.success }}>
                        {formatCurrency(selectedPolicy.coverageAmount)}
                      </div>
                    </div>
                  </Col>
                  <Col xs={6}>
                    <div style={{ marginBottom: '0.75rem' }}>
                      <div style={{ fontSize: '0.7rem', color: COLORS.textMuted, marginBottom: '0.2rem' }}>Monthly Premium</div>
                      <div style={{ fontSize: '1.15rem', fontWeight: '700', color: COLORS.primary }}>
                        {formatPremium(selectedPolicy.premium)}
                      </div>
                    </div>
                  </Col>
                </Row>
              </div>

              {/* Policy Terms */}
              <div style={{ marginBottom: '1.25rem' }}>
                <h6 style={{ fontSize: '0.75rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase', marginBottom: '0.75rem', letterSpacing: '0.5px' }}>
                  Policy Terms
                </h6>
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: 'repeat(2, 1fr)', 
                  gap: '0.75rem'
                }}>
                  <div style={{ padding: '0.6rem', backgroundColor: '#fff', border: `1px solid ${COLORS.border}`, borderRadius: '6px' }}>
                    <div style={{ fontSize: '0.65rem', color: COLORS.textMuted, marginBottom: '0.2rem' }}>Waiting Period</div>
                    <div style={{ fontSize: '0.9rem', fontWeight: '600', color: COLORS.textMain }}>
                      {selectedPolicy.waitingPeriodDays} days
                    </div>
                  </div>
                  <div style={{ padding: '0.6rem', backgroundColor: '#fff', border: `1px solid ${COLORS.border}`, borderRadius: '6px' }}>
                    <div style={{ fontSize: '0.65rem', color: COLORS.textMuted, marginBottom: '0.2rem' }}>Room Rent Limit</div>
                    <div style={{ fontSize: '0.9rem', fontWeight: '600', color: COLORS.textMain }}>
                      {formatCurrency(selectedPolicy.roomRentLimit)}/day
                    </div>
                  </div>
                  <div style={{ padding: '0.6rem', backgroundColor: '#fff', border: `1px solid ${COLORS.border}`, borderRadius: '6px' }}>
                    <div style={{ fontSize: '0.65rem', color: COLORS.textMuted, marginBottom: '0.2rem' }}>Max Members</div>
                    <div style={{ fontSize: '0.9rem', fontWeight: '600', color: COLORS.textMain }}>
                      {selectedPolicy.maxInsuredMembers} {selectedPolicy.maxInsuredMembers === 1 ? 'member' : 'members'}
                    </div>
                  </div>
                  <div style={{ padding: '0.6rem', backgroundColor: '#fff', border: `1px solid ${COLORS.border}`, borderRadius: '6px' }}>
                    <div style={{ fontSize: '0.65rem', color: COLORS.textMuted, marginBottom: '0.2rem' }}>Co-payment</div>
                    <div style={{ fontSize: '0.9rem', fontWeight: '600', color: COLORS.textMain }}>
                      {selectedPolicy.coPayPercentage === 0 ? 'No Co-pay' : `${selectedPolicy.coPayPercentage}%`}
                    </div>
                  </div>
                </div>
              </div>

              {/* Active Rules */}
              {selectedPolicy.rules && selectedPolicy.rules.length > 0 && (
                <div style={{ marginBottom: '1.25rem' }}>
                  <h6 style={{ fontSize: '0.75rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase', marginBottom: '0.75rem', letterSpacing: '0.5px' }}>
                    Active Rules ({selectedPolicy.rules.length})
                  </h6>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    {getRuleDetails(selectedPolicy.rules).map((rule, idx) => (
                      <div 
                        key={idx}
                        style={{ 
                          padding: '0.6rem 0.75rem',
                          backgroundColor: '#fff',
                          border: `1px solid ${COLORS.border}`,
                          borderRadius: '6px',
                          borderLeft: `3px solid ${COLORS.primary}`
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: '600', fontSize: '0.85rem', color: COLORS.textMain, marginBottom: '0.2rem' }}>
                              {rule.name}
                            </div>
                            {rule.description && (
                              <div style={{ fontSize: '0.75rem', color: COLORS.textMuted, lineHeight: '1.3' }}>
                                {rule.description}
                              </div>
                            )}
                          </div>
                          <span style={{ 
                            fontSize: '0.65rem', 
                            fontWeight: '700',
                            color: COLORS.primary,
                            backgroundColor: '#eff6ff',
                            padding: '3px 6px',
                            borderRadius: '4px',
                            marginLeft: '0.75rem',
                            flexShrink: 0
                          }}>
                            {rule.ruleId}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Exclusions */}
              <div style={{ marginBottom: '1rem' }}>
                <h6 style={{ fontSize: '0.75rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase', marginBottom: '0.75rem', letterSpacing: '0.5px' }}>
                  Policy Exclusions & Limitations
                </h6>
                <div style={{ 
                  padding: '0.75rem',
                  backgroundColor: '#fef3c7',
                  border: '1px solid #fde047',
                  borderRadius: '6px',
                  borderLeft: '3px solid #eab308'
                }}>
                  <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.8rem', color: '#78350f', lineHeight: '1.6' }}>
                    {getPolicyExclusions(selectedPolicy).map((exclusion, idx) => (
                      <li key={idx}>{exclusion}</li>
                    ))}
                    <li>Pre-existing diseases (as per policy terms)</li>
                    <li>Cosmetic procedures and treatments</li>
                    <li>Self-inflicted injuries</li>
                  </ul>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '0.5rem', paddingTop: '0.75rem', borderTop: `1px solid ${COLORS.border}` }}>
                <Button 
                  onClick={handleCloseViewModal} 
                  style={{ 
                    flex: 1,
                    backgroundColor: '#fff',
                    color: COLORS.textMuted,
                    border: `1px solid ${COLORS.border}`,
                    padding: '0.5rem', 
                    fontWeight: '600', 
                    fontSize: '0.85rem'
                  }}
                >
                  Close
                </Button>
                <Button 
                  onClick={() => {
                    handleCloseViewModal();
                    handleEditPolicy(selectedPolicy);
                  }}
                  style={{ 
                    flex: 1,
                    backgroundColor: COLORS.primary, 
                    border: 'none', 
                    padding: '0.5rem', 
                    fontWeight: '600',
                    fontSize: '0.85rem'
                  }}
                >
                  <i className="bi bi-pencil" style={{ marginRight: '4px' }}></i>
                  Edit Policy
                </Button>
              </div>
            </div>
          )}
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default PolicyDashboard;