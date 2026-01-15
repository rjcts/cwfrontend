import React, { useState, useEffect } from 'react';
import { Button, Form, Spinner } from 'react-bootstrap';
import toast from 'react-hot-toast';
import { runBasicValidations, runPolicyRules } from '../../../../utils/ruleValidators';

const RuleCheckingStep = ({ claim, policy, policyholder, eligibilityResults, setEligibilityResults, rulesForm, onNext, onPrevious }) => {
  const [isChecking, setIsChecking] = useState(false);
  const [basicResults, setBasicResults] = useState(null);
  const [policyRulesResults, setPolicyRulesResults] = useState(null);
  
  const COLORS = {
    border: '#e5e7eb',
    textMain: '#111827',
    textMuted: '#6b7280',
    primary: '#4f46e5',
    success: '#10b981',
    warning: '#f59e0b',
    danger: '#ef4444'
  };

  // Custom checkbox styles
  const checkboxStyles = `
    .form-check-input {
      width: 1.25rem;
      height: 1.25rem;
      border: 2px solid #d1d5db;
      border-radius: 4px;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .form-check-input:checked {
      background-color: ${COLORS.primary};
      border-color: ${COLORS.primary};
    }
    .form-check-input:focus {
      box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
      border-color: ${COLORS.primary};
    }
    .form-check-label {
      cursor: pointer;
      margin-left: 0.5rem;
    }
  `;

  // Run basic validations automatically on component mount
  useEffect(() => {
    if (claim && policy && policyholder) {
      const results = runBasicValidations(claim, policy, policyholder);
      setBasicResults(results);
    }
  }, [claim, policy, policyholder]);

  // Custom form submission handler to check if eligibility was run
  const handleFormSubmit = (data) => {
    // Check if policy has rules and eligibility check was run
    if (policy?.rules && policy.rules.length > 0 && !policyRulesResults) {
      toast.error('Please run the eligibility check before continuing');
      return;
    }
    onNext(data);
  };

  // Run policy-specific rules when button is clicked
  const runEligibilityCheck = async () => {
    if (!claim || !policy || !policyholder) {
      toast.error('Data not loaded yet');
      return;
    }

    // Start loading
    setIsChecking(true);

    try {
      // Wait 5 seconds to simulate processing
      await new Promise(resolve => setTimeout(resolve, 5000));

      // Run policy-specific rules using the utility function
      const policyRuleIds = policy.rules || [];
      const results = await runPolicyRules(claim, policy, policyholder, policyRuleIds);

      setPolicyRulesResults(results);
      
      // Combine basic and policy results for the parent component
      setEligibilityResults({
        ...basicResults,
        ...results
      });

      toast.success('Eligibility check completed');
    } catch (error) {
      console.error('Error running eligibility check:', error);
      toast.error('Failed to run eligibility check');
    } finally {
      setIsChecking(false);
    }
  };

  // Reusable component for rule result rows
  const RuleRow = ({ label, status, detail }) => (
    <div style={{ 
      display: 'flex', 
      padding: '14px 0', 
      borderBottom: `1px solid ${COLORS.border}`,
      fontSize: '0.9rem',
      alignItems: 'center'
    }}>
      <div style={{ width: '220px', color: COLORS.textMuted, fontWeight: '500' }}>
        {label}
      </div>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '12px' }}>
        <span style={{ 
          fontSize: '0.7rem', 
          fontWeight: '700', 
          padding: '2px 8px', 
          borderRadius: '4px',
          backgroundColor: status === 'Passed' ? '#ecfdf5' : (status === 'N/A' ? '#f3f4f6' : '#fee2e2'),
          color: status === 'Passed' ? COLORS.success : (status === 'N/A' ? COLORS.textMuted : COLORS.danger),
          textTransform: 'uppercase'
        }}>
          {status}
        </span>
        <span style={{ color: COLORS.textMain, fontSize: '0.85rem' }}>{detail}</span>
      </div>
    </div>
  );

  const SmallHeading = ({ title }) => (
    <div style={{ 
      fontSize: '0.75rem', 
      fontWeight: '700', 
      color: COLORS.primary, 
      textTransform: 'uppercase', 
      letterSpacing: '0.05em',
      marginTop: '2.5rem',
      marginBottom: '0.5rem'
    }}>
      {title}
    </div>
  );

  return (
    <div>
      <style>{checkboxStyles}</style>
      <Form onSubmit={rulesForm.handleSubmit(handleFormSubmit)}>
        
        {/* Policy Rules Info */}
        {policy?.rules && policy.rules.length > 0 && (
          <div style={{
            backgroundColor: '#eff6ff',
            border: '1px solid #bfdbfe',
            borderRadius: '8px',
            padding: '1rem',
            marginBottom: '1.5rem'
          }}>
            <p style={{ fontSize: '0.85rem', fontWeight: '600', color: COLORS.primary, marginBottom: '0.5rem' }}>
              📋 Policy-Specific Rules
            </p>
            <p style={{ fontSize: '0.8rem', color: COLORS.textMuted, margin: 0 }}>
              This policy has {policy.rules.length} specific rule(s): {policy.rules.join(', ')}
            </p>
          </div>
        )}

        {/* Run Eligibility Button */}
        <div className="mb-4 text-center">
          <Button
            onClick={runEligibilityCheck}
            type="button"
            disabled={isChecking}
            style={{
              backgroundColor: isChecking ? COLORS.textMuted : COLORS.success,
              border: 'none',
              padding: '12px 32px',
              fontWeight: '600',
              borderRadius: '6px',
              fontSize: '0.9rem',
              opacity: isChecking ? 0.7 : 1,
              cursor: isChecking ? 'not-allowed' : 'pointer'
            }}
          >
            {isChecking ? (
              <>
                <Spinner
                  as="span"
                  animation="border"
                  size="sm"
                  role="status"
                  aria-hidden="true"
                  style={{ marginRight: '8px' }}
                />
                Processing Rules...
              </>
            ) : (
              '🔍 Run Eligibility Check'
            )}
          </Button>
        </div>

        {/* Automated System Checks */}
        <SmallHeading title="Basic System Validations (Auto-Run)" />
        {basicResults ? (
          <div className="mb-4">
            {Object.entries(basicResults).map(([key, result]) => (
              <RuleRow 
                key={key}
                label={result.rule || key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                status={result.status} 
                detail={result.detail} 
              />
            ))}
          </div>
        ) : (
          <div className="mb-4" style={{ 
            padding: '2rem', 
            textAlign: 'center', 
            backgroundColor: '#f3f4f6', 
            borderRadius: '8px'
          }}>
            <Spinner animation="border" variant="primary" size="sm" style={{ marginRight: '8px' }} />
            <span style={{ color: COLORS.textMuted }}>Loading basic validations...</span>
          </div>
        )}

        {/* Policy-Specific Rules Section */}
        {policy?.rules && policy.rules.length > 0 && (
          <>
            <SmallHeading title="Policy-Specific Rules (Manual Check)" />
            {isChecking ? (
              <div style={{
                padding: '3rem',
                border: `2px dashed ${COLORS.primary}`,
                borderRadius: '8px',
                textAlign: 'center',
                backgroundColor: '#f8f9fa',
                marginBottom: '1.5rem'
              }}>
                <Spinner animation="border" variant="primary" style={{ marginBottom: '1rem' }} />
                <p style={{ color: COLORS.primary, fontWeight: '600', marginBottom: '0.5rem' }}>
                  Analyzing claim against policy-specific rules...
                </p>
                <p style={{ color: COLORS.textMuted, fontSize: '0.85rem', margin: 0 }}>
                  Checking: {policy.rules.join(', ')}
                </p>
              </div>
            ) : policyRulesResults && Object.keys(policyRulesResults).length > 0 ? (
              <div className="mb-4">
                {Object.entries(policyRulesResults).map(([key, result]) => (
                  <RuleRow 
                    key={key}
                    label={result.rule || key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                    status={result.status} 
                    detail={result.detail} 
                  />
                ))}
              </div>
            ) : (
              <div className="mb-4" style={{ 
                padding: '2rem', 
                textAlign: 'center', 
                backgroundColor: '#fffbeb', 
                borderRadius: '8px',
                border: `1px dashed ${COLORS.warning}`
              }}>
                <p style={{ color: COLORS.textMuted, margin: 0 }}>
                  Click "Run Eligibility Check" to validate against policy-specific rules: {policy.rules.join(', ')}
                </p>
              </div>
            )}
          </>
        )}

        {/* Auditor Verification Section */}
        <div className="mt-5 mb-5" style={{ 
          backgroundColor: '#f9fafb', 
          padding: '24px', 
          borderRadius: '8px', 
          border: `1px solid ${COLORS.border}` 
        }}>
          <p style={{ 
            fontSize: '0.75rem', 
            fontWeight: '700', 
            color: COLORS.textMuted, 
            marginBottom: '16px', 
            textTransform: 'uppercase' 
          }}>
            Manual Rule Confirmation <span style={{ color: '#ef4444' }}>*</span>
          </p>
          
          <Form.Check
            type="checkbox"
            id="eligibility"
            label={<span>Confirm policyholder meets all specific rider eligibility <span style={{ color: '#ef4444' }}>*</span></span>}
            className="mb-3"
            style={{ fontSize: '0.9rem' }}
            {...rulesForm.register('eligibilityCheck', { required: true })}
          />
          {rulesForm.formState.errors.eligibilityCheck && (
            <p style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '-10px', marginBottom: '10px' }}>This field is required</p>
          )}
          
          <Form.Check
            type="checkbox"
            id="exclusion"
            label={<span>I have verified this claim does not fall under policy exclusions <span style={{ color: '#ef4444' }}>*</span></span>}
            className="mb-3"
            style={{ fontSize: '0.9rem' }}
            {...rulesForm.register('coverageCheck', { required: true })}
          />
          {rulesForm.formState.errors.coverageCheck && (
            <p style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '-10px', marginBottom: '10px' }}>This field is required</p>
          )}
          
          <Form.Check
            type="checkbox"
            id="duplicates"
            label={<span>Confirm no related claims for same incident exist <span style={{ color: '#ef4444' }}>*</span></span>}
            style={{ fontSize: '0.9rem' }}
            {...rulesForm.register('duplicateCheck', { required: true })}
          />
          {rulesForm.formState.errors.duplicateCheck && (
            <p style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '-10px' }}>This field is required</p>
          )}
        </div>

        {/* Validation Notes */}
        <div className="mb-5">
          <Form.Label style={{ fontSize: '0.75rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase' }}>
            Validation Remarks
          </Form.Label>
          <Form.Control
            as="textarea"
            rows={3}
            {...rulesForm.register('rulesNotes')}
            placeholder="Add specific comments regarding any flags or rule overrides..."
            style={{ fontSize: '0.9rem', borderColor: COLORS.border, padding: '12px' }}
          />
        </div>

        {/* Action Footer */}
        <div className="d-flex justify-content-between align-items-center pt-4" style={{ borderTop: `1px solid ${COLORS.border}` }}>
          <Button 
            variant="link" 
            onClick={() => onPrevious('basic')}
            style={{ color: COLORS.textMuted, textDecoration: 'none', fontWeight: '600', fontSize: '0.9rem' }}
          >
            ← Previous Stage
          </Button>
          <Button 
            type="submit" 
            style={{ 
              backgroundColor: COLORS.primary, 
              border: 'none', 
              padding: '10px 32px', 
              fontWeight: '600', 
              borderRadius: '6px' 
            }}
          >
            Continue to Documents
          </Button>
        </div>
      </Form>
    </div>
  );
};

export default RuleCheckingStep;