import React, { useState } from 'react';
import { Button, Form, Spinner, Alert } from 'react-bootstrap';
import toast from 'react-hot-toast';
import API_ENDPOINTS from '../../../../config/apiConfig';

const RuleCheckingStep = ({ claim, policy, policyholder, eligibilityResults, setEligibilityResults, rulesForm, onNext, onPrevious }) => {
  const [isChecking, setIsChecking] = useState(false);
  const [eligibilityData, setEligibilityData] = useState(null);
  
  const COLORS = {
    border: '#e5e7eb',
    textMain: '#111827',
    textMuted: '#6b7280',
    primary: '#4f46e5',
    success: '#10b981',
    warning: '#f59e0b',
    danger: '#ef4444'
  };

  const handleFormSubmit = (data) => {
    // Block progression if eligibility check hasn't been run
    if (!eligibilityData) {
      toast.error('Please run the eligibility check before continuing');
      return;
    }
    onNext(data);
  };

  const runEligibilityCheck = async () => {
    if (!claim) {
      toast.error('Claim data not loaded');
      return;
    }

    setIsChecking(true);
    setEligibilityData(null);

    try {
      console.log("=== Running Eligibility Check ===");
      console.log("Claim ID:", claim.id || claim.claimId);
      
      const claimId = claim.id || claim.claimId;
      const response = await fetch(API_ENDPOINTS.CLAIMS.CHECK_ELIGIBILITY(claimId));
      const result = await response.json();
      
      console.log("Eligibility check response:", result);

      if (result.success && result.data) {
        setEligibilityData(result.data);
        setEligibilityResults(result.data);
        
        if (result.data.eligible) {
          toast.success('✓ Claim is eligible - Passed all eligibility checks');
        } else {
          toast.error(`✗ Claim is not eligible - Failed: ${result.data.rejectedRuleName || 'Unknown rule'}`);
        }
      } else {
        toast.error(result.message || 'Failed to check eligibility');
      }
    } catch (error) {
      console.error('Error checking eligibility:', error);
      toast.error('Failed to run eligibility check');
    } finally {
      setIsChecking(false);
    }
  };

  const SmallHeading = ({ title }) => (
    <div style={{ 
      fontSize: '0.75rem', fontWeight: '700', color: COLORS.primary, 
      textTransform: 'uppercase', letterSpacing: '0.05em',
      marginTop: '2.5rem', marginBottom: '1rem'
    }}>{title}</div>
  );

  return (
    <div>
      <Form onSubmit={rulesForm.handleSubmit(handleFormSubmit)}>
        
        {/* Policy Info Section */}
        {policy?.rules && policy.rules.length > 0 && (
          <div style={{ backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '8px', padding: '1rem', marginBottom: '2rem' }}>
            <p style={{ fontSize: '0.85rem', fontWeight: '600', color: COLORS.primary, marginBottom: '0.5rem' }}>📋 Policy Rules</p>
            <p style={{ fontSize: '0.8rem', color: COLORS.textMuted, margin: 0 }}>
              This policy requires verification of {policy.rules.length} rule{policy.rules.length !== 1 ? 's' : ''}
            </p>
          </div>
        )}

        {/* Eligibility Check Button */}
        <div className="mb-4 text-center">
          <Button
            onClick={runEligibilityCheck}
            disabled={isChecking}
            style={{
              backgroundColor: isChecking ? COLORS.textMuted : COLORS.success,
              border: 'none', 
              padding: '12px 32px', 
              fontWeight: '600', 
              borderRadius: '6px', 
              opacity: isChecking ? 0.7 : 1,
              cursor: isChecking ? 'not-allowed' : 'pointer'
            }}
          >
            {isChecking ? (
              <>
                <Spinner as="span" animation="border" size="sm" className="me-2" />
                Checking Eligibility...
              </>
            ) : (
              '🔍 Run Eligibility Check'
            )}
          </Button>
        </div>

        {/* Results Section */}
        <SmallHeading title="Eligibility Results" />
        
        {eligibilityData ? (
          <Alert 
            variant={eligibilityData.eligible ? 'success' : 'danger'}
            style={{ 
              borderRadius: '8px',
              marginBottom: '2rem',
              border: `1px solid ${eligibilityData.eligible ? '#86efac' : '#fca5a5'}`
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
              <div style={{ fontSize: '1.5rem' }}>
                {eligibilityData.eligible ? '✓' : '✗'}
              </div>
              <div style={{ flex: 1 }}>
                <h5 style={{ marginBottom: '0.5rem', fontWeight: '600' }}>
                  {eligibilityData.eligible ? 'Claim is Eligible' : 'Claim is Not Eligible'}
                </h5>
                <p style={{ marginBottom: '0.5rem', fontSize: '0.95rem' }}>
                  {eligibilityData.message}
                </p>
                {eligibilityData.evaluatedRuleIds && eligibilityData.evaluatedRuleIds.length > 0 && (
                  <div style={{ marginTop: '1rem' }}>
                    <p style={{ fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.5rem' }}>
                      Evaluated Rules ({eligibilityData.evaluatedRuleIds.length}):
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                      {eligibilityData.evaluatedRuleIds.map((ruleId, idx) => (
                        <span 
                          key={idx}
                          style={{
                            backgroundColor: '#f3f4f6',
                            color: '#374151',
                            padding: '0.25rem 0.75rem',
                            borderRadius: '4px',
                            fontSize: '0.75rem',
                            fontWeight: '500'
                          }}
                        >
                          {ruleId}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {eligibilityData.rejectedRuleName && (
                  <div style={{ marginTop: '0.75rem', padding: '0.75rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', borderRadius: '4px' }}>
                    <p style={{ fontSize: '0.85rem', color: '#7f1d1d', margin: 0 }}>
                      <strong>Failed Rule:</strong> {eligibilityData.rejectedRuleName}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </Alert>
        ) : (
          <div style={{ 
            padding: '2rem', 
            textAlign: 'center', 
            backgroundColor: '#fffbeb', 
            borderRadius: '8px',
            border: `1px dashed ${COLORS.warning}`,
            marginBottom: '2rem'
          }}>
            <p style={{ color: COLORS.textMuted, margin: 0 }}>
              Click "Run Eligibility Check" to validate the claim against policy rules
            </p>
          </div>
        )}

        {/* Manual Rule Confirmation */}
        <div style={{ backgroundColor: '#f9fafb', padding: '24px', borderRadius: '8px', border: `1px solid ${COLORS.border}`, marginBottom: '2rem' }}>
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
          {rulesForm.formState.errors.eligibilityCheck && (
            <small className="text-danger d-block mt-n2 mb-2">Required</small>
          )}

          <Form.Check 
            type="checkbox" 
            id="exclusion" 
            label="I have verified this claim does not fall under policy exclusions" 
            className="mb-3" 
            {...rulesForm.register('coverageCheck', { required: true })} 
          />
          {rulesForm.formState.errors.coverageCheck && (
            <small className="text-danger d-block mt-n2 mb-2">Required</small>
          )}

          <Form.Check 
            type="checkbox" 
            id="waiting-period" 
            label="Confirm no related claims for same incident exist" 
            {...rulesForm.register('waitingPeriodCheck', { required: true })} 
          />
          {rulesForm.formState.errors.waitingPeriodCheck && (
            <small className="text-danger d-block mt-n1">Required</small>
          )}
        </div>

        {/* Remarks Section */}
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

        {/* Action Buttons */}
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
            style={{ 
              backgroundColor: COLORS.primary, 
              border: 'none', 
              padding: '10px 32px', 
              fontWeight: '600', 
              borderRadius: '6px',
              cursor: 'pointer'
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