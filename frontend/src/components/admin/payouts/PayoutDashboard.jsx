import React, { useState, useEffect } from 'react';
import { Container, Table, Button, Form, Row, Col, Modal, ProgressBar, Spinner, Pagination } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import toast from "react-hot-toast";

const PayoutDashboard = () => {
  const navigate = useNavigate();
  const [payouts, setPayouts] = useState([]);
  const [transactions, setTransactions] = useState([]);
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
        // Fetch all transactions
        const transactionsResponse = await fetch('http://localhost:5000/allTransactions');
        const transactionsData = await transactionsResponse.json();
        
        // Fetch all claims to get claim details
        const claimsResponse = await fetch('http://localhost:5000/allClaims');
        const claimsData = await claimsResponse.json();
        
        // Fetch all users to get policyholder names
        const usersResponse = await fetch('http://localhost:5000/users');
        const usersData = await usersResponse.json();
        
        // Map transactions to payout format
        const payoutsData = transactionsData.map((transaction) => {
          const claim = claimsData.find(c => c.claimId === transaction.claimId);
          const user = usersData.find(u => u.id === transaction.policyholderId);
          
          return {
            id: transaction.transactionId,
            claimId: transaction.claimId,
            policyholder: claim?.patientName || 'Unknown',
            amount: transaction.amount,
            status: transaction.status === 'success' ? 'Completed' : 
                   transaction.status === 'rejected' ? 'Rejected' : 'Pending',
            date: transaction.paymentDetails?.processedDate 
              ? new Date(transaction.paymentDetails.processedDate).toISOString().split('T')[0]
              : new Date().toISOString().split('T')[0],
            createdAt: transaction.createdAt || transaction.paymentDetails?.processedDate || new Date().toISOString(),
            bankDetails: {
              accountNumber: user?.payoutDetails?.accountNumber 
                ? `****${user.payoutDetails.accountNumber.slice(-4)}` 
                : '****0000',
              bankName: transaction.paymentDetails?.bankName || user?.payoutDetails?.bankName || 'Not Available',
              method: transaction.paymentDetails?.method || 'N/A',
              utrNumber: transaction.paymentDetails?.utrNumber || 'N/A'
            },
            transactionId: transaction.transactionId,
            failureReason: transaction.failureReason
          };
        });
        
        // Sort payouts by creation date (most recent first)
        const sortedPayouts = payoutsData.sort((a, b) => {
          const dateA = new Date(a.createdAt);
          const dateB = new Date(b.createdAt);
          return dateB - dateA; // Descending order (newest first)
        });
        
        setPayouts(sortedPayouts);
        setTransactions(transactionsData);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching payouts:', error);
        setError('Failed to load payouts');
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
      Pending: { color: '#ffffff', bg: '#f59e0b' },
      Completed: { color: '#ffffff', bg: '#10b981' },
      Rejected: { color: '#ffffff', bg: '#ef4444' },
    };
    return styles[status] || { color: '#ffffff', bg: '#6b7280' };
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
      toast.error('Please enter a valid payment amount');
      return;
    }

    setPaymentProcessing(true);
    setPaymentProgress(0);
    
    const progressInterval = setInterval(() => {
      setPaymentProgress(prev => prev + 10);
    }, 500);

    try {
      // Find the transaction in the database
      const transactionResponse = await fetch(`http://localhost:5000/allTransactions?transactionId=${selectedPayout.id}`);
      const transactionData = await transactionResponse.json();
      
      if (transactionData && transactionData.length > 0) {
        const transaction = transactionData[0];
        
        // Generate UTR number
        const utrNumber = `UTR${Date.now()}${Math.floor(Math.random() * 10000)}`;
        
        // Update transaction to completed
        const updatedTransaction = {
          ...transaction,
          amount: parseFloat(paymentAmount),
          status: 'success',
          paymentDetails: {
            ...transaction.paymentDetails,
            processedDate: new Date().toISOString(),
            utrNumber: utrNumber
          }
        };
        
        // Update transaction in database
        await fetch(`http://localhost:5000/allTransactions/${transaction.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(updatedTransaction)
        });
        
        // Update the associated claim status to "Success"
        const claimResponse = await fetch(`http://localhost:5000/allClaims?claimId=${transaction.claimId}`);
        const claimData = await claimResponse.json();
        
        if (claimData && claimData.length > 0) {
          const claim = claimData[0];
          const updatedClaim = {
            ...claim,
            status: 'Success',
            billing: {
              ...claim.billing,
              approvedAmount: parseFloat(paymentAmount),
              transactionId: transaction.transactionId
            },
            paymentDetails: {
              processedDate: new Date().toISOString(),
              utrNumber: utrNumber,
              method: transaction.paymentDetails?.method || 'Bank Transfer'
            }
          };
          
          await fetch(`http://localhost:5000/allClaims/${claim.id}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(updatedClaim)
          });
        }
        
        clearInterval(progressInterval);
        setPaymentProgress(100);
        
        // Update local state
        setPayouts(prev => prev.map(p => 
          p.id === selectedPayout.id 
            ? { ...p, status: 'Completed', date: new Date().toISOString().split('T')[0], bankDetails: { ...p.bankDetails, utrNumber: utrNumber } } 
            : p
        ));
        
        toast.success('Payment processed successfully!');
        
        setTimeout(() => {
          setPaymentProcessing(false);
          setShowPaymentModal(false);
          setPaymentProgress(0);
        }, 1000);
      }
    } catch (error) {
      console.error('Error processing payment:', error);
      clearInterval(progressInterval);
      setPaymentProcessing(false);
      toast.error('Failed to process payment. Please try again.');
    }
  };

  const rejectPayment = async () => {
    if (!rejectReason.trim()) {
      toast.error('Please provide a reason for rejection');
      return;
    }

    try {
      // Find the transaction in the database
      const transactionResponse = await fetch(`http://localhost:5000/allTransactions?transactionId=${selectedPayout.id}`);
      const transactionData = await transactionResponse.json();
      
      if (transactionData && transactionData.length > 0) {
        const transaction = transactionData[0];
        
        // Update transaction to rejected
        const updatedTransaction = {
          ...transaction,
          status: 'rejected',
          failureReason: rejectReason,
          paymentDetails: {
            ...transaction.paymentDetails,
            processedDate: new Date().toISOString(),
            utrNumber: null
          }
        };
        
        // Update transaction in database
        await fetch(`http://localhost:5000/allTransactions/${transaction.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(updatedTransaction)
        });

        // Update the associated claim status to "Rejected"
        const claimResponse = await fetch(`http://localhost:5000/allClaims?claimId=${transaction.claimId}`);
        const claimData = await claimResponse.json();
        
        if (claimData && claimData.length > 0) {
          const claim = claimData[0];
          const updatedClaim = {
            ...claim,
            status: 'Rejected',
            billing: {
              ...claim.billing,
              approvedAmount: 0,
              transactionId: transaction.transactionId
            },
            approvalDetails: {
              ...(claim.approvalDetails || {}),
              rejectionReason: rejectReason,
              rejectedAt: new Date().toISOString(),
              rejectedBy: 'Admin'
            }
          };
          
          await fetch(`http://localhost:5000/allClaims/${claim.id}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(updatedClaim)
          });
        }
        
        // Update local state
        setPayouts(prev => prev.map(p => 
          p.id === selectedPayout.id 
            ? { ...p, status: 'Rejected', failureReason: rejectReason } 
            : p
        ));

        toast.success('Payment rejected successfully');
        setShowRejectModal(false);
        setRejectReason('');
        setSelectedPayout(null);
      }
    } catch (error) {
      console.error('Error rejecting payment:', error);
      toast.error('Failed to reject payment. Please try again.');
    }
  };

  return (
    <div style={{ backgroundColor: COLORS.bg, minHeight: '100vh', padding: '3rem 1rem' }}>
      <Container style={{ maxWidth: '1000px' }}>
        
        {/* Minimal Header */}
        <div className="mb-5">
          <h1 style={{ fontSize: '1.5rem', fontWeight: '700', color: COLORS.textMain, letterSpacing: '-0.02em' }}>Payout Dashboard</h1>
          <p style={{ color: COLORS.textMuted, fontSize: '0.85rem' }}>
            Manage and verify insurance fund disbursements • {filteredPayouts.length} of {payouts.length} {payouts.length === 1 ? 'payout' : 'payouts'}
          </p>
        </div>

        {/* Minimal Search & Filter */}
        <div className="d-flex justify-content-between align-items-center mb-4 pb-2" style={{ borderBottom: `1px solid ${COLORS.border}` }}>
          <div className="d-flex align-items-center flex-grow-1">
            <i className="fas fa-search text-muted me-2" style={{ fontSize: '0.9rem' }}></i>
            <Form.Control 
              placeholder="Search by ID or Recipient..." 
              style={{ border: 'none', backgroundColor: 'transparent', boxShadow: 'none', fontSize: '0.9rem' }}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            />
          </div>
          <div style={{ minWidth: '150px' }}>
            <Form.Select 
              style={{ border: 'none', backgroundColor: 'transparent', boxShadow: 'none', fontSize: '0.85rem', fontWeight: '600', color: COLORS.textMuted }}
              onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Success">Success</option>
              <option value="Rejected">Rejected</option>
            </Form.Select>
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="text-center p-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3" style={{ color: COLORS.textMuted }}>Loading payouts...</p>
          </div>
        ) : error ? (
          <div className="text-center p-5">
            <i className="bi bi-exclamation-triangle-fill text-warning" style={{ fontSize: '3rem' }}></i>
            <p className="mt-3" style={{ color: COLORS.textMain }}>{error}</p>
          </div>
        ) : (
          /* Minimal Table */
          <div style={{ backgroundColor: '#fff', borderRadius: '8px', border: `1px solid ${COLORS.border}`, overflow: 'hidden' }}>
          <Table responsive hover className="mb-0">
            <thead>
              <tr style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                <th style={{ padding: '1rem', color: COLORS.textMuted, fontWeight: '600', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>TRANSACTION ID</th>
                <th style={{ padding: '1rem', color: COLORS.textMuted, fontWeight: '600', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>RECIPIENT</th>
                <th style={{ padding: '1rem', color: COLORS.textMuted, fontWeight: '600', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>CLAIM ID</th>
                <th style={{ padding: '1rem', color: COLORS.textMuted, fontWeight: '600', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>AMOUNT</th>
                <th style={{ padding: '1rem', color: COLORS.textMuted, fontWeight: '600', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>STATUS</th>
                <th style={{ padding: '1rem', textAlign: 'right' }}></th>
              </tr>
            </thead>
            <tbody>
              {currentItems.length > 0 ? (
                currentItems.map((payout) => (
                  <tr key={payout.id} style={{ verticalAlign: 'middle', borderBottom: `1px solid #f9fafb` }}>
                    <td style={{ padding: '1rem', fontWeight: '600', color: COLORS.textMain, fontSize: '0.85rem' }}>
                      <div>{payout.id}</div>
                      {payout.bankDetails?.utrNumber && payout.bankDetails.utrNumber !== 'N/A' && (
                        <div style={{ fontSize: '0.7rem', color: COLORS.textMuted }}>
                          UTR: {payout.bankDetails.utrNumber}
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <div style={{ color: COLORS.textMain, fontWeight: '500', fontSize: '0.85rem' }}>{payout.policyholder}</div>
                      <div style={{ color: COLORS.textMuted, fontSize: '0.75rem' }}>
                        {payout.bankDetails?.bankName || 'N/A'}
                      </div>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <Button 
                        variant="link" 
                        className="p-0" 
                        style={{ color: COLORS.primary, textDecoration: 'none', fontSize: '0.8rem', fontWeight: '600' }}
                        onClick={() => navigate(`/admin/claims/${payout.claimId}`)}
                      >
                        {payout.claimId}
                      </Button>
                    </td>
                    <td style={{ padding: '1rem', fontWeight: '600', color: COLORS.textMain, fontSize: '0.85rem' }}>{formatCurrency(payout.amount)}</td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{ 
                        backgroundColor: getStatusStyle(payout.status).bg, 
                        color: getStatusStyle(payout.status).color, 
                        padding: '0.4rem 0.6rem', 
                        borderRadius: '4px', 
                        fontSize: '0.65rem',
                        fontWeight: '700',
                        display: 'inline-block',
                        textTransform: 'uppercase'
                      }}>
                        {payout.status}
                      </span>
                      {/* {payout.failureReason && (
                        <div style={{ fontSize: '0.7rem', color: '#ef4444', marginTop: '4px' }}>
                          {payout.failureReason}
                        </div>
                      )} */}
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                      <div className="d-flex justify-content-end gap-3">
                        {payout.status === 'Pending' ? (
                          <>
                            <Button variant="link" className="p-0" onClick={() => { setSelectedPayout(payout); setPaymentAmount(payout.amount); setShowPaymentModal(true); }} style={{ color: COLORS.primary, textDecoration: 'none', fontSize: '0.8rem', fontWeight: '700' }}>PROCESS</Button>
                            <Button variant="link" className="p-0" onClick={() => { setSelectedPayout(payout); setShowRejectModal(true); }} style={{ color: COLORS.textMuted, textDecoration: 'none', fontSize: '0.8rem', fontWeight: '500' }}>REJECT</Button>
                          </>
                        ) : (
                          <Button 
                            variant="link" 
                            className="p-0" 
                            style={{ color: COLORS.textMuted, textDecoration: 'none', fontSize: '0.8rem', fontWeight: '500' }}
                            onClick={() => navigate(`/admin/claims/${payout.claimId}`)}
                          >
                            VIEW CLAIM
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" style={{ padding: '3rem', textAlign: 'center', color: COLORS.textMuted, fontSize: '0.9rem' }}>No transactions found</td>
                </tr>
              )}
            </tbody>
          </Table>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="d-flex justify-content-center py-3 border-top">
              <Pagination size="sm" className="mb-0">
                <Pagination.Prev disabled={currentPage === 1} onClick={() => setCurrentPage(prev => prev - 1)} />
                {[...Array(totalPages)].map((_, i) => (
                  <Pagination.Item key={i + 1} active={i + 1 === currentPage} onClick={() => setCurrentPage(i + 1)}>
                    {i + 1}
                  </Pagination.Item>
                ))}
                <Pagination.Next disabled={currentPage === totalPages} onClick={() => setCurrentPage(prev => prev + 1)} />
              </Pagination>
            </div>
          )}
        </div>
        )}
      </Container>

      {/* Modals styled to match minimal theme */}
      <Modal show={showPaymentModal} onHide={() => !paymentProcessing && setShowPaymentModal(false)} centered>
        <Modal.Body className="p-4">
          <h5 className="fw-bold mb-3">{paymentProcessing ? 'Processing Payment' : 'Confirm Payout'}</h5>
          {paymentProcessing ? (
            <div className="text-center py-4">
              <Spinner animation="border" size="sm" className="mb-3" style={{ color: COLORS.primary }} />
              <ProgressBar now={paymentProgress} style={{ height: '4px' }} className="mt-3" />
            </div>
          ) : (
            <div style={{ fontSize: '0.9rem' }}>
              <p>Verify and confirm payout for <strong>{selectedPayout?.policyholder}</strong></p>
              
              {/* Payment Amount Input */}
              <Form.Group className="mb-3">
                <Form.Label style={{ fontSize: '0.85rem', fontWeight: '600', color: COLORS.textMain }}>
                  Payment Amount <span style={{ color: '#ef4444' }}>*</span>
                </Form.Label>
                <Form.Control
                  type="number"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  placeholder="Enter amount to pay"
                  style={{ 
                    fontSize: '0.9rem', 
                    borderColor: COLORS.border,
                    padding: '0.6rem'
                  }}
                />
                <Form.Text className="text-muted" style={{ fontSize: '0.75rem' }}>
                  Original claim amount: {formatCurrency(selectedPayout?.amount || 0)}
                </Form.Text>
              </Form.Group>

              <div className="p-3 rounded mb-3" style={{ backgroundColor: COLORS.bg, border: `1px solid ${COLORS.border}` }}>
                <div style={{ fontSize: '0.85rem', marginBottom: '0.5rem' }}>
                  <strong>Bank Details:</strong>
                </div>
                <div style={{ fontSize: '0.8rem' }}>Bank: {selectedPayout?.bankDetails?.bankName}</div>
                <div style={{ fontSize: '0.8rem' }}>Account: {selectedPayout?.bankDetails?.accountNumber}</div>
              </div>
              <div className="d-flex gap-2 justify-content-end">
                <Button variant="link" onClick={() => setShowPaymentModal(false)} style={{ color: COLORS.textMuted, textDecoration: 'none' }}>Cancel</Button>
                <Button onClick={processPayment} style={{ backgroundColor: COLORS.primary, border: 'none', padding: '0.4rem 1.2rem' }}>Confirm & Pay</Button>
              </div>
            </div>
          )}
        </Modal.Body>
      </Modal>

      {/* Reject Payment Modal */}
      <Modal show={showRejectModal} onHide={() => setShowRejectModal(false)} centered>
        <Modal.Body className="p-4">
          <h5 className="fw-bold mb-3">Reject Payment</h5>
          <div style={{ fontSize: '0.9rem' }}>
            <p>You are about to reject the payment for <strong>{selectedPayout?.policyholder}</strong></p>
            <div className="p-3 rounded mb-3" style={{ backgroundColor: '#fef2f2', border: `1px solid #fecaca` }}>
              <div style={{ fontSize: '0.85rem', color: '#991b1b' }}>
                <strong>Transaction ID:</strong> {selectedPayout?.id}
              </div>
              <div style={{ fontSize: '0.85rem', color: '#991b1b' }}>
                <strong>Amount:</strong> {formatCurrency(selectedPayout?.amount || 0)}
              </div>
            </div>
            <Form.Group className="mb-3">
              <Form.Label style={{ fontSize: '0.85rem', fontWeight: '600', color: COLORS.textMain }}>
                Reason for Rejection <span style={{ color: '#ef4444' }}>*</span>
              </Form.Label>
              <Form.Control 
                as="textarea" 
                rows={3}
                placeholder="Enter the reason for rejecting this payment..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                style={{ fontSize: '0.9rem' }}
              />
            </Form.Group>
            <div className="d-flex gap-2 justify-content-end">
              <Button 
                variant="link" 
                onClick={() => {
                  setShowRejectModal(false);
                  setRejectReason('');
                  setSelectedPayout(null);
                }} 
                style={{ color: COLORS.textMuted, textDecoration: 'none' }}
              >
                Cancel
              </Button>
              <Button 
                onClick={rejectPayment} 
                style={{ backgroundColor: '#ef4444', border: 'none', padding: '0.4rem 1.2rem' }}
                disabled={!rejectReason.trim()}
              >
                Confirm Rejection
              </Button>
            </div>
          </div>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default PayoutDashboard;