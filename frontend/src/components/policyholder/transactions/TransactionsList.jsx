import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Row, Col, Form, Button, Card, Badge } from 'react-bootstrap';
import { FileEarmarkSpreadsheet } from 'react-bootstrap-icons';
import { formatCurrency } from '../../../utils/formatters';
import axios from 'axios';



const TransactionsList = ({ userId }) => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterDate, setFilterDate] = useState('all');

  // Mock data - Replace with API call
  const [transactions, setTransactions] = useState([
    {
      transactionId: "TXN-991103",
      claimId: "CLM-77823",
      policyholderId: "CW-2025-4421",
      amount: 114000,
      status: "success",
      paymentDetails: {
        method: "NEFT",
        bankName: "Axis Bank",
        utrNumber: "AXISN24091500123",
        processedDate: "2024-09-15T10:30:00Z"
      },
      failureReason: null
    },
    {
      transactionId: "TXN-991104",
      claimId: "CLM-77824",
      policyholderId: "CW-2025-4421",
      amount: 45000,
      status: "rejected",
      paymentDetails: {
        method: "RTGS",
        bankName: "Axis Bank",
        utrNumber: null,
        processedDate: "2025-01-20T14:45:00Z"
      },
      failureReason: "Invalid IFSC Code"
    },
    {
      transactionId: "TXN-991105",
      claimId: "CLM-77825",
      policyholderId: "CW-2025-4421",
      amount: 0,
      status: "pending",
      paymentDetails: null,
      failureReason: null
    }
  ]);


  //transactions fetching
  useEffect( ()=>{
    const fetchDetails = async () => {
      const res = await axios.get(`http://localhost:5000/allTransactions?policyholderId=${userId}`);
      setTransactions(res.data);
    }
    if( userId!="" ) fetchDetails();
  }, [userId] )



  // Filter logic
  const filteredTransactions = transactions.filter(transaction => {
    const matchesSearch =
      transaction.transactionId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.paymentDetails.utrNumber.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      filterStatus === 'all' ||
      transaction.status.toLowerCase() === filterStatus.toLowerCase();

    // Date filter logic
    let matchesDate = true;
    if (filterDate !== 'all') {
      const transactionDate = new Date(transaction.paymentDetails.processedDate);
      const today = new Date();
      const thirtyDaysAgo = new Date(today.setDate(today.getDate() - 30));

      if (filterDate === 'recent') {
        matchesDate = transactionDate >= thirtyDaysAgo;
      }
    }

    return matchesSearch && matchesStatus && matchesDate;
  });

  const handleViewTransaction = (transactionId) => {
    navigate('/policyholder/transactions/' + transactionId);
  };

  const getStatusBadge = (status) => {
    if (status === 'success') {
      return <Badge bg="success">{status}</Badge>;
    } else if (status === 'rejected') {
      return <Badge bg="danger">{status}</Badge>;
    } else {
      return <Badge bg="warning">{status}</Badge>;
    }
  };

  const getStatusIcon = (status) => {
    if (status === 'success') {
      return <span className="status-icon success">✓</span>;
    } else {
      return <span className="status-icon failed">✕</span>;
    }
  };

  const totalAmount = transactions.reduce((acc, t) => acc + (t.amount || 0), 0);
  

  return (
    <>
      <style>{`\n/* TRANSACTIONS COMPONENT INLINE STYLES */\n.transactions-container { background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%); min-height:100vh; }\n.transactions-header { background:white; padding:20px; border-radius:8px; box-shadow:0 2px 8px rgba(0,0,0,0.08); }\n.transactions-header h2 { color:#f57c00; font-size:28px; margin-bottom:20px; }\n.search-input, .filter-select { border:2px solid #e0e0e0; padding:10px 15px; font-size:14px; border-radius:6px; }\n.stat-card { border-radius:12px; }\n.transaction-card { border-radius:12px; overflow:hidden; transition:all 0.3s ease; background:white; border:1px solid #e8e8e8 !important; position:relative; }\n.transaction-card::before { content:''; position:absolute; top:0; left:0; width:4px; height:100%; background: linear-gradient(180deg,#f57c00,#e65100); }\n.transaction-card:hover { transform: translateY(-4px); box-shadow:0 12px 24px rgba(245,124,0,0.15) !important; }\n.transaction-id { color:#f57c00; font-size:18px; }\n.status-icon { display:inline-flex; align-items:center; justify-content:center; width:40px; height:40px; border-radius:50%; font-size:20px; font-weight:bold; margin-bottom:8px; }\n.status-icon.success { background-color: rgba(40,167,69,0.1); color:#28a745; }\n.status-icon.failed { background-color: rgba(220,53,69,0.1); color:#dc3545; }\n.btn-view-transaction { border:2px solid #f57c00; color:#f57c00; padding:10px 15px; }\n.empty-state { padding:60px 20px; background:white; border-radius:12px; box-shadow:0 2px 8px rgba(0,0,0,0.08); }\n@media (max-width:768px){ .transactions-header{padding:15px;} .transactions-header h2{font-size:22px;} .transaction-id{font-size:16px;} }\n.badge.bg-success{ background: linear-gradient(135deg,#28a745,#1f7a32) !important; }\n.badge.bg-danger{ background: linear-gradient(135deg,#dc3545,#c82333) !important; }\n`}</style>
      <Container fluid className="transactions-container py-4">
        {/* Header Section */}
        <div className="transactions-header mb-4">
          <h2 className="fw-semibold fs-2 text-dark mb-3">Transaction Logs</h2>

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
                  <option value="success">Successful</option>
                  <option value="rejected">Failed</option>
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
                  {transactions.filter(t => t.status === 'success').length}
                </h4>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="stat-card border-0 shadow-sm bg-danger bg-opacity-10">
              <Card.Body className="p-3">
                <h6 className="text-danger fw-bold mb-1">Failed</h6>
                <h4 className="text-danger mb-0">
                  {transactions.filter(t => t.status === 'rejected').length}
                </h4>
              </Card.Body>
            </Card>
          </Col>
          <Col md={6}>
            <Card className="stat-card border-0 shadow-sm bg-primary bg-opacity-10">
              <Card.Body className="p-3">
                <h6 className="text-primary fw-bold mb-1">Total Amount</h6>
                <h4 className="text-primary mb-0">{formatCurrency(totalAmount)}</h4>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Transactions Cards Section */}
        <Row className="g-4">
          {filteredTransactions.length > 0 ? (
            filteredTransactions.map((transaction) => (
              <Col key={transaction.transactionId} lg={6} className="mb-3">
                <Card className="transaction-card h-100 border-0 shadow-sm hover-shadow">
                  <Card.Body className="p-4">
                    {/* Transaction ID and Status */}
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <div>
                        <h5 className="transaction-id mb-2 fw-bold">{transaction.transactionId}</h5>
                        <p className="transaction-type text-muted small mb-0">{ transaction.policyId  }</p>
                      </div>
                      <div className="text-end">
                        {getStatusIcon(transaction.status)}
                        <br />
                        {getStatusBadge(transaction.status)}
                      </div>
                    </div>

                    {/* Amount Highlight */}
                    <div className="amount-section mb-3 pb-3 border-bottom">
                      <h4 className={`mb-1 ₹{transaction.status === 'Successful' ? 'text-success' : 'text-danger'}`}>
                        {formatCurrency(transaction.amount)}
                      </h4>
                      <p className="detail-label mb-0">Transaction Amount</p>
                    </div>

                    {/* Transaction Details */}
                    <div className="transaction-details mb-3 pb-3 border-bottom">
                      <Row className="g-2">
                        <Col xs={6}>
                          <p className="detail-label mb-1">Date & Time</p>
                          <p className="detail-value small">{transaction.paymentDetails ?. 
                                  processedDate ? 
                                  new Date(transaction.paymentDetails.processedDate).toLocaleDateString() 
                                  : 'Pending'
                        }</p>
                        </Col>
                        <Col xs={6}>
                          <p className="detail-label mb-1">Reference</p>
                          <p className="detail-value small fw-bold">{transaction.paymentDetails?.utrNumber || "No Reference available"}</p>
                        </Col>
                        <Col xs={6}>
                          <p className="detail-label mb-1">Bank Account</p>
                          <p className="detail-value small">{transaction.paymentDetails?.bankName}</p>
                        </Col>
                        <Col xs={6}>
                          <p className="detail-label mb-1">Policy ID</p>
                          <p className="detail-value small">{transaction.policyId}</p>
                        </Col>
                        <Col xs={12}>
                          <p className="detail-label mb-1">Description</p>
                          <p className="detail-value small">{transaction.failureReason || "Transaction Successful"}</p>
                        </Col>
                      </Row>
                    </div>

                    {/* View Button with Icon */}
                    <div className="d-grid">
                      <Button
                        variant="outline-primary"
                        onClick={() => handleViewTransaction(transaction.transactionId)}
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
