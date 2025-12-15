import React, { useState } from 'react';
import { Container, Row, Col, Card, Table, Badge, Button } from 'react-bootstrap';

const AdminDashboard = () => {
  // Sample data
  const [stats] = useState({
    totalClaims: 150,
    pendingClaims: 45,
    approvedClaims: 98,
    rejectedClaims: 7,
    totalPayout: '$2,450,000'
  });

  const [recentClaims] = useState([
    { id: 'CLM001', policyholder: 'John Doe', amount: '$5000', status: 'Pending', date: '2023-10-01' },
    { id: 'CLM002', policyholder: 'Jane Smith', amount: '$12000', status: 'Approved', date: '2023-10-02' },
    { id: 'CLM003', policyholder: 'Bob Johnson', amount: '$8000', status: 'Under Review', date: '2023-10-03' },
    { id: 'CLM004', policyholder: 'Alice Brown', amount: '$3000', status: 'Rejected', date: '2023-10-04' }
  ]);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Pending': return 'warning';
      case 'Approved': return 'success';
      case 'Rejected': return 'danger';
      case 'Under Review': return 'info';
      default: return 'secondary';
    }
  };

  return (
    <Container style={{ padding: '20px' }}>
      <h2 style={{ marginBottom: '20px', color: '#007bff' }}>Admin Dashboard</h2>
      <Row style={{ marginBottom: '30px' }}>
        <Col md={3}>
          <Card style={{ textAlign: 'center', borderTop: '4px solid #007bff' }}>
            <Card.Body>
              <h4>{stats.totalClaims}</h4>
              <p>Total Claims</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card style={{ textAlign: 'center', borderTop: '4px solid #ffc107' }}>
            <Card.Body>
              <h4>{stats.pendingClaims}</h4>
              <p>Pending Claims</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card style={{ textAlign: 'center', borderTop: '4px solid #28a745' }}>
            <Card.Body>
              <h4>{stats.approvedClaims}</h4>
              <p>Approved Claims</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card style={{ textAlign: 'center', borderTop: '4px solid #dc3545' }}>
            <Card.Body>
              <h4>{stats.rejectedClaims}</h4>
              <p>Rejected Claims</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <Row>
        <Col md={8}>
          <Card>
            <Card.Header style={{ backgroundColor: '#007bff', color: 'white' }}>Recent Claims</Card.Header>
            <Card.Body>
              <Table striped bordered hover responsive>
                <thead>
                  <tr>
                    <th>Claim ID</th>
                    <th>Policyholder</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {recentClaims.map((claim) => (
                    <tr key={claim.id}>
                      <td>{claim.id}</td>
                      <td>{claim.policyholder}</td>
                      <td>{claim.amount}</td>
                      <td><Badge bg={getStatusBadge(claim.status)}>{claim.status}</Badge></td>
                      <td>{claim.date}</td>
                      <td>
                        <Button variant="outline-primary" size="sm">View</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card style={{ marginBottom: '20px' }}>
            <Card.Header style={{ backgroundColor: '#28a745', color: 'white' }}>Total Payout</Card.Header>
            <Card.Body style={{ textAlign: 'center' }}>
              <h3 style={{ color: '#28a745' }}>{stats.totalPayout}</h3>
              <p>This month</p>
            </Card.Body>
          </Card>
          <Card>
            <Card.Header style={{ backgroundColor: '#ffc107', color: 'black' }}>Quick Actions</Card.Header>
            <Card.Body>
              <Button variant="primary" className="w-100 mb-2">Process Pending Claims</Button>
              <Button variant="secondary" className="w-100 mb-2">Generate Reports</Button>
              <Button variant="info" className="w-100">View Fraud Alerts</Button>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default AdminDashboard;
