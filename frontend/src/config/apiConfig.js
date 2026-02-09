/**
 * API Configuration File
 * This file centrally stores all API endpoints for JSON-server
 * Change API_BASE_URL to switch between development, staging, and production
 */

// Base URL - Change this based on your environment
// Use Vite's import.meta.env instead of process.env
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:9090";

/**
 * API Endpoints Configuration
 * All endpoints are organized by resource/feature for easy maintenance
 */
const API_ENDPOINTS = {
  // ============ AUTH ENDPOINTS ============
  AUTH: {
    LOGIN: `${API_BASE_URL}/user-api/auth/login`,
    USERS: () => `${API_BASE_URL}/user-api/users`,
  },

  // ============ USER ENDPOINTS ============
  USERS: {
    REGISTER: () => `${API_BASE_URL}/user-api/users`,
    GET_ALL: () => `${API_BASE_URL}/user-api/users`,
    GET_BY_ID: (id) => `${API_BASE_URL}/user-api/users/${id}`,
    GET_BY_USER_ID: (userId) => `${API_BASE_URL}/user-api/users/userId/${userId}`,
    UPDATE: (id) => `${API_BASE_URL}/user-api/users/${id}`,
    PATCH: (id) => `${API_BASE_URL}/user-api/users/${id}`,
    UPDATE_PASSWORD: (id) => `${API_BASE_URL}/user-api/users/${id}/update-password`,
  },

  // ============ POLICY ENDPOINTS ============
  POLICIES: {
    GET_ALL: () => `${API_BASE_URL}/policy-api/policies`,
    GET_BY_ID: (id) => `${API_BASE_URL}/policy-api/policies/${id}`,
    GET_BY_NUMBER: (policyNumber) => `${API_BASE_URL}/policy-api/policies/number/${policyNumber}`,
    CREATE: () => `${API_BASE_URL}/policy-api/policies`,
    UPDATE: (id) => `${API_BASE_URL}/policy-api/policies/${id}`,
    DELETE: (id) => `${API_BASE_URL}/policy-api/policies/${id}`,
  },

  // ============ INSURED MEMBERS ENDPOINTS ============
  INSURED_MEMBERS: {
    GET_BY_ID: (id) => `${API_BASE_URL}/user-api/insured-members/${id}`,
  },

  // ============ CLAIM ENDPOINTS ============
  CLAIMS: {
    GET_ALL: () => `${API_BASE_URL}/claim-api/claims`,
    GET_BY_ID: (claimId) => `${API_BASE_URL}/claim-api/claims/claim-id/${claimId}`,
    GET_BY_CLAIM_ID: (claimId) => `${API_BASE_URL}/claim-api/claims/claim-id/${claimId}`,
    GET_BY_QUERY: (query) => `${API_BASE_URL}/claim-api/claims?${query}`,
    CREATE: () => `${API_BASE_URL}/claim-api/claims`,
    UPDATE: (id) => `${API_BASE_URL}/claim-api/claims/${id}`,
    DELETE: (id) => `${API_BASE_URL}/claim-api/claims/${id}`,
    POLICYHOLDER: (policyholderId) => `${API_BASE_URL}/claim-api/claims/policyholder/${policyholderId}`,
    CHECK_ELIGIBILITY: (claimId) => `${API_BASE_URL}/claim-api/claims/${claimId}/eligibility`,
    APPROVE: (claimId) => `${API_BASE_URL}/claim-api/claims/${claimId}/approve`,
    REJECT: (claimId) => `${API_BASE_URL}/claim-api/claims/${claimId}/reject`,
  },

  // ============ TRANSACTION ENDPOINTS ============
  TRANSACTIONS: {
    GET_ALL: () => `${API_BASE_URL}/transaction-api/transactions`,
    GET_BY_ID: (id) => `${API_BASE_URL}/transaction-api/transactions/${id}`,
    GET_BY_TRANSACTION_ID: (transactionId) => `${API_BASE_URL}/transaction-api/transactions/transaction-id/${transactionId}`,
    CREATE: () => `${API_BASE_URL}/transaction-api/transactions`,
    UPDATE: (id) => `${API_BASE_URL}/transaction-api/transactions/${id}`,
    DELETE: (id) => `${API_BASE_URL}/transaction-api/transactions/${id}`,
    POLICYHOLDER: (id) => `${API_BASE_URL}/transaction-api/transactions/policyholder/${id}`,
    APPROVE: (id) => `${API_BASE_URL}/transaction-api/transactions/admin/${id}/approve`,
    REJECT: (id) => `${API_BASE_URL}/transaction-api/transactions/admin/${id}/reject`,
  },

  // ============ FRAUD ENDPOINTS ============
  FRAUDS: {
    GET_ALL: () => `${API_BASE_URL}/fraud-api/frauds`,
    GET_BY_ID: (fraudId) => `${API_BASE_URL}/fraud-api/frauds/${fraudId}`,
    GET_BY_USER_ID: (userId) => `${API_BASE_URL}/fraud-api/frauds/user/${userId}`,
    CONFIRM: (fraudId) => `${API_BASE_URL}/fraud-api/frauds/${fraudId}/confirm`,
    REJECT: (fraudId) => `${API_BASE_URL}/fraud-api/frauds/${fraudId}/reject`,
    CREATE: () => `${API_BASE_URL}/fraud-api/frauds`,
  },

  // ============ RULES ENDPOINTS ============
  RULES: {
    GET_ALL: () => `${API_BASE_URL}/rule-api/rules`,
    GET_BY_ID: (ruleId) => `${API_BASE_URL}/rule-api/rules/${ruleId}`,
    CREATE: () => `${API_BASE_URL}/rule-api/rules`,
    UPDATE: (id) => `${API_BASE_URL}/rule-api/rules/${id}`,
    DELETE: (id) => `${API_BASE_URL}/rule-api/rules/${id}`,
  },
};

export default API_ENDPOINTS;
