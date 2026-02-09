import React, { useState, useEffect } from 'react';
import { Container, Button, Row, Col, Card, Badge, Modal, Form } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Pencil, Trash } from 'react-bootstrap-icons';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import API_ENDPOINTS from '../../../config/apiConfig';

const RuleCatalog = () => {
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentRule, setCurrentRule] = useState(null);
  const [allRules, setAllRules] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const { register, handleSubmit: handleFormSubmit, reset, setValue, watch, formState: { errors } } = useForm({
    defaultValues: {
      name: '',
      description: '',
      category: 'BENEFIT_RULES',
      active: true
    }
  });

  const COLORS = {
    bg: '#f9fafb',
    border: '#e5e7eb',
    textMain: '#111827',
    textMuted: '#6b7280',
    primary: '#4f46e5',
    success: '#10b981',
    warning: '#f59e0b',
    danger: '#ef4444',
  };

  // Fetch all rules from db.json
  useEffect(() => {
    fetchAllRules();
  }, []);

  const fetchAllRules = async () => {
    setLoading(true);
    try {
      const response = await fetch(API_ENDPOINTS.RULES.GET_ALL());
      const result = await response.json();
      
      // Extract rules array from response
      let rules = [];
      if (result.data && Array.isArray(result.data)) {
        rules = result.data;
      } else if (Array.isArray(result)) {
        rules = result;
      } else {
        console.error('Unexpected API response format:', result);
        rules = [];
      }
      
      setAllRules(rules);
    } catch (error) {
      console.error('Error fetching rules:', error);
      setAllRules([]);
    } finally {
      setLoading(false);
    }
  };

  const generateRuleId = () => {
    const existingIds = allRules.map(rule => {
      if (!rule.ruleId) return 0;
      const match = rule.ruleId.match(/RL-(\d+)/);
      return match ? parseInt(match[1]) : 0;
    });
    const maxId = existingIds.length > 0 ? Math.max(...existingIds) : 0;
    return `RL-${String(maxId + 1).padStart(3, '0')}`;
  };

  const handleAddRule = () => {
    setEditMode(false);
    setCurrentRule(null);
    reset({
      name: '',
      description: '',
      category: 'BENEFIT_RULES',
      active: true
    });
    setShowModal(true);
  };

  const handleEditRule = (rule) => {
    setEditMode(true);
    setCurrentRule(rule);
    reset({
      name: rule.name,
      description: rule.description,
      category: rule.category,
      active: rule.active !== undefined ? rule.active : true
    });
    setShowModal(true);
  };

  const handleDeleteRule = async (ruleId) => {
    if (!window.confirm('Are you sure you want to delete this rule?')) return;

    try {
      const response = await fetch(API_ENDPOINTS.RULES.DELETE(ruleId), {
        method: 'DELETE'
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      
      toast.success('Rule deleted successfully');
      fetchAllRules();
    } catch (error) {
      console.error('Error deleting rule:', error);
      toast.error('Failed to delete rule');
    }
  };


  const handleSubmit = async (data) => {
    console.log('=== FORM SUBMIT START ===');
    console.log('Form data:', data);
    console.log('Edit mode:', editMode);
    console.log('Current rule:', currentRule);

    const ruleData = {
      name: data.name,
      description: data.description,
      category: data.category,
      active: data.active !== undefined ? data.active : true,
      ruleId: editMode ? currentRule.ruleId : generateRuleId(),
    };

    // Include id for edit mode
    if (editMode) {
      ruleData.id = currentRule.id;
    }

    console.log('Prepared rule data:', JSON.stringify(ruleData, null, 2));

    try {
      const url = editMode 
        ? API_ENDPOINTS.RULES.UPDATE(currentRule.id)
        : API_ENDPOINTS.RULES.CREATE();
      
      const method = editMode ? 'PUT' : 'POST';
      
      console.log(`Making ${method} request to: ${url}`);
      
      const response = await fetch(url, {
        method: method,
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(ruleData)
      });

      console.log('Response received:', {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Server error response:', errorText);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const result = await response.json();
      console.log('Server response data:', result);
      console.log('=== FORM SUBMIT SUCCESS ===');
      
      // Close modal and reset state
      handleCloseModal();
      
      // Refresh the rules list
      await fetchAllRules();
      
      // Show success message
      toast.success(`Rule ${editMode ? 'updated' : 'created'} successfully!`);
    } catch (error) {
      console.error('=== FORM SUBMIT ERROR ===');
      console.error('Error type:', error.constructor.name);
      console.error('Error message:', error.message);
      console.error('Full error:', error);
      
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        toast.error('Cannot connect to server. Please ensure JSON Server is running on port 5000.');
      } else {
        toast.error(`Failed to save rule: ${error.message}`);
      }
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditMode(false);
    setCurrentRule(null);
    reset({
      name: '',
      description: '',
      category: 'BENEFIT_RULES',
      active: true
    });
  };

  // Categories available - matching API response format
  const categories = [
    { apiValue: 'BENEFIT_RULES', displayValue: 'Benefit Rules' },
    { apiValue: 'ELIGIBILITY_RULES', displayValue: 'Eligibility Rules' },
    { apiValue: 'WAITING_PERIOD_RULES', displayValue: 'Waiting Period Rules' },
    { apiValue: 'EXCLUSION_RULES', displayValue: 'Exclusion Rules' },
    { apiValue: 'COVERAGE_RULES', displayValue: 'Coverage Rules' }
  ];

  // Group rules by category
  const getRulesByCategory = () => {
    return categories.map(cat => ({
      category: cat.displayValue,
      rules: allRules.filter(rule => rule.category === cat.apiValue)
    }));
  };

  const SectionHeading = ({ title }) => (
    <div style={{ 
      fontSize: '0.7rem', 
      fontWeight: '700', 
      color: COLORS.primary, 
      textTransform: 'uppercase', 
      letterSpacing: '0.08em', 
      marginBottom: '1.5rem', 
      marginTop: '2rem' 
    }}>
      {title}
    </div>
  );

  const RuleCard = ({ rule }) => (
    <Card style={{ 
      border: `1px solid ${COLORS.border}`, 
      borderRadius: '12px', 
      marginBottom: '1rem',
      transition: 'all 0.2s ease',
      opacity: 1
    }}
    className="rule-card"
    onMouseEnter={(e) => {
      e.currentTarget.style.borderColor = COLORS.primary;
      e.currentTarget.style.boxShadow = '0 4px 12px rgba(79, 70, 229, 0.1)';
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.borderColor = COLORS.border;
      e.currentTarget.style.boxShadow = 'none';
    }}
    >
      <Card.Body style={{ padding: '1.25rem' }}>
        {/* Rule ID at Top */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          {rule.ruleId && (
            <Badge bg="primary" style={{ fontSize: '0.7rem', padding: '4px 10px', fontWeight: '700' }}>
              {rule.ruleId}
            </Badge>
          )}
          <Badge 
            bg={rule.active !== false ? 'success' : 'secondary'} 
            style={{ fontSize: '0.65rem', padding: '4px 8px' }}
          >
            {rule.active !== false ? 'Active' : 'Inactive'}
          </Badge>
        </div>

        {/* Rule Name */}
        <h6 style={{ fontSize: '1rem', fontWeight: '600', color: COLORS.textMain, margin: '0.5rem 0' }}>
          {rule.name}
        </h6>

        {/* Description */}
        <p style={{ fontSize: '0.85rem', color: COLORS.textMuted, margin: '0.5rem 0 0.75rem' }}>
          {rule.description}
        </p>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', paddingTop: '0.5rem', borderTop: `1px solid ${COLORS.border}` }}>
          <Button
            variant="link"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              handleEditRule(rule);
            }}
            style={{ padding: '0.25rem 0.5rem', color: COLORS.primary, fontSize: '0.85rem', textDecoration: 'none' }}
            title="Edit rule"
          >
            <Pencil size={14} style={{ marginRight: '4px' }} /> Edit
          </Button>
          <Button
            variant="link"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              handleDeleteRule(rule.id);
            }}
            style={{ padding: '0.25rem 0.5rem', color: COLORS.danger, fontSize: '0.85rem', textDecoration: 'none' }}
            title="Delete rule"
          >
            <Trash size={14} style={{ marginRight: '4px' }} /> Delete
          </Button>
        </div>
        
      </Card.Body>
    </Card>
  );

  return (
    <div style={{ backgroundColor: COLORS.bg, minHeight: '100vh', padding: '3rem 1rem' }}>
      <Container style={{ maxWidth: '1200px' }}>
        
        {/* Header Section */}
        <div style={{ marginBottom: '3rem' }}>
          <Button 
            variant="link" 
            onClick={() => navigate('/admin/policies')}
            style={{ 
              color: COLORS.textMuted, 
              textDecoration: 'none', 
              padding: '0', 
              marginBottom: '1rem',
              fontSize: '0.9rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
          >
            <ArrowLeft size={16} /> Back to Policy Dashboard
          </Button>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: COLORS.textMain, margin: 0 }}>
                Rule Catalog
              </h2>
              <p style={{ color: COLORS.textMuted, fontSize: '0.85rem', margin: '4px 0 0' }}>
                Comprehensive list of policy rules, inclusions, and exclusions
              </p>
            </div>
            {/* <Button 
              onClick={handleAddRule}
              style={{ 
                backgroundColor: COLORS.primary, 
                border: 'none', 
                fontWeight: '600', 
                padding: '10px 24px', 
                borderRadius: '8px', 
                fontSize: '0.9rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              <Plus size={18} /> Add Rule
            </Button> */}
          </div>
        </div>

        {/* Statistics Cards */}
        <Row className="mb-4">
          <Col md={4} xs={6} className="mb-3">
            <Card style={{ border: `1px solid ${COLORS.border}`, borderRadius: '12px', padding: '1rem' }}>
              <div style={{ fontSize: '0.7rem', color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Total Rules
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: '700', color: COLORS.textMain, marginTop: '0.5rem' }}>
                {allRules.length}
              </div>
            </Card>
          </Col>
          <Col md={4} xs={6} className="mb-3">
            <Card style={{ border: `1px solid ${COLORS.border}`, borderRadius: '12px', padding: '1rem' }}>
              <div style={{ fontSize: '0.7rem', color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Categories
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: '700', color: COLORS.textMain, marginTop: '0.5rem' }}>
                {categories.length}
              </div>
            </Card>
          </Col>
          <Col md={4} xs={6} className="mb-3">
            <Card style={{ border: `1px solid ${COLORS.border}`, borderRadius: '12px', padding: '1rem' }}>
              <div style={{ fontSize: '0.7rem', color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Active
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: '700', color: COLORS.success, marginTop: '0.5rem' }}>
                {allRules.filter(r=>r.active).length}
              </div>
            </Card>
          </Col>
        </Row>

        {/* Loading State */}
        {loading ? (
          <div className="text-center p-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3" style={{ color: COLORS.textMuted }}>Loading rules...</p>
          </div>
        ) : allRules.length === 0 ? (
          <div className="text-center p-5">
            <p style={{ color: COLORS.textMuted, fontSize: '1rem' }}>No rules found. Click "Add Rule" to create your first rule.</p>
          </div>
        ) : (
          <>
            {/* Rule Categories */}
            {getRulesByCategory().map((category, idx) => (
              category.rules.length > 0 && (
                <div key={idx}>
                  <div style={{ 
                    marginBottom: '1.5rem',
                    marginTop: idx === 0 ? '2rem' : '3rem'
                  }}>
                    <SectionHeading title={category.category} />
                  </div>
                  
                  <Row>
                    {category.rules.map((rule, ruleIdx) => (
                      <Col md={6} key={ruleIdx}>
                        <RuleCard rule={rule} />
                      </Col>
                    ))}
                  </Row>
                </div>
              )
            ))}
          </>
        )}

        {/* Add/Edit Rule Modal */}
        <Modal show={showModal} onHide={handleCloseModal} size="lg">
          <Modal.Header closeButton>
            <Modal.Title style={{ fontSize: '1.25rem', fontWeight: '600', color: COLORS.textMain }}>
              {editMode ? 'Edit Rule' : 'Add New Rule'}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form onSubmit={handleFormSubmit(handleSubmit)}>
              <Form.Group className="mb-3">
                <Form.Label style={{ fontSize: '0.75rem', fontWeight: '600', color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Rule Name
                </Form.Label>
                <Form.Control
                  type="text"
                  {...register('name', { required: 'Rule name is required' })}
                  placeholder="Enter rule name"
                  style={{ fontSize: '0.9rem', padding: '10px', borderColor: COLORS.border }}
                  isInvalid={!!errors.name}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.name?.message}
                </Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label style={{ fontSize: '0.75rem', fontWeight: '600', color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Description
                </Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  {...register('description', { required: 'Description is required' })}
                  placeholder="Enter rule description"
                  style={{ fontSize: '0.9rem', padding: '10px', borderColor: COLORS.border }}
                  isInvalid={!!errors.description}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.description?.message}
                </Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label style={{ fontSize: '0.75rem', fontWeight: '600', color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Category
                </Form.Label>
                <Form.Select
                  {...register('category', { required: 'Category is required' })}
                  style={{ fontSize: '0.9rem', padding: '10px', borderColor: COLORS.border }}
                  isInvalid={!!errors.category}
                >
                  <option value="BENEFIT_RULES">Benefit Rules</option>
                  <option value="COVERAGE_RULES">Coverage Rules</option>
                  <option value="ELIGIBILITY_RULES">Eligibility Rules</option>
                  <option value="EXCLUSION_RULES">Exclusion Rules</option>
                  <option value="WAITING_PERIOD_RULES">Waiting Period Rules</option>
                </Form.Select>
                <Form.Control.Feedback type="invalid">
                  {errors.category?.message}
                </Form.Control.Feedback>
              </Form.Group>

              {/* Active Status Toggle - Only in Edit Mode */}
              {editMode && (
                <Form.Group className="mb-3">
                  <Form.Label style={{ fontSize: '0.75rem', fontWeight: '600', color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Status
                  </Form.Label>
                  <div style={{ padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '8px', border: `1px solid ${COLORS.border}` }}>
                    <Form.Check 
                      type="switch"
                      id="active-switch"
                      label={watch('active') ? 'Active' : 'Inactive'}
                      checked={watch('active')}
                      onChange={(e) => setValue('active', e.target.checked)}
                      style={{ fontSize: '0.9rem', fontWeight: '600', color: watch('active') ? COLORS.success : COLORS.textMuted }}
                    />
                    <div style={{ fontSize: '0.75rem', color: COLORS.textMuted, marginTop: '4px', marginLeft: '2.5rem' }}>
                      {watch('active') ? 'This rule is currently active and will apply to policies' : 'This rule is inactive and will not apply to policies'}
                    </div>
                  </div>
                </Form.Group>
              )}

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '2rem' }}>
                <Button
                  variant="secondary"
                  onClick={handleCloseModal}
                  style={{ padding: '10px 24px', borderRadius: '8px', fontSize: '0.9rem' }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  style={{ 
                    backgroundColor: COLORS.primary, 
                    border: 'none', 
                    padding: '10px 24px', 
                    borderRadius: '8px', 
                    fontSize: '0.9rem' 
                  }}
                >
                  {editMode ? 'Update Rule' : 'Add Rule'}
                </Button>
              </div>
            </Form>
          </Modal.Body>
        </Modal>

      </Container>
    </div>
  );
};

export default RuleCatalog;
