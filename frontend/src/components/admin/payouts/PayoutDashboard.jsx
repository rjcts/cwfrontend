import React, { useState, useEffect } from 'react';
import { Container, Table, Button, Form, Modal, ProgressBar, Spinner, Pagination } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import toast from "react-hot-toast";
import API_ENDPOINTS from '../../../config/apiConfig';

const PayoutDashboard = () => {
  const navigate = useNavigate();
  const [payouts, setPayouts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPayout, setSelectedPayout] = useState(null);
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [paymentProgress, setPaymentProgress] = useState(0);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [paymentAmount, setPaymentAmount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const COLORS = {
    bg: '#f9fafb',
    border: '#e5e7eb',
    textMain: '#111827',
    textMuted: '#6b7280',
    primary: '#4f46e5',
  };

  useEffect(() => {
    const fetchPayouts = async () => {
      setLoading(true);
      setError(null);
      try {
        const [transRes, claimsRes, usersRes] = await Promise.all([
          fetch(API_ENDPOINTS.TRANSACTIONS.GET_ALL()),
          fetch(API_ENDPOINTS.CLAIMS.GET_ALL()),
          fetch(API_ENDPOINTS.USERS.GET_ALL())
        ]);

        const transResult = await transRes.json();
        const claimsResult = await claimsRes.json();
        const usersResult = await usersRes.json();

        const transactionsData = transResult.data?.content || [];
        const claimsData = claimsResult.data || [];
        const usersData = usersResult.data || [];

        const mappedPayouts = transactionsData.map((transaction) => {
          const claim = claimsData.find(c => c.claimId === transaction.claimId);
          const user = usersData.find(u => u.id === transaction.policyholderId);
          
          return {
            id: transaction.transactionId,
            claimId: transaction.claimId,
            policyholder: claim?.patientName || user?.name || 'Unknown',
            amount: transaction.approvedAmount || transaction.claimedAmount || 0,
            status: transaction.status, // Keeping backend status (PENDING, SUCCESS, REJECTED)
            date: transaction.processedDate 
              ? new Date(transaction.processedDate).toISOString().split('T')[0]
              : new Date(transaction.createdAt).toISOString().split('T')[0],
            createdAt: transaction.createdAt || new Date().toISOString(),
            bankDetails: {
              accountNumber: transaction.payoutDetails?.accountNumber 
                ? `****${transaction.payoutDetails.accountNumber.slice(-4)}` 
                : '****0000',
              bankName: transaction.payoutDetails?.bankName || 'Not Available',
              utrNumber: transaction.utrNumber || 'N/A'
            },
            transactionId: transaction.transactionId
          };
        });

        setPayouts(mappedPayouts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
      } catch (err) {
        console.error('Fetch error:', err);
        setError('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchPayouts();
  }, []);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getStatusStyle = (status) => {
    const styles = {
      PENDING: { color: '#ffffff', bg: '#f59e0b', label: 'Pending' },
      SUCCESS: { color: '#ffffff', bg: '#10b981', label: 'Success' },
      REJECTED: { color: '#ffffff', bg: '#ef4444', label: 'Rejected' },
    };
    return styles[status] || { color: '#ffffff', bg: '#6b7280', label: status };
  };

  const filteredPayouts = payouts.filter(p => 
    (statusFilter === 'All' || p.status === statusFilter) &&
    (p.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
     p.policyholder.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const totalPages = Math.ceil(filteredPayouts.length / itemsPerPage);
  const currentItems = filteredPayouts.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const processPayment = async () => {
    if (!paymentAmount || paymentAmount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    setPaymentProcessing(true);
    setPaymentProgress(20);
    
    try {
      // Step 1: Fetch transaction by transactionId to get numeric id
      console.log("=== Fetching Transaction Details ===");
      console.log("Transaction ID String:", selectedPayout.transactionId);
      
      const transRes = await fetch(API_ENDPOINTS.TRANSACTIONS.GET_BY_TRANSACTION_ID(selectedPayout.transactionId));
      const transData = await transRes.json();

      if (!transData.success || !transData.data) {
        throw new Error("Failed to fetch transaction details");
      }

      const numericId = transData.data.id; // Extract numeric Long id
      console.log("Transaction Numeric ID:", numericId);

      // Step 2: Show animation for 3 seconds
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      setPaymentProgress(50);

      // Step 3: After animation, call approve endpoint with numeric ID
      console.log("=== Approving Payment ===");
      console.log("Using Numeric ID:", numericId);

      const response = await fetch(API_ENDPOINTS.TRANSACTIONS.APPROVE(numericId), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' }
      });

      const result = await response.json();
      console.log("Payment approval response:", result);

      if (result.success) {
        setPaymentProgress(100);
        
        // Update Local State UI
        setPayouts(prev => prev.map(p => 
          p.id === selectedPayout.id 
            ? { ...p, status: 'SUCCESS' } 
            : p
        ));

        toast.success('Payment processed successfully');
        setTimeout(() => {
          setShowPaymentModal(false);
          setPaymentProcessing(false);
          setPaymentProgress(0);
        }, 500);
      } else {
        toast.error(result.message || 'Payment processing failed');
        setPaymentProcessing(false);
        setPaymentProgress(0);
      }
    } catch (err) {
      console.error('Error processing payment:', err);
      toast.error('Payment processing failed');
      setPaymentProcessing(false);
      setPaymentProgress(0);
    }
  };

  const rejectPayment = async () => {
    if (!rejectReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }

    try {
      // Step 1: Fetch transaction by transactionId to get numeric id
      console.log("=== Fetching Transaction Details for Rejection ===");
      console.log("Transaction ID String:", selectedPayout.transactionId);
      
      const transRes = await fetch(API_ENDPOINTS.TRANSACTIONS.GET_BY_TRANSACTION_ID(selectedPayout.transactionId));
      const transData = await transRes.json();

      if (!transData.success || !transData.data) {
        throw new Error("Failed to fetch transaction details");
      }

      const numericId = transData.data.id; // Extract numeric Long id
      console.log("Transaction Numeric ID:", numericId);

      // Step 2: Call reject endpoint with numeric ID
      console.log("=== Rejecting Payment ===");
      console.log("Using Numeric ID:", numericId);
      console.log("Rejection Reason:", rejectReason);

      const response = await fetch(API_ENDPOINTS.TRANSACTIONS.REJECT(numericId), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rejectionReason: rejectReason })
      });

      const result = await response.json();
      console.log("Payment rejection response:", result);

      if (result.success) {
        setPayouts(prev => prev.map(p => 
          p.id === selectedPayout.id ? { ...p, status: 'REJECTED' } : p
        ));
        
        toast.success('Payment rejected successfully');
        setShowRejectModal(false);
        setRejectReason('');
      } else {
        toast.error(result.message || 'Payment rejection failed');
      }
    } catch (err) {
      console.error('Error rejecting payment:', err);
      toast.error('Payment rejection failed');
    }
  };

  return (
    <div style={{ backgroundColor: COLORS.bg, minHeight: '100vh', padding: '3rem 1rem' }}>
      <Container style={{ maxWidth: '1000px' }}>
        
        <div className="mb-5">
          <h1 style={{ fontSize: '1.5rem', fontWeight: '700', color: COLORS.textMain }}>Payout Dashboard</h1>
          <p style={{ color: COLORS.textMuted, fontSize: '0.85rem' }}>
            Manage fund disbursements • {filteredPayouts.length} results
          </p>
        </div>

        <div className="d-flex justify-content-between align-items-center mb-4 pb-2" style={{ borderBottom: `1px solid ${COLORS.border}` }}>
          <Form.Control 
            placeholder="Search by ID or Recipient..." 
            className="w-50"
            style={{ border: 'none', backgroundColor: 'transparent', boxShadow: 'none' }}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
          />
          <Form.Select 
            className="w-25"
            style={{ border: 'none', backgroundColor: 'transparent', fontWeight: '600' }}
            onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
          >
            <option value="All">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="SUCCESS">Success</option>
            <option value="REJECTED">Rejected</option>
          </Form.Select>
        </div>

        {loading ? (
          <div className="text-center p-5"><Spinner animation="border" variant="primary" /></div>
        ) : (
          <div style={{ backgroundColor: '#fff', borderRadius: '8px', border: `1px solid ${COLORS.border}`, overflow: 'hidden' }}>
            <Table responsive hover className="mb-0">
              <thead>
                <tr>
                  <th style={{ padding: '1rem', fontSize: '0.7rem' }}>TRANSACTION ID</th>
                  <th style={{ padding: '1rem', fontSize: '0.7rem' }}>RECIPIENT</th>
                  <th style={{ padding: '1rem', fontSize: '0.7rem' }}>AMOUNT</th>
                  <th style={{ padding: '1rem', fontSize: '0.7rem' }}>STATUS</th>
                  <th style={{ padding: '1rem' }}></th>
                </tr>
              </thead>
              <tbody>
                {currentItems.map((payout) => (
                  <tr key={payout.id} style={{ verticalAlign: 'middle' }}>
                    <td style={{ padding: '1rem', fontSize: '0.85rem', fontWeight: '600' }}>
                      {payout.id}
                      {payout.bankDetails.utrNumber !== 'N/A' && (
                        <div style={{ fontSize: '0.7rem', color: COLORS.textMuted }}>UTR: {payout.bankDetails.utrNumber}</div>
                      )}
                    </td>
                    <td style={{ padding: '1rem', fontSize: '0.85rem' }}>
                      {payout.policyholderId}
                      <div style={{ fontSize: '0.75rem', color: COLORS.textMuted }}>{payout.bankDetails.bankName}</div>
                    </td>
                    <td style={{ padding: '1rem', fontSize: '0.85rem', fontWeight: '600' }}>{formatCurrency(payout.amount)}</td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{ 
                        backgroundColor: getStatusStyle(payout.status).bg, 
                        color: '#fff', padding: '4px 8px', borderRadius: '4px', fontSize: '0.65rem', fontWeight: '700' 
                      }}>
                        {getStatusStyle(payout.status).label}
                      </span>
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                      {payout.status === 'PENDING' ? (
                        <div className="d-flex gap-2 justify-content-end">
                          <Button variant="link" size="sm"
                          style={{ color: COLORS.primary, textDecoration: 'none', fontSize: '0.8rem', fontWeight: '600' }}
                          onClick={() => { setSelectedPayout(payout); setPaymentAmount(payout.amount); setShowPaymentModal(true); }}>PROCESS</Button>
                          <Button variant="link" size="sm"
                          style={{ color: COLORS.textMuted, textDecoration: 'none', fontSize: '0.8rem', fontWeight: '500' }}
                          className="text-muted" onClick={() => { setSelectedPayout(payout); setShowRejectModal(true); }}>REJECT</Button>
                        </div>
                      ) : (
                        <Button variant="link" className="p-0"
                            style={{ color: COLORS.textMuted, textDecoration: 'none', fontSize: '0.8rem', fontWeight: '500' }}
                            onClick={() => navigate(`/admin/claims/${payout.claimId}`)}>VIEW CLAIM</Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>

            {totalPages > 1 && (
              <div className="p-3 border-top d-flex justify-content-center">
                <Pagination size="sm">
                  {[...Array(totalPages)].map((_, i) => (
                    <Pagination.Item key={i+1} active={i+1 === currentPage} onClick={() => setCurrentPage(i+1)}>{i+1}</Pagination.Item>
                  ))}
                </Pagination>
              </div>
            )}
          </div>
        )}
      </Container>

      {/* Payment Modal */}
      <Modal show={showPaymentModal} onHide={() => !paymentProcessing && setShowPaymentModal(false)} centered>
        <Modal.Body className="p-4">
          <h5 className="fw-bold mb-3">{paymentProcessing ? 'Processing...' : 'Confirm Payout'}</h5>
          {paymentProcessing ? (
            <ProgressBar animated now={paymentProgress} />
          ) : (
            <>
              <Form.Group className="mb-3">
                <Form.Label>Confirm Amount</Form.Label>
                <Form.Control type="number" value={paymentAmount} onChange={(e) => setPaymentAmount(e.target.value)} />
              </Form.Group>
              <div className="p-2 bg-light mb-3 border rounded" style={{ fontSize: '0.8rem' }}>
                <strong>Bank:</strong> {selectedPayout?.bankDetails.bankName}<br/>
                <strong>Acc:</strong> {selectedPayout?.bankDetails.accountNumber}
              </div>
              <div className="d-flex justify-content-end gap-2">
                <Button variant="light" onClick={() => setShowPaymentModal(false)}>Cancel</Button>
                <Button onClick={processPayment} style={{ backgroundColor: COLORS.primary }}>Confirm & Pay</Button>
              </div>
            </>
          )}
        </Modal.Body>
      </Modal>

      {/* Reject Modal */}
      <Modal show={showRejectModal} onHide={() => setShowRejectModal(false)} centered>
        <Modal.Body className="p-4">
          <h5 className="fw-bold mb-3 text-danger">Reject Payment</h5>
          <Form.Control as="textarea" rows={3} placeholder="Reason for rejection..." value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} />
          <div className="d-flex justify-content-end gap-2 mt-3">
            <Button variant="light" onClick={() => setShowRejectModal(false)}>Cancel</Button>
            <Button variant="danger" onClick={rejectPayment} disabled={!rejectReason.trim()}>Confirm Rejection</Button>
          </div>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default PayoutDashboard;