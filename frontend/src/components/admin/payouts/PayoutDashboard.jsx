import React, { useState, useEffect } from 'react';
import { Container, Table, Button, Form, Row, Col, Modal, ProgressBar, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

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

  const COLORS = {
    bg: '#f9fafb',
    border: '#e5e7eb',
    textMain: '#111827',
    textMuted: '#6b7280',
    primary: '#4f46e5',
  };

  useEffect(() => {
    const mockPayouts = [
      { id: 'PYT-001', claimId: 'CLM-0001', policyholder: 'John Doe', amount: '₹50,000', status: 'Pending', date: '2024-05-15', bankDetails: { accountNumber: '****1234', bankName: 'State Bank of India' } },
      { id: 'PYT-002', claimId: 'CLM-H-9921', policyholder: 'Rajesh Sharma', amount: '₹75,000', status: 'Processing', date: '2024-11-15', bankDetails: { accountNumber: '****5678', bankName: 'HDFC Bank' } },
    ];
    setPayouts(mockPayouts);
  }, []);

  const getStatusStyle = (status) => {
    const styles = {
      Pending: { color: '#ffffff', bg: '#f59e0b' },
      Processing: { color: '#ffffff', bg: '#3b82f6' },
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

  const processPayment = async () => {
    setPaymentProcessing(true);
    setPaymentProgress(0);
    const progressInterval = setInterval(() => {
      setPaymentProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          setPaymentProcessing(false);
          setShowPaymentModal(false);
          setPayouts(prev => prev.map(p => p.id === selectedPayout.id ? { ...p, status: 'Completed' } : p));
          return 100;
        }
        return prev + 10;
      });
    }, 500); // Accelerated for demo
  };

  return (
    <div style={{ backgroundColor: COLORS.bg, minHeight: '100vh', padding: '3rem 1rem' }}>
      <Container style={{ maxWidth: '1000px' }}>
        
        {/* Minimal Header */}
        <div className="mb-5">
          <h1 style={{ fontSize: '1.25rem', fontWeight: '700', color: COLORS.textMain, letterSpacing: '-0.02em' }}>Payout Dashboard</h1>
          <p style={{ color: COLORS.textMuted, fontSize: '0.85rem' }}>Manage and verify insurance fund disbursements</p>
        </div>

        {/* Minimal Search & Filter */}
        <div className="d-flex justify-content-between align-items-center mb-4 pb-2" style={{ borderBottom: `1px solid ${COLORS.border}` }}>
          <div className="d-flex align-items-center flex-grow-1">
            <i className="fas fa-search text-muted me-2" style={{ fontSize: '0.9rem' }}></i>
            <Form.Control 
              placeholder="Search by ID or Recipient..." 
              style={{ border: 'none', backgroundColor: 'transparent', boxShadow: 'none', fontSize: '0.9rem' }}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div style={{ minWidth: '150px' }}>
            <Form.Select 
              style={{ border: 'none', backgroundColor: 'transparent', boxShadow: 'none', fontSize: '0.85rem', fontWeight: '600', color: COLORS.textMuted }}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Processing">Processing</option>
              <option value="Completed">Completed</option>
              <option value="Rejected">Rejected</option>
            </Form.Select>
          </div>
        </div>

        {/* Minimal Table */}
        <div style={{ backgroundColor: '#fff', borderRadius: '8px', border: `1px solid ${COLORS.border}`, overflow: 'hidden' }}>
          <Table responsive hover className="mb-0">
            <thead>
              <tr style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                <th style={{ padding: '1rem', color: COLORS.textMuted, fontWeight: '600', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>PAYOUT ID</th>
                <th style={{ padding: '1rem', color: COLORS.textMuted, fontWeight: '600', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>RECIPIENT</th>
                <th style={{ padding: '1rem', color: COLORS.textMuted, fontWeight: '600', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>AMOUNT</th>
                <th style={{ padding: '1rem', color: COLORS.textMuted, fontWeight: '600', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>STATUS</th>
                <th style={{ padding: '1rem', textAlign: 'right' }}></th>
              </tr>
            </thead>
            <tbody>
              {filteredPayouts.length > 0 ? (
                filteredPayouts.map((payout) => (
                  <tr key={payout.id} style={{ verticalAlign: 'middle', borderBottom: `1px solid #f9fafb` }}>
                    <td style={{ padding: '1rem', fontWeight: '600', color: COLORS.textMain, fontSize: '0.9rem' }}>{payout.id}</td>
                    <td style={{ padding: '1rem' }}>
                      <div style={{ color: COLORS.textMain, fontWeight: '500', fontSize: '0.85rem' }}>{payout.policyholder}</div>
                      <div style={{ color: COLORS.textMuted, fontSize: '0.75rem' }}>{payout.date}</div>
                    </td>
                    <td style={{ padding: '1rem', fontWeight: '600', color: COLORS.textMain, fontSize: '0.85rem' }}>{payout.amount}</td>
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
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                      <div className="d-flex justify-content-end gap-3">
                        {payout.status === 'Pending' ? (
                          <>
                            <Button variant="link" className="p-0" onClick={() => { setSelectedPayout(payout); setShowPaymentModal(true); }} style={{ color: COLORS.primary, textDecoration: 'none', fontSize: '0.8rem', fontWeight: '700' }}>PROCESS</Button>
                            <Button variant="link" className="p-0" onClick={() => { setSelectedPayout(payout); setShowRejectModal(true); }} style={{ color: COLORS.textMuted, textDecoration: 'none', fontSize: '0.8rem', fontWeight: '500' }}>REJECT</Button>
                          </>
                        ) : (
                          <Button variant="link" className="p-0" style={{ color: COLORS.textMuted, textDecoration: 'none', fontSize: '0.8rem', fontWeight: '500' }}>DETAILS</Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" style={{ padding: '3rem', textAlign: 'center', color: COLORS.textMuted, fontSize: '0.9rem' }}>No payouts found</td>
                </tr>
              )}
            </tbody>
          </Table>
        </div>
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
              <p>Verify bank details for <strong>{selectedPayout?.policyholder}</strong></p>
              <div className="p-3 rounded mb-3" style={{ backgroundColor: COLORS.bg, border: `1px solid ${COLORS.border}` }}>
                <div>Bank: {selectedPayout?.bankDetails?.bankName}</div>
                <div>Account: {selectedPayout?.bankDetails?.accountNumber}</div>
              </div>
              <div className="d-flex gap-2 justify-content-end">
                <Button variant="link" onClick={() => setShowPaymentModal(false)} style={{ color: COLORS.textMuted, textDecoration: 'none' }}>Cancel</Button>
                <Button onClick={processPayment} style={{ backgroundColor: COLORS.primary, border: 'none', padding: '0.4rem 1.2rem' }}>Confirm & Pay</Button>
              </div>
            </div>
          )}
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default PayoutDashboard;