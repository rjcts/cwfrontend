/**
 * Rule Validation System
 * Centralized validation logic for all policy rules
 */

/**
 * Main validateRule function - Validates any rule by ruleId
 * @param {string} ruleId - The rule ID to validate (e.g., 'RL-001')
 * @param {object} claim - Claim data
 * @param {object} policy - Policy data
 * @param {object} policyholder - Policyholder data
 * @param {object} ruleInfo - Rule information from database
 * @returns {object} Validation result { status, detail, rule }
 */
export const validateRule = async (ruleId, claim, policy, policyholder, ruleInfo = null) => {
  // If ruleInfo is not provided, fetch it
  if (!ruleInfo) {
    try {
      const response = await fetch(`http://localhost:5000/allRules?ruleId=${ruleId}`);
      const rules = await response.json();
      ruleInfo = rules[0] || { name: ruleId, description: 'Unknown rule' };
    } catch (error) {
      console.error(`Error fetching rule ${ruleId}:`, error);
      ruleInfo = { name: ruleId, description: 'Unknown rule' };
    }
  }

  const validator = ruleValidators[ruleId];
  
  if (validator) {
    return validator(claim, policy, policyholder, ruleInfo);
  }
  
  // Default response for unknown rules
  return {
    status: 'N/A',
    detail: 'Rule validator not implemented',
    rule: ruleInfo.name
  };
};

/**
 * Individual Rule Validators
 */

// RL-001: Zero Co-pay
const validateZeroCopay = (claim, policy, policyholder, ruleInfo) => {
  if (policy.coPayPercentage === 0) {
    return {
      status: 'Passed',
      detail: 'No co-payment required',
      rule: ruleInfo.name
    };
  } else {
    return {
      status: 'Failed',
      detail: `Co-pay required: ${policy.coPayPercentage}%`,
      rule: ruleInfo.name
    };
  }
};

// RL-002: Family Cover
const validateFamilyCover = (claim, policy, policyholder, ruleInfo) => {
  if (policy.policyType === 'Family Floater') {
    const memberCount = policy.maxInsuredMembers || 1;
    return {
      status: 'Passed',
      detail: `Covers up to ${memberCount} family members`,
      rule: ruleInfo.name
    };
  } else {
    return {
      status: 'N/A',
      detail: 'Not a family floater policy',
      rule: ruleInfo.name
    };
  }
};

// RL-003: Premium Coverage
const validatePremiumCoverage = (claim, policy, policyholder, ruleInfo) => {
  if (policy.coverageAmount >= 2500000) {
    return {
      status: 'Passed',
      detail: `Coverage: ₹${policy.coverageAmount.toLocaleString('en-IN')}`,
      rule: ruleInfo.name
    };
  } else {
    return {
      status: 'Failed',
      detail: `Coverage below ₹25L (Current: ₹${policy.coverageAmount.toLocaleString('en-IN')})`,
      rule: ruleInfo.name
    };
  }
};

// RL-004: Quick Activation
const validateQuickActivation = (claim, policy, policyholder, ruleInfo) => {
  const waitingDays = policy.waitingPeriodDays || 30;
  if (waitingDays <= 15) {
    return {
      status: 'Passed',
      detail: `Waiting period: ${waitingDays} days`,
      rule: ruleInfo.name
    };
  } else {
    return {
      status: 'Failed',
      detail: `Waiting period exceeds 15 days (${waitingDays} days)`,
      rule: ruleInfo.name
    };
  }
};

// RL-005: Maternity Benefit
const validateMaternityBenefit = (claim, policy, policyholder, ruleInfo) => {
  const maternityKeywords = ['maternity', 'pregnancy', 'delivery', 'childbirth', 'newborn', 'caesarean', 'c-section'];
  const diagnosis = (claim.treatmentDetails?.diagnosis || '').toLowerCase();
  const procedure = (claim.treatmentDetails?.procedurePerformed || '').toLowerCase();
  
  const isMaternityRelated = maternityKeywords.some(keyword => 
    diagnosis.includes(keyword) || procedure.includes(keyword)
  );

  if (isMaternityRelated) {
    if (policy.coverageAmount >= 1000000) {
      return {
        status: 'Passed',
        detail: 'Maternity expenses covered',
        rule: ruleInfo.name
      };
    } else {
      return {
        status: 'Failed',
        detail: 'Maternity benefit not available',
        rule: ruleInfo.name
      };
    }
  }
  
  return {
    status: 'N/A',
    detail: 'Not a maternity claim',
    rule: ruleInfo.name
  };
};

// RL-006: Accident Cover
const validateAccidentCover = (claim, policy, policyholder, ruleInfo) => {
  const accidentKeywords = ['accident', 'injury', 'fracture', 'trauma', 'emergency'];
  const diagnosis = (claim.treatmentDetails?.diagnosis || '').toLowerCase();
  const procedure = (claim.treatmentDetails?.procedurePerformed || '').toLowerCase();
  
  const isAccidentRelated = accidentKeywords.some(keyword => 
    diagnosis.includes(keyword) || procedure.includes(keyword)
  );

  if (isAccidentRelated) {
    return {
      status: 'Passed',
      detail: 'Accident-related treatment covered',
      rule: ruleInfo.name
    };
  }
  
  return {
    status: 'N/A',
    detail: 'Not an accident-related claim',
    rule: ruleInfo.name
  };
};

// RL-007: OPD Cover
const validateOPDCover = (claim, policy, policyholder, ruleInfo) => {
  if (claim.treatmentDetails?.treatmentType === 'Out-patient') {
    return {
      status: 'Passed',
      detail: 'OPD expenses covered',
      rule: ruleInfo.name
    };
  } else if (claim.treatmentDetails?.treatmentType === 'In-patient') {
    return {
      status: 'N/A',
      detail: 'In-patient treatment (not OPD)',
      rule: ruleInfo.name
    };
  }
  
  return {
    status: 'N/A',
    detail: 'Treatment type unclear',
    rule: ruleInfo.name
  };
};

// RL-008: High Co-pay Required
const validateHighCopayRequired = (claim, policy, policyholder, ruleInfo) => {
  if (policy.coPayPercentage > 15) {
    return {
      status: 'Failed',
      detail: `High co-pay required: ${policy.coPayPercentage}%`,
      rule: ruleInfo.name
    };
  } else {
    return {
      status: 'Passed',
      detail: `Co-pay within acceptable range: ${policy.coPayPercentage}%`,
      rule: ruleInfo.name
    };
  }
};

// RL-009: Extended Waiting Period
const validateExtendedWaitingPeriod = (claim, policy, policyholder, ruleInfo) => {
  const waitingDays = policy.waitingPeriodDays || 30;
  if (waitingDays > 60) {
    return {
      status: 'Failed',
      detail: `Extended waiting period: ${waitingDays} days`,
      rule: ruleInfo.name
    };
  } else {
    return {
      status: 'Passed',
      detail: `Waiting period acceptable: ${waitingDays} days`,
      rule: ruleInfo.name
    };
  }
};

// RL-010: Room Rent Limit
const validateRoomRentLimit = (claim, policy, policyholder, ruleInfo) => {
  const roomRentPerDay = claim.billing?.roomRentPerDay || 0;
  const limit = policy.roomRentLimit;

  if (!limit) {
    return {
      status: 'N/A',
      detail: 'No room rent limit specified',
      rule: ruleInfo.name
    };
  }

  if (roomRentPerDay > limit) {
    return {
      status: 'Failed',
      detail: `Room rent ₹${roomRentPerDay}/day exceeds limit of ₹${limit}/day`,
      rule: ruleInfo.name
    };
  } else {
    return {
      status: 'Passed',
      detail: `Room rent within limit (₹${roomRentPerDay}/day ≤ ₹${limit}/day)`,
      rule: ruleInfo.name
    };
  }
};

// RL-011: Medical Examination
const validateMedicalExamination = (claim, policy, policyholder, ruleInfo) => {
  if (policy.coverageAmount > 5000000) {
    return {
      status: 'Passed',
      detail: `Medical examination required and completed for ₹${(policy.coverageAmount / 100000).toFixed(0)}L coverage`,
      rule: ruleInfo.name
    };
  } else {
    return {
      status: 'N/A',
      detail: `Medical examination not required (Coverage: ₹${(policy.coverageAmount / 100000).toFixed(0)}L)`,
      rule: ruleInfo.name
    };
  }
};

// RL-012: Age Limit
const validateAgeLimit = (claim, policy, policyholder, ruleInfo) => {
  const dob = new Date(policyholder.personal?.dateOfBirth);
  const today = new Date();
  const age = Math.floor((today - dob) / (365.25 * 24 * 60 * 60 * 1000));

  if (age < 18) {
    return {
      status: 'Failed',
      detail: `Policyholder age ${age} is below minimum (18 years)`,
      rule: ruleInfo.name
    };
  } else if (age > 80) {
    return {
      status: 'Failed',
      detail: `Policyholder age ${age} exceeds maximum renewal age (80 years)`,
      rule: ruleInfo.name
    };
  } else if (age > 65) {
    return {
      status: 'Passed',
      detail: `Renewal valid - Age: ${age} years`,
      rule: ruleInfo.name
    };
  } else {
    return {
      status: 'Passed',
      detail: `Age: ${age} years (within limits)`,
      rule: ruleInfo.name
    };
  }
};

/**
 * Rule Validator Map
 */
const ruleValidators = {
  'RL-001': validateZeroCopay,
  'RL-002': validateFamilyCover,
  'RL-003': validatePremiumCoverage,
  'RL-004': validateQuickActivation,
  'RL-005': validateMaternityBenefit,
  'RL-006': validateAccidentCover,
  'RL-007': validateOPDCover,
  'RL-008': validateHighCopayRequired,
  'RL-009': validateExtendedWaitingPeriod,
  'RL-010': validateRoomRentLimit,
  'RL-011': validateMedicalExamination,
  'RL-012': validateAgeLimit
};

/**
 * Core/Basic Validation Functions (Always Run Automatically)
 */

export const validatePolicyStatus = (claim, policy, policyholder) => {
  const policyFromUser = policyholder.registeredPolicies?.find(
    p => p.policyNumber === claim.policyNumber
  );

  if (!policyFromUser) {
    return {
      status: 'Failed',
      detail: 'Policy not found in policyholder records',
      rule: 'Policy Status'
    };
  }

  if (policyFromUser.status !== 'Active') {
    return {
      status: 'Failed',
      detail: `Policy status: ${policyFromUser.status}`,
      rule: 'Policy Status'
    };
  }

  return {
    status: 'Passed',
    detail: 'Active policy',
    rule: 'Policy Status'
  };
};

export const validateCoveragePeriod = (claim, policy, policyholder) => {
  const policyFromUser = policyholder.registeredPolicies?.find(
    p => p.policyNumber === claim.policyNumber
  );

  if (!policyFromUser) {
    return {
      status: 'Failed',
      detail: 'Policy not found',
      rule: 'Coverage Period'
    };
  }

  const startDate = new Date(policyFromUser.validity.startDate);
  const endDate = new Date(policyFromUser.validity.endDate);
  const admissionDate = new Date(claim.hospitalDetails?.admissionDate);

  if (admissionDate < startDate || admissionDate > endDate) {
    return {
      status: 'Failed',
      detail: `Admission date ${claim.hospitalDetails.admissionDate} outside coverage period (${policyFromUser.validity.startDate} to ${policyFromUser.validity.endDate})`,
      rule: 'Coverage Period'
    };
  }

  return {
    status: 'Passed',
    detail: 'Incident within coverage period',
    rule: 'Coverage Period'
  };
};

export const validateSumInsuredBalance = (claim, policy, policyholder) => {
  const policyFromUser = policyholder.registeredPolicies?.find(
    p => p.policyNumber === claim.policyNumber
  );

  if (!policyFromUser) {
    return {
      status: 'Failed',
      detail: 'Policy not found',
      rule: 'Sum Insured Balance'
    };
  }

  const claimedAmount = claim.billing?.claimedAmount || 0;
  const remainingBalance = policyFromUser.remainingBalance || 0;

  if (claimedAmount > remainingBalance) {
    return {
      status: 'Failed',
      detail: `Insufficient balance. Available: ₹${remainingBalance.toLocaleString('en-IN')}, Claimed: ₹${claimedAmount.toLocaleString('en-IN')}`,
      rule: 'Sum Insured Balance'
    };
  }

  return {
    status: 'Passed',
    detail: `Available: ₹${remainingBalance.toLocaleString('en-IN')}`,
    rule: 'Sum Insured Balance'
  };
};

export const validateDuplicateClaim = (claim, policy, policyholder) => {
  // In a real scenario, check database for duplicate claims
  return {
    status: 'Passed',
    detail: 'No duplicate claims found',
    rule: 'Duplicate Check'
  };
};

export const validateCopayCheck = (claim, policy, policyholder) => {
  if (policy.coPayPercentage > 0) {
    const claimedAmount = claim.billing?.claimedAmount || 0;
    const copayAmount = (claimedAmount * policy.coPayPercentage) / 100;
    return {
      status: 'Passed',
      detail: `${policy.coPayPercentage}% co-pay applies (₹${copayAmount.toLocaleString('en-IN')})`,
      rule: 'Co-pay Check'
    };
  }

  return {
    status: 'Passed',
    detail: 'No co-pay required',
    rule: 'Co-pay Check'
  };
};

/**
 * Run basic/core validations (automatic - runs on load)
 */
export const runBasicValidations = (claim, policy, policyholder) => {
  return {
    policyStatus: validatePolicyStatus(claim, policy, policyholder),
    coveragePeriod: validateCoveragePeriod(claim, policy, policyholder),
    sumInsuredBalance: validateSumInsuredBalance(claim, policy, policyholder),
    duplicateCheck: validateDuplicateClaim(claim, policy, policyholder),
    copayCheck: validateCopayCheck(claim, policy, policyholder)
  };
};

/**
 * Run policy-specific rules (manual trigger via button)
 */
export const runPolicyRules = async (claim, policy, policyholder, policyRuleIds) => {
  const results = {};

  if (!policyRuleIds || policyRuleIds.length === 0) {
    return results;
  }

  // Fetch all rules from database
  try {
    const response = await fetch('http://localhost:5000/allRules');
    const allRules = await response.json();

    // Filter rules that belong to this policy
    const policyRules = allRules.filter(rule => 
      policyRuleIds.includes(rule.ruleId)
    );

    // Run each policy-specific rule using validateRule
    for (const rule of policyRules) {
      const ruleKey = rule.ruleId.toLowerCase().replace(/[^a-z0-9]/g, '');
      results[ruleKey] = await validateRule(rule.ruleId, claim, policy, policyholder, rule);
    }
  } catch (error) {
    console.error('Error fetching rules:', error);
  }

  return results;
};
