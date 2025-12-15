import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Row, Col, Form, Button, Card, Badge } from 'react-bootstrap';
import { FileEarmarkSpreadsheet } from 'react-bootstrap-icons';

const TransactionsList = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterDate, setFilterDate] = useState('all');

  // Mock data - Replace with API call
  const [transactions] = useState([
    {
      id: 'TXN-2025-001',
      type: 'Claim Payout',
      claimId: 'CLA-2025-001',
      policyId: 'POL-2025-001',
      status: 'Successful',
      amount: '$4,800.00',
      date: '01/25/2025',
      time: '10:30 AM',
      description: 'Claim settlement transferred to bank account',
      bankAccount: '****4567',
      transactionRef: 'REF-2025001'
    },
    {
      id: 'TXN-2025-002',
      type: 'Premium Payment',
      claimId: 'N/A',
      policyId: 'POL-2025-001',
      status: 'Successful',
      amount: '$299.00',
      date: '02/01/2025',
      time: '02:15 PM',
      description: 'Monthly premium deduction via auto-pay',
      bankAccount: '****4567',
      transactionRef: 'REF-2025002'
    },
    {
      id: 'TXN-2025-003',
      type: 'Claim Payout',
      claimId: 'CLA-2024-050',
      policyId: 'POL-2025-002',
      status: 'Failed',
      amount: '$3,500.00',
      date: '02/10/2025',
      time: '03:45 PM',
      description: 'Bank account validation failed - retry scheduled',
      bankAccount: '****8901',
      transactionRef: 'REF-2025003'
    },
    {
      id: 'TXN-2025-004',
      type: 'Refund',
      claimId: 'CLA-2025-003',
      policyId: 'POL-2025-001',
      status: 'Successful',
      amount: '$2,000.00',
      date: '02/05/2025',
      time: '11:20 AM',
      description: 'Claim rejection refund processed',
      bankAccount: '****4567',
      transactionRef: 'REF-2025004'
    },
    {
      id: 'TXN-2025-005',
      type: 'Premium Payment',
      claimId: 'N/A',
      policyId: 'POL-2025-002',
      status: 'Failed',
      amount: '$599.00',
      date: '02/15/2025',
      time: '09:30 AM',
      description: 'Insufficient funds in registered bank account',
      bankAccount: '****8901',
      transactionRef: 'REF-2025005'
    },
    {
      id: 'TXN-2025-006',
      type: 'Claim Payout',
      claimId: 'CLA-2025-004',
      policyId: 'POL-2025-003',
      status: 'Successful',
      amount: '$8,000.00',
      date: '02/15/2025',
      time: '04:00 PM',
      description: 'Specialized treatment reimbursement completed',
      bankAccount: '****5678',
      transactionRef: 'REF-2025006'
    }
  ]);

  // Filter logic
  const filteredTransactions = transactions.filter(transaction => {
    const matchesSearch =
      transaction.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.transactionRef.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      filterStatus === 'all' ||
      transaction.status.toLowerCase() === filterStatus.toLowerCase();

    // Date filter logic
    let matchesDate = true;
    if (filterDate !== 'all') {
      const transactionDate = new Date(transaction.date);
      const today = new Date();
      const thirtyDaysAgo = new Date(today.setDate(today.getDate() - 30));

      if (filterDate === 'recent') {
        matchesDate = transactionDate >= thirtyDaysAgo;
      }
    }

    return matchesSearch && matchesStatus && matchesDate;
  });

  const handleViewTransaction = (transactionId) => {
    navigate('/transaction-details', { state: { transactionId } });
  };

  const getStatusBadge = (status) => {
    if (status === 'Successful') {
      return <Badge bg="success">{status}</Badge>;
    } else if (status === 'Failed') {
      return <Badge bg="danger">{status}</Badge>;
    } else {
      return <Badge bg="warning">{status}</Badge>;
    }
  };

  const getStatusIcon = (status) => {
    if (status === 'Successful') {
      return <span className="status-icon success">✓</span>;
    } else {
      return <span className="status-icon failed">✕</span>;
    }
  };

  const getTotalAmount = (status) => {
    return transactions
      .filter(t => filterStatus === 'all' || t.status.toLowerCase() === filterStatus.toLowerCase())
      .reduce((sum, t) => {
        const amount = parseFloat(t.amount.replace('$', '').replace(',', ''));
        return sum + amount;
      }, 0)
      .toFixed(2);
  };

  return (
    <>
      <style>{`\n/* TRANSACTIONS COMPONENT INLINE STYLES */\n.transactions-container { background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%); min-height:100vh; }\n.transactions-header { background:white; padding:20px; border-radius:8px; box-shadow:0 2px 8px rgba(0,0,0,0.08); }\n.transactions-header h2 { color:#f57c00; font-size:28px; margin-bottom:20px; }\n.search-input, .filter-select { border:2px solid #e0e0e0; padding:10px 15px; font-size:14px; border-radius:6px; }\n.stat-card { border-radius:12px; }\n.transaction-card { border-radius:12px; overflow:hidden; transition:all 0.3s ease; background:white; border:1px solid #e8e8e8 !important; position:relative; }\n.transaction-card::before { content:''; position:absolute; top:0; left:0; width:4px; height:100%; background: linear-gradient(180deg,#f57c00,#e65100); }\n.transaction-card:hover { transform: translateY(-4px); box-shadow:0 12px 24px rgba(245,124,0,0.15) !important; }\n.transaction-id { color:#f57c00; font-size:18px; }\n.status-icon { display:inline-flex; align-items:center; justify-content:center; width:40px; height:40px; border-radius:50%; font-size:20px; font-weight:bold; margin-bottom:8px; }\n.status-icon.success { background-color: rgba(40,167,69,0.1); color:#28a745; }\n.status-icon.failed { background-color: rgba(220,53,69,0.1); color:#dc3545; }\n.btn-view-transaction { border:2px solid #f57c00; color:#f57c00; padding:10px 15px; }\n.empty-state { padding:60px 20px; background:white; border-radius:12px; box-shadow:0 2px 8px rgba(0,0,0,0.08); }\n@media (max-width:768px){ .transactions-header{padding:15px;} .transactions-header h2{font-size:22px;} .transaction-id{font-size:16px;} }\n.badge.bg-success{ background: linear-gradient(135deg,#28a745,#1f7a32) !important; }\n.badge.bg-danger{ background: linear-gradient(135deg,#dc3545,#c82333) !important; }\n`}</style>
      <Container fluid className="transactions-container py-4">
      {/* Header Section */}
      <div className="transactions-header mb-4">
        <h2 className="fw-bold text-dark mb-3">Transaction Logs</h2>

        {/* Search and Filter Bar */}
        <Row className="g-3 mb-4">
          <Col md={6}>
            <Form.Group>
              <Form.Control
                type="text"
                placeholder="Search by Transaction ID or Reference..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </Form.Group>
          </Col>

          <Col md={3}>
            <Form.Group>
              <Form.Select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="filter-select"
              >
                <option value="all">All Transactions</option>
                <option value="Successful">Successful</option>
                <option value="Failed">Failed</option>
              </Form.Select>
            </Form.Group>
          </Col>

          <Col md={3}>
            <Form.Group>
              <Form.Select
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className="filter-select"
              >
                <option value="all">All Dates</option>
                <option value="recent">Last 30 Days</option>
              </Form.Select>
            </Form.Group>
          </Col>
        </Row>
      </div>

      {/* Transaction Summary Stats */}
      <Row className="g-3 mb-4">
        <Col md={3}>
          <Card className="stat-card border-0 shadow-sm bg-success bg-opacity-10">
            <Card.Body className="p-3">
              <h6 className="text-success fw-bold mb-1">Successful</h6>
              <h4 className="text-success mb-0">
                {transactions.filter(t => t.status === 'Successful').length}
              </h4>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="stat-card border-0 shadow-sm bg-danger bg-opacity-10">
            <Card.Body className="p-3">
              <h6 className="text-danger fw-bold mb-1">Failed</h6>
              <h4 className="text-danger mb-0">
                {transactions.filter(t => t.status === 'Failed').length}
              </h4>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6}>
          <Card className="stat-card border-0 shadow-sm bg-primary bg-opacity-10">
            <Card.Body className="p-3">
              <h6 className="text-primary fw-bold mb-1">Total Amount</h6>
              <h4 className="text-primary mb-0">${getTotalAmount(filterStatus)}</h4>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Transactions Cards Section */}
      <Row className="g-4">
        {filteredTransactions.length > 0 ? (
          filteredTransactions.map((transaction) => (
            <Col key={transaction.id} lg={6} className="mb-3">
              <Card className="transaction-card h-100 border-0 shadow-sm hover-shadow">
                <Card.Body className="p-4">
                  {/* Transaction ID and Status */}
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div>
                      <h5 className="transaction-id mb-2 fw-bold">{transaction.id}</h5>
                      <p className="transaction-type text-muted small mb-0">{transaction.type}</p>
                    </div>
                    <div className="text-end">
                      {getStatusIcon(transaction.status)}
                      <br />
                      {getStatusBadge(transaction.status)}
                    </div>
                  </div>

                  {/* Amount Highlight */}
                  <div className="amount-section mb-3 pb-3 border-bottom">
                    <h4 className={`mb-1 ${transaction.status === 'Successful' ? 'text-success' : 'text-danger'}`}>
                      {transaction.amount}
                    </h4>
                    <p className="detail-label mb-0">Transaction Amount</p>
                  </div>

                  {/* Transaction Details */}
                  <div className="transaction-details mb-3 pb-3 border-bottom">
                    <Row className="g-2">
                      <Col xs={6}>
                        <p className="detail-label mb-1">Date & Time</p>
                        <p className="detail-value small">{transaction.date} • {transaction.time}</p>
                      </Col>
                      <Col xs={6}>
                        <p className="detail-label mb-1">Reference</p>
                        <p className="detail-value small fw-bold">{transaction.transactionRef}</p>
                      </Col>
                      <Col xs={6}>
                        <p className="detail-label mb-1">Bank Account</p>
                        <p className="detail-value small">{transaction.bankAccount}</p>
                      </Col>
                      <Col xs={6}>
                        <p className="detail-label mb-1">Policy ID</p>
                        <p className="detail-value small">{transaction.policyId}</p>
                      </Col>
                      <Col xs={12}>
                        <p className="detail-label mb-1">Description</p>
                        <p className="detail-value small">{transaction.description}</p>
                      </Col>
                    </Row>
                  </div>

                  {/* View Button with Icon */}
                  <div className="d-grid">
                    <Button
                      variant="outline-primary"
                      onClick={() => handleViewTransaction(transaction.id)}
                      className="btn-view-transaction"
                      title="View detailed transaction summary"
                    >
                      <FileEarmarkSpreadsheet size={18} className="me-2" />
                      View Details
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))
        ) : (
          <Col xs={12}>
            <div className="empty-state text-center py-5">
              <h4 className="text-muted">No Transactions Found</h4>
              <p className="text-secondary mb-3">
                {searchTerm
                  ? 'Try adjusting your search criteria'
                  : 'No transactions match the selected filters'}
              </p>
            </div>
          </Col>
        )}
      </Row>
    </Container>
    </>
  );
};

export default TransactionsList;
