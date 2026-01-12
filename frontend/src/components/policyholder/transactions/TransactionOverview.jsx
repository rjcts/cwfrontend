import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Spinner, Alert, Button } from 'react-bootstrap';
import "bootstrap-icons/font/bootstrap-icons.css";
 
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
      try {
        setLoading(true);
        
        // Fetch transaction by transactionId
        const transactionResponse = await fetch(`http://localhost:5000/allTransactions?transactionId=${transactionId}`);
        const transactionData = await transactionResponse.json();

        if (!transactionData || transactionData.length === 0) {
          setError('Transaction not found');
          setLoading(false);
          return;
        }

        const txn = transactionData[0];
        setTransaction(txn);

        // Fetch related claim
        const claimResponse = await fetch(`http://localhost:5000/allClaims?claimId=${txn.claimId}`);
        const claimData = await claimResponse.json();
        if (claimData && claimData.length > 0) {
          setClaim(claimData[0]);
        }

        // Fetch user details
        const userResponse = await fetch(`http://localhost:5000/users?id=${txn.policyholderId}`);
        const userData = await userResponse.json();
        if (userData && userData.length > 0) {
          setUser(userData[0]);
        }

        setLoading(false);
      } catch (err) {
        console.error('Error fetching transaction data:', err);
        setError('Failed to load transaction data');
        setLoading(false);
      }
    };

    if (transactionId) {
      fetchTransactionData();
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

  const handleDownload = () => {
    window.print();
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
            onClick={() => navigate('/policyholder/transactions')}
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

  // Dynamic checks based on status
  const getStatusChecks = () => {
    if (transaction.status === 'success') {
      return [
        { label: "Transaction Status", detail: "Payment processed successfully" },
        { label: "Payment Method", detail: `${transaction.paymentDetails?.method || 'N/A'} transfer initiated` },
        { label: "Bank Destination", detail: `${transaction.paymentDetails?.bankName || 'N/A'}` },
        { label: "Processing Date", detail: formatDate(transaction.paymentDetails?.processedDate) }
      ];
    } else if (transaction.status === 'pending') {
      return [
        { label: "Processing Status", detail: "Payment is in queue for processing" },
        { label: "Expected Method", detail: `${transaction.paymentDetails?.method || 'Bank Transfer'}` },
        { label: "Destination Bank", detail: `${transaction.paymentDetails?.bankName || user?.payoutDetails?.bankName || 'N/A'}` },
        { label: "Initiated On", detail: formatDate(transaction.paymentDetails?.initiatedDate || transaction.createdDate) }
      ];
    } else {
      return [
        { label: "Rejection Status", detail: transaction.failureReason || "Payment could not be processed" },
        { label: "Attempted Method", detail: `${transaction.paymentDetails?.method || 'Bank Transfer'}` },
        { label: "Failed On", detail: formatDate(transaction.paymentDetails?.failedDate || transaction.updatedDate) },
        { label: "Error Code", detail: transaction.errorCode || "N/A" }
      ];
    }
  };

  const eligibilityChecks = getStatusChecks();
 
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
            {transaction.status === 'success' ? 'Payment Settlement' : transaction.status === 'pending' ? 'Payment Processing' : 'Payment Notice'}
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
              <span className="d-block small text-muted text-uppercase">Payee</span>
              <span className="fw-bold d-block text-dark">{user ? getFullName(user.personal?.name) : 'N/A'}</span>
              <span className="small text-secondary">Policyholder ID: {transaction.policyholderId}</span>
            </div>
            <div className="text-end">
              <span className="d-block small text-muted text-uppercase">Claim ID</span>
              <span className="fw-semibold small">{transaction.claimId}</span>
              <span className="d-block small text-muted mt-2">Settlement Date</span>
              <span className="fw-semibold small">{formatDate(transaction.paymentDetails?.processedDate)}</span>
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
              <span className="fw-semibold small">{transaction.paymentDetails?.utrNumber || 'Pending'}</span>
            </div>
            <div className="col-6 col-md-4">
              <span className="d-block small text-muted">Transaction Status</span>
              <span className={`fw-bold small ${
                transaction.status === 'success' ? 'text-success' : 
                transaction.status === 'pending' ? 'text-warning' : 
                'text-danger'
              }`}>
                {transaction.status.toUpperCase()}
              </span>
            </div>
            <div className="col-12">
              <span className="d-block small text-muted">Summary</span>
              <span className="fw-semibold small d-block">
                {transaction.status === 'success' 
                  ? 'Claim approved and funds transferred successfully.' 
                  : transaction.status === 'pending'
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
            {transaction.status === 'success' ? 'Payment Confirmation' : 'Payment Status'}
          </div>
          <div className="bg-light p-3 rounded-3 border">
            {eligibilityChecks.map((item, index) => (
              <div
                key={index}
                className={`d-flex align-items-start ${index === eligibilityChecks.length - 1 ? 'mb-0' : 'mb-3'}`}
              >
                <div
                  className={`me-3 text-white rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 ${
                    transaction.status === 'success' ? 'bg-success' : 
                    transaction.status === 'pending' ? 'bg-warning' : 
                    'bg-danger'
                  }`}
                  style={{ width: '28px', height: '28px', marginTop: '2px' }}
                >
                  <i className={`bi ${
                    transaction.status === 'success' ? 'bi-check-lg' : 
                    transaction.status === 'pending' ? 'bi-clock' : 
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
        {user?.payoutDetails && transaction.status === 'success' && (
          <section className="mb-4 p-3 rounded-3 border" style={{ backgroundColor: '#f5fbff' }}>
            <div className="small fw-bold text-uppercase text-secondary mb-2" style={{ letterSpacing: '0.6px' }}>
              Bank Destination
            </div>
            <div className="small text-dark">
              <div className="row g-2">
                <div className="col-12 col-md-4">
                  <span className="d-block small text-muted">Bank Name</span>
                  <span className="fw-semibold small">{user.payoutDetails.bankName}</span>
                </div>
                <div className="col-6 col-md-4">
                  <span className="d-block small text-muted">Account Number</span>
                  <span className="fw-semibold small">{maskAccountNumber(user.payoutDetails.accountNumber)}</span>
                </div>
                <div className="col-6 col-md-4">
                  <span className="d-block small text-muted">IFSC Code</span>
                  <span className="fw-semibold small">{user.payoutDetails.ifscCode}</span>
                </div>
                <div className="col-12">
                  <span className="d-block small text-muted">Account Holder</span>
                  <span className="fw-semibold small">{user.payoutDetails.accountHolderName}</span>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Pending Transaction Notice */}
        {transaction.status === 'pending' && (
          <section className="mb-4 p-3 rounded-3 border" style={{ backgroundColor: '#fff8e1' }}>
            <div className="small fw-bold text-uppercase text-secondary mb-2" style={{ letterSpacing: '0.6px' }}>
              <i className="bi bi-clock me-2"></i>Processing Information
            </div>
            <div className="small text-dark">
              <p className="mb-2 fw-semibold">Your payment is currently being processed.</p>
              <ul className="small mb-2">
                <li>Expected processing time: 3-5 business days</li>
                <li>Funds will be credited to: {user?.payoutDetails?.bankName || 'registered bank account'}</li>
                <li>You will receive an email notification once the payment is completed</li>
                <li>Transaction tracking: Check status updates in your transaction history</li>
              </ul>
              {user?.payoutDetails && (
                <div className="mt-3 pt-2 border-top">
                  <span className="d-block small text-muted mb-1">Destination Account</span>
                  <span className="fw-semibold small">{user.payoutDetails.bankName} - {maskAccountNumber(user.payoutDetails.accountNumber)}</span>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Rejection Notice */}
        {transaction.status === 'rejected' && (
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
              {user?.payoutDetails && (
                <div className="mt-3 pt-2 border-top">
                  <span className="d-block small text-muted mb-1">Failed Destination</span>
                  <span className="fw-semibold small">{user.payoutDetails.bankName} - {maskAccountNumber(user.payoutDetails.accountNumber)}</span>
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
              <div className="col-6">
                <span className="d-block small text-muted">Hospital</span>
                <span className="fw-semibold small">{claim.hospitalDetails?.name || 'N/A'}</span>
              </div>
              <div className="col-6">
                <span className="d-block small text-muted">Payout Amount</span>
                <span className="fw-bold text-success small">{formatCurrency(transaction.amount)}</span>
              </div>
              <div className="col-6">
                <span className="d-block small text-muted">Treatment</span>
                <span className="fw-semibold small">{claim.treatmentDetails?.treatmentType || 'N/A'}</span>
              </div>
              <div className="col-6">
                <span className="d-block small text-muted">Patient Name</span>
                <span className="fw-semibold small">{claim.patientName}</span>
              </div>
              <div className="col-12">
                <span className="d-block small text-muted">Diagnosis</span>
                <span className="fw-semibold small">{claim.treatmentDetails?.diagnosis || 'N/A'}</span>
              </div>
            </div>
          </section>
        )}
 
        <footer className="mt-5 text-center text-muted border-top pt-3" style={{ fontSize: '0.85rem' }}>
          <p className="mb-1">
            {transaction.status === 'success' 
              ? 'This is a system-generated document. For queries, contact support through the portal.'
              : transaction.status === 'pending'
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
            transaction.status === 'success' ? 'btn-outline-success' : 
            transaction.status === 'pending' ? 'btn-outline-warning' : 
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
 