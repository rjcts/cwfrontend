import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Row, Col, Form, Button, Card, Badge } from 'react-bootstrap';
import { FileEarmarkCheck } from 'react-bootstrap-icons';

const ClaimsList = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  // Mock data - Replace with API call
  const [claims] = useState([
    {
      id: 'CLA-2025-001',
      policyId: 'POL-2025-001',
      status: 'Approved',
      claimAmount: '$5,000.00',
      approvedAmount: '$4,800.00',
      submissionDate: '01/15/2025',
      approvalDate: '01/25/2025',
      provider: 'Central Hospital',
      treatmentType: 'Hospitalization',
      claimStatus: 'completed'
    },
    {
      id: 'CLA-2025-002',
      policyId: 'POL-2025-002',
      status: 'In-Progress',
      claimAmount: '$3,500.00',
      approvedAmount: 'Pending',
      submissionDate: '02/01/2025',
      approvalDate: 'Under Review',
      provider: 'City Medical Center',
      treatmentType: 'Outpatient Surgery',
      claimStatus: 'pending'
    },
    {
      id: 'CLA-2025-003',
      policyId: 'POL-2025-001',
      status: 'Rejected',
      claimAmount: '$2,000.00',
      approvedAmount: '$0.00',
      submissionDate: '01/20/2025',
      approvalDate: '02/05/2025',
      provider: 'Wellness Center',
      treatmentType: 'Preventive Care',
      claimStatus: 'rejected'
    },
    {
      id: 'CLA-2025-004',
      policyId: 'POL-2025-003',
      status: 'Approved',
      claimAmount: '$8,500.00',
      approvedAmount: '$8,000.00',
      submissionDate: '02/10/2025',
      approvalDate: '02/15/2025',
      provider: 'Senior Care Hospital',
      treatmentType: 'Specialized Treatment',
      claimStatus: 'completed'
    },
    {
      id: 'CLA-2025-005',
      policyId: 'POL-2025-002',
      status: 'In-Progress',
      claimAmount: '$1,500.00',
      approvedAmount: 'Pending',
      submissionDate: '02/18/2025',
      approvalDate: 'Under Review',
      provider: 'Diagnostic Center',
      treatmentType: 'Lab Tests',
      claimStatus: 'pending'
    }
  ]);

  // Filter logic
  const filteredClaims = claims.filter(claim => {
    const matchesSearch =
      claim.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      claim.policyId.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      filterStatus === 'all' ||
      claim.status.toLowerCase() === filterStatus.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  const handleViewClaim = (claimId) => {
    navigate('/claim-details', { state: { claimId } });
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Approved':
        return <Badge bg="success">{status}</Badge>;
      case 'In-Progress':
        return <Badge bg="info">{status}</Badge>;
      case 'Rejected':
        return <Badge bg="danger">{status}</Badge>;
      default:
        return <Badge bg="secondary">{status}</Badge>;
    }
  };

  const getProgressPercentage = (status) => {
    switch (status) {
      case 'Approved':
        return 100;
      case 'In-Progress':
        return 60;
      case 'Rejected':
        return 0;
      default:
        return 0;
    }
  };

  const getProgressVariant = (status) => {
    switch (status) {
      case 'Approved':
        return 'success';
      case 'In-Progress':
        return 'info';
      case 'Rejected':
        return 'danger';
      default:
        return 'secondary';
    }
  };

  return (
    <>
      <style>{`\n/* CLAIMS COMPONENT INLINE STYLES */\n.claims-container { background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%); min-height: 100vh; }\n.claims-header { background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }\n.claims-header h2 { color: #d32f2f; font-size: 28px; margin-bottom: 20px; }\n.search-input, .filter-select { border:2px solid #e0e0e0; padding:10px 15px; font-size:14px; border-radius:6px; transition: all 0.3s ease; }\n.search-input:focus, .filter-select:focus { border-color:#d32f2f; box-shadow:0 0 0 0.2rem rgba(211,47,47,0.25); outline:none; }\n.stat-card { border-radius:12px; }\n.claim-card { border-radius:12px; overflow:hidden; transition: all 0.3s ease; background:white; border:1px solid #e8e8e8 !important; position: relative; }\n.claim-card::before { content:''; position:absolute; top:0; left:0; width:4px; height:100%; background: linear-gradient(180deg,#d32f2f,#1976d2); }\n.claim-card:hover { transform: translateY(-4px); box-shadow:0 12px 24px rgba(211,47,47,0.15) !important; }\n.claim-id { color:#d32f2f; font-size:18px; }\n.detail-label { font-size:11px; color:#999; font-weight:600; text-transform:uppercase; }\n.progress { border-radius:10px; background-color:#e8e8e8; overflow:hidden; }\n.btn-view-claim { border:2px solid #d32f2f; color:#d32f2f; padding:10px 15px; }\n.empty-state { padding:60px 20px; background:white; border-radius:12px; box-shadow:0 2px 8px rgba(0,0,0,0.08); }\n@media (max-width:768px){ .claims-header{padding:15px;} .claims-header h2{font-size:22px;} .claim-id{font-size:16px;} }\n.progress-bar.bg-success { background: linear-gradient(90deg,#28a745,#1f7a32) !important; }\n.progress-bar.bg-info { background: linear-gradient(90deg,#1976d2,#1565c0) !important;}\n.progress-bar.bg-danger { background: linear-gradient(90deg,#d32f2f,#b71c1c) !important;}\n`}</style>
      <Container fluid className="claims-container py-4">
      {/* Header Section */}
      <div className="claims-header mb-4">
        <h2 className="fw-bold text-dark mb-3">My Claims</h2>

        {/* Search and Filter Bar */}
        <Row className="g-3 mb-4">
          <Col md={6}>
            <Form.Group>
              <Form.Control
                type="text"
                placeholder="Search by Claim ID or Policy ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </Form.Group>
          </Col>

          <Col md={6}>
            <Form.Group>
              <Form.Select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="filter-select"
              >
                <option value="all">All Claims</option>
                <option value="Approved">Approved</option>
                <option value="In-Progress">In-Progress</option>
                <option value="Rejected">Rejected</option>
              </Form.Select>
            </Form.Group>
          </Col>
        </Row>
      </div>

      {/* Claims Summary Stats */}
      <Row className="g-3 mb-4">
        <Col md={4}>
          <Card className="stat-card border-0 shadow-sm bg-success bg-opacity-10">
            <Card.Body className="p-3">
              <h6 className="text-success fw-bold mb-1">Approved</h6>
              <h4 className="text-success mb-0">
                {claims.filter(c => c.status === 'Approved').length}
              </h4>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="stat-card border-0 shadow-sm bg-info bg-opacity-10">
            <Card.Body className="p-3">
              <h6 className="text-info fw-bold mb-1">In-Progress</h6>
              <h4 className="text-info mb-0">
                {claims.filter(c => c.status === 'In-Progress').length}
              </h4>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="stat-card border-0 shadow-sm bg-danger bg-opacity-10">
            <Card.Body className="p-3">
              <h6 className="text-danger fw-bold mb-1">Rejected</h6>
              <h4 className="text-danger mb-0">
                {claims.filter(c => c.status === 'Rejected').length}
              </h4>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Claims Cards Section */}
      <Row className="g-4">
        {filteredClaims.length > 0 ? (
          filteredClaims.map((claim) => (
            <Col key={claim.id} lg={6} className="mb-3">
              <Card className="claim-card h-100 border-0 shadow-sm hover-shadow">
                <Card.Body className="p-4">
                  {/* Claim ID and Status */}
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div>
                      <h5 className="claim-id mb-2 fw-bold">{claim.id}</h5>
                      <p className="claim-policy text-muted small mb-0">Policy: {claim.policyId}</p>
                    </div>
                    {getStatusBadge(claim.status)}
                  </div>

                  {/* Progress Bar */}
                  <div className="progress mb-3" style={{ height: '6px' }}>
                    <div
                      className={`progress-bar bg-${getProgressVariant(claim.status)}`}
                      role="progressbar"
                      style={{ width: `${getProgressPercentage(claim.status)}%` }}
                      aria-valuenow={getProgressPercentage(claim.status)}
                      aria-valuemin="0"
                      aria-valuemax="100"
                    />
                  </div>

                  {/* Claim Details */}
                  <div className="claim-details mb-3 pb-3 border-bottom">
                    <Row className="g-2">
                      <Col xs={6}>
                        <p className="detail-label mb-1">Provider</p>
                        <p className="detail-value small">{claim.provider}</p>
                      </Col>
                      <Col xs={6}>
                        <p className="detail-label mb-1">Treatment Type</p>
                        <p className="detail-value small">{claim.treatmentType}</p>
                      </Col>
                      <Col xs={6}>
                        <p className="detail-label mb-1">Claim Amount</p>
                        <p className="detail-value text-primary fw-bold">{claim.claimAmount}</p>
                      </Col>
                      <Col xs={6}>
                        <p className="detail-label mb-1">
                          {claim.status === 'Rejected' ? 'Decision' : 'Approved Amount'}
                        </p>
                        <p className="detail-value fw-bold">
                          <span
                            className={
                              claim.status === 'Approved'
                                ? 'text-success'
                                : claim.status === 'Rejected'
                                ? 'text-danger'
                                : 'text-warning'
                            }
                          >
                            {claim.approvedAmount}
                          </span>
                        </p>
                      </Col>
                      <Col xs={6}>
                        <p className="detail-label mb-1">Submission Date</p>
                        <p className="detail-value small">{claim.submissionDate}</p>
                      </Col>
                      <Col xs={6}>
                        <p className="detail-label mb-1">Decision Date</p>
                        <p className="detail-value small">{claim.approvalDate}</p>
                      </Col>
                    </Row>
                  </div>

                  {/* View Button with Icon */}
                  <div className="d-grid">
                    <Button
                      variant="outline-primary"
                      onClick={() => handleViewClaim(claim.id)}
                      className="btn-view-claim"
                      title="View detailed claim summary and documents"
                    >
                      <FileEarmarkCheck size={18} className="me-2" />
                      View Claim Summary
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))
        ) : (
          <Col xs={12}>
            <div className="empty-state text-center py-5">
              <h4 className="text-muted">No Claims Found</h4>
              <p className="text-secondary mb-3">
                {searchTerm
                  ? 'Try adjusting your search criteria'
                  : 'No claims match the selected filters'}
              </p>
            </div>
          </Col>
        )}
      </Row>
    </Container>
    </>
  );
};

export default ClaimsList;