import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Spinner, Alert, Button } from 'react-bootstrap';
import "bootstrap-icons/font/bootstrap-icons.css";
import API_ENDPOINTS from '../../../config/apiConfig';
 
const TransactionOverview = () => {
  const { transactionId } = useParams();
  const navigate = useNavigate();
  
  const [transaction, setTransaction] = useState(null);
  const [claim, setClaim] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTransactionData = async () => {
      setLoading(true);
      setError(null);
      setTransaction(null);
      setClaim(null);
      setUser(null);

      try {
  const transactionPayload = await fetchJsonSafe(API_ENDPOINTS.TRANSACTIONS.GET_BY_TRANSACTION_ID(transactionId));

        if (!transactionPayload?.success || !transactionPayload?.data) {
          throw new Error(transactionPayload?.message || 'Transaction not found');
        }

        const txn = transactionPayload.data;
        setTransaction(txn);

        if (txn.claimId) {
          try {
            const resolvedClaim = await fetchClaimDetails(txn.claimId);
            if (resolvedClaim) {
              setClaim(resolvedClaim);
            }
          } catch (claimError) {
            console.warn('Claim lookup failed, falling back to limited transaction view', claimError);
          }
        }

        if (txn.policyholderId) {
          const userPayload = await fetchJsonSafe(API_ENDPOINTS.USERS.GET_BY_ID(txn.policyholderId));
          const resolvedUser =
            userPayload?.success && userPayload?.data
              ? userPayload.data
              : Array.isArray(userPayload)
                ? userPayload[0]
                : userPayload;
          if (resolvedUser) {
            setUser(resolvedUser);
          }
        }
      } catch (err) {
        console.error('Error fetching transaction data:', err);
        setError(err instanceof Error ? err.message : 'Failed to load transaction data');
      } finally {
        setLoading(false);
      }
    };

    if (transactionId) {
      fetchTransactionData();
    } else {
      setLoading(false);
    }
  }, [transactionId]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const getFullName = (nameObj) => {
    if (!nameObj) return 'N/A';
    if (typeof nameObj === 'string') return nameObj;
    const { firstName, middleName, lastName } = nameObj;
    return `${firstName || ''} ${middleName || ''} ${lastName || ''}`.trim();
  };

  const maskAccountNumber = (accountNumber) => {
    if (!accountNumber) return 'N/A';
    const str = String(accountNumber);
    if (str.length <= 4) return str;
    return '****' + str.slice(-4);
  };

  const humanizeEnumValue = (value) => {
    if (!value) return 'N/A';
    return String(value)
      .toLowerCase()
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const formatFileSize = (bytes) => {
    if (typeof bytes !== 'number' || Number.isNaN(bytes)) return 'N/A';
    if (bytes < 1024) return `${bytes} B`;
    const units = ['KB', 'MB', 'GB', 'TB'];
    let size = bytes;
    let index = -1;
    while (size >= 1024 && index < units.length - 1) {
      size /= 1024;
      index += 1;
    }
    return `${size.toFixed(index === -1 ? 0 : 1)} ${units[Math.max(0, index)]}`;
  };

  const handleDownload = () => {
    window.print();
  };

  const fetchJsonSafe = async (url) => {
    const response = await fetch(url);
    if (!response.ok) {
      const messageFragment = await response.text();
      const detail = messageFragment ? ` - ${messageFragment}` : '';
      throw new Error(`Request failed (${response.status} ${response.statusText})${detail}`);
    }
    const text = await response.text();
    if (!text) {
      throw new Error('Server returned an empty response.');
    }
    try {
      return JSON.parse(text);
    } catch {
      throw new Error('Unexpected server response format.');
    }
  };

  const normalizeClaimPayload = (payload, claimIdentifier) => {
    if (!payload) return null;
    if (payload.success && payload.data) return payload.data;
    if (Array.isArray(payload) && payload.length) {
      if (!claimIdentifier) return payload[0];
      const claimKey = String(claimIdentifier);
      const match = payload.find((item) => {
        const itemClaimId = item?.claimId ?? item?.id;
        return itemClaimId && String(itemClaimId) === claimKey;
      });
      return match || payload[0];
    }
    if (payload.claimId || payload.id) return payload;
    return null;
  };

  const fetchClaimDetails = async (claimId) => {
    if (!claimId) return null;
    const endpoints = [
      API_ENDPOINTS.CLAIMS.GET_BY_CLAIM_ID(claimId),
      API_ENDPOINTS.CLAIMS.GET_BY_ID(claimId),
    ];
    let lastError = null;
    for (const endpoint of endpoints) {
      try {
        const payload = await fetchJsonSafe(endpoint);
        const normalized = normalizeClaimPayload(payload, claimId);
        if (normalized) return normalized;
      } catch (err) {
        lastError = err;
      }
    }
    if (lastError) throw lastError;
    return null;
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3" style={{ color: '#666' }}>Loading transaction details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-5" style={{ maxWidth: '900px' }}>
        <Alert variant="danger" style={{ border: '1px solid #f5c2c7', borderRadius: '8px' }}>
          <Alert.Heading>Error</Alert.Heading>
          <p>{error}</p>
          <Button 
            variant="outline-danger" 
            onClick={() => navigate('/policyholder?tab=transactions')}
            style={{ fontSize: '0.9rem' }}
          >
            Back to Transactions
          </Button>
        </Alert>
      </div>
    );
  }

  if (!transaction) {
    return (
      <div className="container py-5">
        <Alert variant="warning">
          <p>Transaction not found</p>
        </Alert>
      </div>
    );
  }

  const normalizedStatus = (transaction.status || '').toLowerCase();
  const payoutInfo = transaction.payoutDetails || user?.payoutDetails || {};
  const hasPayoutInfo = Boolean(
    payoutInfo.bankName ||
      payoutInfo.accountNumber ||
      payoutInfo.accountHolderName ||
      payoutInfo.ifscCode ||
      payoutInfo.branchName
  );

  const getStatusChecks = (payoutDetails = {}) => {
    const defaultMethod = 'Bank Transfer';

    if (normalizedStatus === 'success') {
      return [
        { label: 'Transaction Status', detail: 'Payment processed successfully' },
        { label: 'Payment Method', detail: `${payoutDetails.transferMethod || defaultMethod} initiated` },
        { label: 'Bank Destination', detail: `${payoutDetails.bankName || 'N/A'}` },
        { label: 'Processing Date', detail: formatDate(transaction.processedDate) }
      ];
    }

    if (normalizedStatus === 'pending') {
      return [
        { label: 'Processing Status', detail: 'Payment is in queue for processing' },
        { label: 'Expected Method', detail: `${payoutDetails.transferMethod || defaultMethod}` },
        { label: 'Destination Bank', detail: `${payoutDetails.bankName || 'N/A'}` },
        { label: 'Initiated On', detail: formatDate(transaction.createdAt) }
      ];
    }

    return [
      { label: 'Rejection Status', detail: transaction.failureReason || 'Payment could not be processed' },
      { label: 'Attempted Method', detail: `${payoutDetails.transferMethod || defaultMethod}` },
      { label: 'Failed On', detail: formatDate(transaction.updatedAt) },
      { label: 'Error Code', detail: transaction.errorCode || 'N/A' }
    ];
  };

  const eligibilityChecks = getStatusChecks(payoutInfo);
  const statusLabel = transaction.status?.toUpperCase() || 'UNKNOWN';
  const claimHospitalDetails = claim?.hospitalDetails || {};
  const claimTreatmentDetails = claim?.treatmentDetails || {};
  const claimBillingDetails = claim?.billing || {};
  const attachedDocuments = Array.isArray(claim?.attachedDocuments) ? claim.attachedDocuments : [];
  const claimTotalBillLabel = formatCurrency(claimBillingDetails.totalBillAmount ?? 0);
  const claimClaimedAmountLabel = formatCurrency(claimBillingDetails.claimedAmount ?? 0);
  const claimApprovedAmountLabel =
    typeof claimBillingDetails.approvedAmount === 'number'
      ? formatCurrency(claimBillingDetails.approvedAmount)
      : 'Pending';
  const claimRoomRentLabel =
    typeof claimBillingDetails.roomRentPerDay === 'number'
      ? formatCurrency(claimBillingDetails.roomRentPerDay)
      : 'N/A';
  const billingTransactionRef = claimBillingDetails.transactionId || 'Not issued';
  const payeeName = user ? getFullName(user.personal) : 'N/A';
  const policyholderIdLabel = user?.userId || 'N/A';
  const claimIdDisplay = claim?.claimId || claim?.id || 'N/A';
 
  return (
    <div className="container py-5">
      <div className="mx-auto bg-white p-4 p-md-5 rounded-4 shadow-sm border" style={{ maxWidth: '900px' }}>
       
        {/* Brand */}
        <div className="text-center mb-3">
          <h1 className="display-6 mb-0">
            <span className="fw-semibold text-success">Claim</span>
            <span className="fw-normal text-dark">Wise</span>
          </h1>
        </div>
 
        <div className="text-center mb-4 border-bottom pb-3">
          <h2 className="h6 text-uppercase fw-bold text-secondary mb-1" style={{ letterSpacing: '2px' }}>
            {normalizedStatus === 'success'
              ? 'Payment Settlement'
              : normalizedStatus === 'pending'
                ? 'Payment Processing'
                : 'Payment Notice'}
          </h2>
          <p className="small text-muted mb-0">Automated Claims Processing System</p>
        </div>
 
        {/* Payment Summary Section */}
        <section className="mb-4">
          <div className="small fw-bold text-uppercase text-secondary mb-2" style={{ letterSpacing: '0.6px' }}>
            Payment Summary
          </div>
          <div className="d-flex justify-content-between align-items-center bg-light p-4 rounded-3 border">
            <div>
              {/* <span className="d-block small text-muted text-uppercase">Payee</span> */}
              <span className="fw-bold d-block text-dark">{payeeName}</span>
              <span className="small text-secondary">Policyholder ID: {policyholderIdLabel}</span>
            </div>
            <div className="text-end">
              {/* <span className="d-block small text-muted text-uppercase">Claim ID</span> */}
              {/* <span className="fw-semibold small">{claimIdDisplay}</span> */}
              <span className="d-block small text-muted mt-2">Settlement Date</span>
              <span className="fw-semibold small">{formatDate(transaction.processedDate)}</span>
            </div>
          </div>
        </section>
 
        {/* Transaction Records */}
        <section className="mb-4 pt-3 border-top">
          <div className="small fw-bold text-uppercase text-secondary mb-3" style={{ letterSpacing: '0.6px' }}>
            Transaction Records
          </div>
          <div className="row g-3">
            <div className="col-6 col-md-4">
              <span className="d-block small text-muted">Transaction ID</span>
              <span className="fw-semibold small text-truncate d-block">{transaction.transactionId}</span>
            </div>
            <div className="col-6 col-md-4">
              <span className="d-block small text-muted">UTR Number</span>
              <span className="fw-semibold small">{transaction.utrNumber || 'Pending'}</span>
            </div>
            <div className="col-6 col-md-4">
              <span className="d-block small text-muted">Transaction Status</span>
              <span className={`fw-bold small ${
                normalizedStatus === 'success' ? 'text-success' : 
                normalizedStatus === 'pending' ? 'text-warning' : 
                'text-danger'
              }`}>
                {statusLabel}
              </span>
            </div>
            <div className="col-12">
              <span className="d-block small text-muted">Summary</span>
              <span className="fw-semibold small d-block">
                {normalizedStatus === 'success'
                  ? 'Claim approved and funds transferred successfully.'
                  : normalizedStatus === 'pending'
                    ? 'Payment is being processed and will be credited soon.'
                    : `Payment rejected. ${transaction.failureReason || 'Please contact support.'}`
                }
              </span>
            </div>
          </div>
        </section>
 
        {/* Payment Details */}
        <section className="mb-4 pt-3 border-top">
          <div className="small fw-bold text-uppercase text-secondary mb-3" style={{ letterSpacing: '0.6px' }}>
            {normalizedStatus === 'success' ? 'Payment Confirmation' : 'Payment Status'}
          </div>
          <div className="bg-light p-3 rounded-3 border">
            {eligibilityChecks.map((item, index) => (
              <div
                key={index}
                className={`d-flex align-items-start ${index === eligibilityChecks.length - 1 ? 'mb-0' : 'mb-3'}`}
              >
                <div
                  className={`me-3 text-white rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 ${
                    normalizedStatus === 'success' ? 'bg-success' : 
                    normalizedStatus === 'pending' ? 'bg-warning' : 
                    'bg-danger'
                  }`}
                  style={{ width: '28px', height: '28px', marginTop: '2px' }}
                >
                  <i className={`bi ${
                    normalizedStatus === 'success' ? 'bi-check-lg' : 
                    normalizedStatus === 'pending' ? 'bi-clock' : 
                    'bi-x-lg'
                  }`} style={{ fontSize: '1.05rem' }}></i>
                </div>
                <div className="flex-grow-1">
                  <span className="small text-dark">
                    <strong>{item.label}:</strong> {item.detail}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
 
        {/* Bank Destination */}
        {hasPayoutInfo && normalizedStatus === 'success' && (
          <section className="mb-4 p-3 rounded-3 border" style={{ backgroundColor: '#f5fbff' }}>
            <div className="small fw-bold text-uppercase text-secondary mb-2" style={{ letterSpacing: '0.6px' }}>
              Bank Destination
            </div>
            <div className="small text-dark">
              <div className="row g-2">
                <div className="col-12 col-md-4">
                  <span className="d-block small text-muted">Bank Name</span>
                  <span className="fw-semibold small">{payoutInfo.bankName || 'N/A'}</span>
                </div>
                <div className="col-12 col-md-4">
                  <span className="d-block small text-muted">Branch</span>
                  <span className="fw-semibold small">{payoutInfo.branchName || 'N/A'}</span>
                </div>
                <div className="col-6 col-md-4">
                  <span className="d-block small text-muted">Account Number</span>
                  <span className="fw-semibold small">{maskAccountNumber(payoutInfo.accountNumber)}</span>
                </div>
                <div className="col-6 col-md-4">
                  <span className="d-block small text-muted">IFSC Code</span>
                  <span className="fw-semibold small">{payoutInfo.ifscCode || 'N/A'}</span>
                </div>
                <div className="col-12">
                  <span className="d-block small text-muted">Account Holder</span>
                  <span className="fw-semibold small">{payoutInfo.accountHolderName || 'N/A'}</span>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Pending Transaction Notice */}
        {normalizedStatus === 'pending' && (
          <section className="mb-4 p-3 rounded-3 border" style={{ backgroundColor: '#fff8e1' }}>
            <div className="small fw-bold text-uppercase text-secondary mb-2" style={{ letterSpacing: '0.6px' }}>
              <i className="bi bi-clock me-2"></i>Processing Information
            </div>
            <div className="small text-dark">
              <p className="mb-2 fw-semibold">Your payment is currently being processed.</p>
              <ul className="small mb-2">
                <li>Expected processing time: 3-5 business days</li>
                <li>Funds will be credited to: {payoutInfo.bankName || 'registered bank account'}</li>
                <li>You will receive an email notification once the payment is completed</li>
                <li>Transaction tracking: Check status updates in your transaction history</li>
              </ul>
              {hasPayoutInfo && (
                <div className="mt-3 pt-2 border-top">
                  <span className="d-block small text-muted mb-1">Destination Account</span>
                  <span className="fw-semibold small">
                    {payoutInfo.bankName || 'N/A'} - {maskAccountNumber(payoutInfo.accountNumber)}
                  </span>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Rejection Notice */}
        {normalizedStatus === 'rejected' && (
          <section className="mb-4 p-3 rounded-3 border border-danger" style={{ backgroundColor: '#ffebee' }}>
            <div className="small fw-bold text-uppercase text-danger mb-2" style={{ letterSpacing: '0.6px' }}>
              <i className="bi bi-exclamation-triangle me-2"></i>Payment Rejection Details
            </div>
            <div className="small text-dark">
              <div className="mb-3">
                <span className="d-block small text-muted mb-1">Rejection Reason</span>
                <span className="fw-semibold small d-block text-danger">
                  {transaction.failureReason || "Payment could not be processed due to technical issues"}
                </span>
              </div>
              {transaction.rejectionDetails && (
                <div className="mb-3">
                  <span className="d-block small text-muted mb-1">Additional Information</span>
                  <span className="small">{transaction.rejectionDetails}</span>
                </div>
              )}
              <div className="small fw-bold text-uppercase text-secondary mb-2 mt-3" style={{ letterSpacing: '0.6px' }}>
                Next Steps
              </div>
              <ul className="small mb-0">
                <li>Verify your bank account details in Profile → Payout Settings</li>
                <li>Ensure the account is active and capable of receiving funds</li>
                <li>Contact support if you need assistance: support@claimwise.com</li>
                <li>A retry will be initiated automatically within 24-48 hours if eligible</li>
                <li>Reference Transaction ID: <strong>{transaction.transactionId}</strong> when contacting support</li>
              </ul>
              {hasPayoutInfo && (
                <div className="mt-3 pt-2 border-top">
                  <span className="d-block small text-muted mb-1">Failed Destination</span>
                  <span className="fw-semibold small">
                    {payoutInfo.bankName || 'N/A'} - {maskAccountNumber(payoutInfo.accountNumber)}
                  </span>
                </div>
              )}
            </div>
          </section>
        )}
 
        {/* Claim Context */}
        {claim && (
          <section className="mb-4 pt-3 border-top">
            <div className="small fw-bold text-uppercase text-secondary mb-3" style={{ letterSpacing: '0.6px' }}>
              Claim Context
            </div>
            <div className="row g-3">
              <div className="col-12 col-md-6">
                <span className="d-block small text-muted">Hospital</span>
                <span className="fw-semibold small">{claimHospitalDetails.name || 'N/A'}</span>
              </div>
              <div className="col-12 col-md-6">
                <span className="d-block small text-muted">City</span>
                <span className="fw-semibold small">{claimHospitalDetails.city || 'N/A'}</span>
              </div>
              <div className="col-12 col-md-6">
                <span className="d-block small text-muted">Doctor</span>
                <span className="fw-semibold small">{claimHospitalDetails.doctorName || 'N/A'}</span>
              </div>
              <div className="col-12 col-md-6">
                <span className="d-block small text-muted">Patient Name</span>
                <span className="fw-semibold small">{claim.patientName || 'N/A'}</span>
              </div>
              <div className="col-6 col-md-3">
                <span className="d-block small text-muted">Admission Date</span>
                <span className="fw-semibold small">{formatDate(claimHospitalDetails.admissionDate)}</span>
              </div>
              <div className="col-6 col-md-3">
                <span className="d-block small text-muted">Discharge Date</span>
                <span className="fw-semibold small">{formatDate(claimHospitalDetails.dischargeDate)}</span>
              </div>
              <div className="col-6 col-md-3">
                <span className="d-block small text-muted">Treatment Type</span>
                <span className="fw-semibold small">{humanizeEnumValue(claimTreatmentDetails.treatmentType)}</span>
              </div>
              <div className="col-6 col-md-3">
                <span className="d-block small text-muted">Stay Type</span>
                <span className="fw-semibold small">{humanizeEnumValue(claimTreatmentDetails.stayType)}</span>
              </div>
              <div className="col-12 col-md-6">
                <span className="d-block small text-muted">Procedure</span>
                <span className="fw-semibold small">{claimTreatmentDetails.procedurePerformed || 'N/A'}</span>
              </div>
              <div className="col-12 col-md-6">
                <span className="d-block small text-muted">Diagnosis</span>
                <span className="fw-semibold small">{claimTreatmentDetails.diagnosis || 'N/A'}</span>
              </div>
              <div className="col-6 col-md-3">
                <span className="d-block small text-muted">Critical Care</span>
                <span className="fw-semibold small">{claimTreatmentDetails.isCritical ? 'Yes' : 'No'}</span>
              </div>
              <div className="col-6 col-md-3">
                <span className="d-block small text-muted">Documents</span>
                <span className="fw-semibold small">{attachedDocuments.length ? `${attachedDocuments.length} file(s)` : '0 files'}</span>
              </div>
            </div>

            <div className="mt-4">
              <div className="small fw-bold text-uppercase text-secondary mb-3" style={{ letterSpacing: '0.6px' }}>
                Billing Snapshot
              </div>
              <div className="row g-3">
                <div className="col-6 col-md-3">
                  <span className="d-block small text-muted">Total Bill</span>
                  <span className="fw-semibold small text-success">{claimTotalBillLabel}</span>
                </div>
                <div className="col-6 col-md-3">
                  <span className="d-block small text-muted">Claimed Amount</span>
                  <span className="fw-semibold small text-success">{claimClaimedAmountLabel}</span>
                </div>
                <div className="col-6 col-md-3">
                  <span className="d-block small text-muted">Approved Amount</span>
                  <span className="fw-semibold small text-success">{claimApprovedAmountLabel}</span>
                </div>
                <div className="col-6 col-md-3">
                  <span className="d-block small text-muted">Room Rent/Day</span>
                  <span className="fw-semibold small text-dark">{claimRoomRentLabel}</span>
                </div>
                <div className="col-12 col-md-6">
                  <span className="d-block small text-muted">Claim Transaction Ref</span>
                  <span className="fw-semibold small text-primary">{billingTransactionRef}</span>
                </div>
              </div>
            </div>

            {attachedDocuments.length > 0 && (
              <div className="mt-4">
                <div className="small fw-bold text-uppercase text-secondary mb-3" style={{ letterSpacing: '0.6px' }}>
                  Attached Documents
                </div>
                <ul className="list-unstyled mb-0">
                  {attachedDocuments.map((doc, index) => (
                    <li key={doc.id ?? doc.name ?? index} className="mb-2">
                      <span className="d-block fw-semibold small">{doc.name || 'Unnamed document'}</span>
                      <span className="small text-muted">
                        {(doc.type || 'Document')} • {formatFileSize(doc.size)} • Uploaded{' '}
                        {formatDate(doc.uploadedDate)}
                      </span>
                      {doc.path && (
                        <span className="small text-secondary d-block">Path: {doc.path}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}
 
        <footer className="mt-5 text-center text-muted border-top pt-3" style={{ fontSize: '0.85rem' }}>
          <p className="mb-1">
            {normalizedStatus === 'success'
              ? 'This is a system-generated document. For queries, contact support through the portal.'
              : normalizedStatus === 'pending'
                ? 'This transaction is being processed. Check back later for updates or contact support if needed.'
                : 'For assistance with this rejected transaction, please contact our support team through the portal.'
            }
          </p>
          <p className="mb-0">Reference this Transaction ID when contacting the team: <strong>{transaction.transactionId}</strong></p>
        </footer>
      </div>
 
      <div className="text-center mt-4 d-print-none">
        <button
          onClick={handleDownload}
          className={`btn px-4 py-2 rounded shadow me-3 ${
            normalizedStatus === 'success' ? 'btn-outline-success' : 
            normalizedStatus === 'pending' ? 'btn-outline-warning' : 
            'btn-outline-danger'
          }`}
          style={{  backgroundColor: '#1976d2',
            color: "white",
            border: '1.25px',
            padding: '0.625rem 1.5rem',
            fontSize: '0.95rem',
            fontWeight: '500',
            transition: 'all 0.2s' }}
        >
          <i className="bi bi-printer-fill me-2"></i> Print / Download PDF
        </button>
        <button
          onClick={() => navigate('/policyholder?tab=transactions')}
          className="btn btn-outline-secondary fw-semibold px-4 py-2 rounded"
          style={{ border: "solid gray 1px" }}
        >
          Back to Transactions
        </button>
      </div>
    </div>
  );
};
 
export default TransactionOverview;
 