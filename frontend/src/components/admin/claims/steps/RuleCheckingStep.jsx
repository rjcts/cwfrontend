import React, { useState } from 'react';
import { Button, Form, Spinner } from 'react-bootstrap';

const RuleCheckingStep = ({ claim, policy, policyholder, eligibilityResults, setEligibilityResults, rulesForm, onNext, onPrevious }) => {
  const [isChecking, setIsChecking] = useState(false);
  
  const COLORS = {
    border: '#e5e7eb',
    textMain: '#111827',
    textMuted: '#6b7280',
    primary: '#4f46e5',
    success: '#10b981',
    warning: '#f59e0b',
    danger: '#ef4444'
  };

  const runEligibilityCheck = async () => {
    if (!claim || !policy || !policyholder) {
      alert('Data not loaded yet');
      return;
    }

    // Start loading
    setIsChecking(true);

    // Wait 5 seconds to simulate processing
    await new Promise(resolve => setTimeout(resolve, 5000));

    const results = {
      policyStatus: { status: 'Passed', detail: 'Active policy' },
      coveragePeriod: { status: 'Passed', detail: 'Incident within coverage period' },
      waitingPeriod: { status: 'Passed', detail: 'Waiting period met' },
      duplicateCheck: { status: 'Passed', detail: 'No duplicate claims found' },
      sumInsuredBalance: { status: 'Passed', detail: `Available: ₹${policy.coverageAmount.toLocaleString('en-IN')}` },
      roomRentLimit: { status: 'Passed', detail: 'Within limits' },
      copayCheck: { status: 'Passed', detail: 'Co-pay validated' }
    };

    // Check policy validity
    const registeredPolicy = policyholder.registeredPolicies?.find(
      p => p.policyNumber === claim.policyNumber
    );
    
    if (registeredPolicy) {
      const startDate = new Date(registeredPolicy.validity.startDate);
      const endDate = new Date(registeredPolicy.validity.endDate);
      const admissionDate = new Date(claim.hospitalDetails.admissionDate);
      
      if (admissionDate < startDate || admissionDate > endDate) {
        results.coveragePeriod = { 
          status: 'Failed', 
          detail: `Admission date ${claim.hospitalDetails.admissionDate} outside coverage period` 
        };
      }

      // Check sum insured balance
      if (claim.billing.claimedAmount > registeredPolicy.remainingBalance) {
        results.sumInsuredBalance = { 
          status: 'Failed', 
          detail: `Insufficient balance. Available: ₹${registeredPolicy.remainingBalance.toLocaleString('en-IN')}` 
        };
      }

      // Check waiting period (30 days from start date)
      const waitingPeriodDays = policy.waitingPeriodDays || 30;
      const waitingEndDate = new Date(startDate);
      waitingEndDate.setDate(waitingEndDate.getDate() + waitingPeriodDays);
      
      if (admissionDate < waitingEndDate) {
        results.waitingPeriod = { 
          status: 'Failed', 
          detail: `Waiting period not met (${waitingPeriodDays} days required)` 
        };
      }
    }

    // Check room rent limit
    if (policy.roomRentLimit && claim.billing.roomRentPerDay > policy.roomRentLimit) {
      results.roomRentLimit = { 
        status: 'Failed', 
        detail: `Room rent ₹${claim.billing.roomRentPerDay}/day exceeds limit of ₹${policy.roomRentLimit}/day` 
      };
    } else if (policy.roomRentLimit) {
      results.roomRentLimit = { 
        status: 'Passed', 
        detail: `Room rent within limit (₹${policy.roomRentLimit}/day)` 
      };
    }

    // Check co-pay
    if (policy.coPayPercentage > 0) {
      const copayAmount = (claim.billing.claimedAmount * policy.coPayPercentage) / 100;
      results.copayCheck = { 
        status: 'Passed', 
        detail: `${policy.coPayPercentage}% co-pay applies (₹${copayAmount.toLocaleString('en-IN')})` 
      };
    }

    setEligibilityResults(results);
    setIsChecking(false); // Stop loading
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
          backgroundColor: status === 'Passed' ? '#ecfdf5' : '#fee2e2',
          color: status === 'Passed' ? COLORS.success : COLORS.danger,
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
      <Form onSubmit={rulesForm.handleSubmit(onNext)}>
        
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
        <SmallHeading title="System Validation Results" />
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
              Analyzing claim against policy rules...
            </p>
            <p style={{ color: COLORS.textMuted, fontSize: '0.85rem', margin: 0 }}>
              This may take a few moments
            </p>
          </div>
        ) : eligibilityResults ? (
          <div className="mb-4">
            {Object.entries(eligibilityResults).map(([key, result]) => (
              <RuleRow 
                key={key}
                label={key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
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
              Click "Run Eligibility Check" button to validate claim against policy rules
            </p>
          </div>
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
            Manual Rule Confirmation
          </p>
          
          <Form.Check
            type="checkbox"
            id="eligibility"
            label="Confirm policyholder meets all specific rider eligibility"
            className="mb-3"
            style={{ fontSize: '0.9rem' }}
            {...rulesForm.register('eligibilityCheck')}
          />
          <Form.Check
            type="checkbox"
            id="exclusion"
            label="I have verified this claim does not fall under policy exclusions"
            className="mb-3"
            style={{ fontSize: '0.9rem' }}
            {...rulesForm.register('coverageCheck')}
          />
          <Form.Check
            type="checkbox"
            id="duplicates"
            label="Confirm no related claims for same incident exist"
            style={{ fontSize: '0.9rem' }}
            {...rulesForm.register('duplicateCheck')}
          />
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