import React, { useState } from 'react';
import { Button, Form, Spinner } from 'react-bootstrap';
import toast from 'react-hot-toast';
import { runBasicValidations, runPolicyRules } from '../../../../utils/ruleValidators';

const RuleCheckingStep = ({ claim, policy, policyholder, eligibilityResults, setEligibilityResults, rulesForm, onNext, onPrevious }) => {
  const [isChecking, setIsChecking] = useState(false);
  const [allResults, setAllResults] = useState(null);
  
  const COLORS = {
    border: '#e5e7eb',
    textMain: '#111827',
    textMuted: '#6b7280',
    primary: '#4f46e5',
    success: '#10b981',
    warning: '#f59e0b',
    danger: '#ef4444'
  };

  const customStyles = `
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
    .fade-in {
      animation: fadeIn 0.4s ease-out;
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .shimmer {
      animation: shimmer 2s infinite;
      background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
      background-size: 200% 100%;
    }
    @keyframes shimmer {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }
    .pulse {
      animation: pulse 1.5s ease-in-out infinite;
    }
    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.5; }
    }
  `;

  const handleFormSubmit = (data) => {
    // Block progression if rules haven't been run
    if (!allResults) {
      toast.error('Please run the eligibility check before continuing');
      return;
    }
    onNext(data);
  };

  const runEligibilityCheck = async () => {
    if (!claim || !policy || !policyholder) {
      toast.error('Data not loaded yet');
      return;
    }

    // 1. Enter checking state and clear old results to force the loader to show
    setIsChecking(true);
    setAllResults(null);

    try {
      // 2. Simulated delay for the "Analyzing" animation
      await new Promise(resolve => setTimeout(resolve, 3000));

      // 3. Run ALL validations - both basic and policy-specific
      const basicResults = runBasicValidations(claim, policy, policyholder);
      const policyRuleIds = policy.rules || [];
      const policyResults = await runPolicyRules(claim, policy, policyholder, policyRuleIds);

      // 4. Combine all results
      const combinedResults = { ...basicResults, ...policyResults };
      
      // 5. Update results
      setAllResults(combinedResults);
      setEligibilityResults(combinedResults);
      toast.success('Eligibility check completed');
    } catch (error) {
      console.error('Error:', error);
      toast.error('Failed to run eligibility check');
    } finally {
      // 6. Exit checking state
      setIsChecking(false);
    }
  };

  // Reusable component for rendering each rule result
  const RuleRow = ({ label, status, detail }) => (
    <div className="fade-in" style={{ 
      display: 'flex', 
      padding: '14px 0', 
      borderBottom: `1px solid ${COLORS.border}`,
      fontSize: '0.9rem',
      alignItems: 'center'
    }}>
      <div style={{ width: '220px', color: COLORS.textMuted, fontWeight: '500' }}>{label}</div>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '12px' }}>
        <span style={{ 
          fontSize: '0.7rem', 
          fontWeight: '700', 
          padding: '2px 8px', 
          borderRadius: '4px',
          backgroundColor: status === 'Passed' ? '#ecfdf5' : (status === 'N/A' ? '#f3f4f6' : '#fee2e2'),
          color: status === 'Passed' ? COLORS.success : (status === 'N/A' ? COLORS.textMuted : COLORS.danger),
          textTransform: 'uppercase'
        }}>{status}</span>
        <span style={{ color: COLORS.textMain, fontSize: '0.85rem' }}>{detail}</span>
      </div>
    </div>
  );

  const SmallHeading = ({ title }) => (
    <div style={{ 
      fontSize: '0.75rem', fontWeight: '700', color: COLORS.primary, 
      textTransform: 'uppercase', letterSpacing: '0.05em',
      marginTop: '2.5rem', marginBottom: '0.5rem'
    }}>{title}</div>
  );

  return (
    <div>
      <style>{customStyles}</style>
      <Form onSubmit={rulesForm.handleSubmit(handleFormSubmit)}>
        
        {/* SECTION 1: Policy Info Banner */}
        {policy?.rules && policy.rules.length > 0 && (
          <div style={{ backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '8px', padding: '1rem', marginBottom: '1.5rem' }}>
            <p style={{ fontSize: '0.85rem', fontWeight: '600', color: COLORS.primary, marginBottom: '0.5rem' }}>📋 Policy Rules</p>
            <p style={{ fontSize: '0.8rem', color: COLORS.textMuted, margin: 0 }}>This policy requires verification of: {policy.rules.join(', ')}</p>
          </div>
        )}

        {/* SECTION 2: Run Check Action */}
        <div className="mb-4 text-center">
          <Button
            onClick={runEligibilityCheck}
            disabled={isChecking}
            style={{
              backgroundColor: isChecking ? COLORS.textMuted : COLORS.success,
              border: 'none', padding: '12px 32px', fontWeight: '600', borderRadius: '6px', opacity: isChecking ? 0.7 : 1
            }}
          >
            {isChecking ? <><Spinner as="span" animation="border" size="sm" className="me-2" />Processing Rules...</> : '🔍 Run Eligibility Check'}
          </Button>
        </div>

        {/* SECTION 3: Results Section with Enhanced Loading Animation */}
        <SmallHeading title="Rule Validation Results" />
        
        {/* Logic: Show Enhanced Loader -> Show Results -> Show Idle Prompt */}
        {isChecking ? (
          <div className="fade-in" style={{
            padding: '2.5rem',
            border: `2px dashed ${COLORS.primary}`,
            borderRadius: '12px',
            backgroundColor: '#f8f9fa',
            marginBottom: '1.5rem'
          }}>
            {/* Header Section */}
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
              <Spinner 
                animation="border" 
                variant="primary" 
                style={{ 
                  width: '24px', 
                  height: '24px',
                  marginBottom: '1rem'
                }} 
              />
              <p style={{ color: COLORS.primary, fontWeight: '600', marginBottom: '0.5rem', fontSize: '1rem' }}>
                Analyzing claim against policy-specific rules...
              </p>
              {policy?.rules && policy.rules.length > 0 && (
                <p style={{ color: COLORS.textMuted, fontSize: '0.85rem', margin: 0 }}>
                  Checking: {policy.rules.join(', ')}
                </p>
              )}
            </div>

            {/* Individual Rule Loading Skeletons - Only for Policy-Specific Rules */}
            {policy?.rules && policy.rules.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {policy.rules.map((ruleId, index) => (
                  <div 
                    key={`loading-${ruleId}-${index}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '1rem',
                      padding: '0.75rem',
                      backgroundColor: '#fff',
                      borderRadius: '6px',
                      border: `1px solid ${COLORS.border}`
                    }}
                  >
                    <Spinner animation="border" size="sm" variant="primary" />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: '600', fontSize: '0.85rem', color: COLORS.textMain, marginBottom: '0.25rem' }}>
                        {ruleId}
                      </div>
                      <div className="shimmer" style={{ height: '18px', width: '70px', borderRadius: '4px', display: 'inline-block', marginRight: '0.75rem' }}></div>
                      <div className="shimmer" style={{ height: '14px', width: '200px', borderRadius: '4px', display: 'inline-block' }}></div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : allResults ? (
          <div className="mb-4 fade-in">
            {Object.entries(allResults).map(([key, result]) => (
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
              Click "Run Eligibility Check" to validate against policy-specific rules{policy?.rules && policy.rules.length > 0 ? `: ${policy.rules.join(', ')}` : ''}
            </p>
          </div>
        )}

        {/* SECTION 4: Manual Auditor Confirmation */}
        <div className="mt-5 mb-5" style={{ backgroundColor: '#f9fafb', padding: '24px', borderRadius: '8px', border: `1px solid ${COLORS.border}` }}>
          <p style={{ fontSize: '0.75rem', fontWeight: '700', color: COLORS.textMuted, marginBottom: '16px', textTransform: 'uppercase' }}>
            Manual Rule Confirmation <span style={{ color: '#ef4444' }}>*</span>
          </p>
          
          <Form.Check 
            type="checkbox" 
            id="eligibility" 
            label="Confirm policyholder meets all specific rider eligibility" 
            className="mb-3" 
            {...rulesForm.register('eligibilityCheck', { required: true })} 
          />
          {rulesForm.formState.errors.eligibilityCheck && <small className="text-danger d-block mt-n2 mb-2">Required</small>}

          <Form.Check 
            type="checkbox" 
            id="exclusion" 
            label="I have verified this claim does not fall under policy exclusions" 
            className="mb-3" 
            {...rulesForm.register('coverageCheck', { required: true })} 
          />
          {rulesForm.formState.errors.coverageCheck && <small className="text-danger d-block mt-n2 mb-2">Required</small>}

          <Form.Check 
            type="checkbox" 
            id="duplicates" 
            label="Confirm no related claims for same incident exist" 
            {...rulesForm.register('duplicateCheck', { required: true })} 
          />
          {rulesForm.formState.errors.duplicateCheck && <small className="text-danger d-block mt-n1">Required</small>}
        </div>

        {/* SECTION 5: Remarks and Footer */}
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

        <div className="d-flex justify-content-between align-items-center pt-4" style={{ borderTop: `1px solid ${COLORS.border}` }}>
          <Button 
            variant="link" 
            onClick={() => onPrevious('basic')} 
            style={{ color: COLORS.textMuted, textDecoration: 'none', fontWeight: '600' }}
          >
            ← Previous Stage
          </Button>
          <Button 
            type="submit" 
            style={{ backgroundColor: COLORS.primary, border: 'none', padding: '10px 32px', fontWeight: '600', borderRadius: '6px' }}
          >
            Continue to Documents
          </Button>
        </div>
      </Form>
    </div>
  );
};

export default RuleCheckingStep;