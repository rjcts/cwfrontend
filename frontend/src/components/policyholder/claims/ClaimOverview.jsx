import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Badge, Button, Spinner, Alert, Table } from 'react-bootstrap';

const ClaimOverview = () => {
  const { claimId } = useParams();
  const navigate = useNavigate();

  const [claim, setClaim] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchClaimData = async () => {
      try {
        setLoading(true);

        // Fetch claim by claimId
        const response = await fetch(`http://localhost:5000/allClaims?claimId=${claimId}`);
        const data = await response.json();

        if (!data || data.length === 0) {
          setError('Claim not found');
          setLoading(false);
          return;
        }

        setClaim(data[0]);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching claim data:', err);
        setError('Failed to load claim data');
        setLoading(false);
      }
    };

    if (claimId) {
      fetchClaimData();
    }
  }, [claimId]);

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

  const formatFileSize = (bytes) => {
    if (!bytes) return 'N/A';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  const getStatusColor = (status) => {
    const colors = {
      'Success': '#2e7d32',
      'Approved': '#2e7d32',
      'Pending': '#f57c00',
      'Rejected': '#d32f2f',
      'InReview': '#1976d2'
    };
    return colors[status] || '#666';
  };

  if (loading) {
    return (
      <Container className="mt-5 text-center">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3" style={{ color: '#666' }}>Loading claim details...</p>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="mt-5" style={{ maxWidth: '1200px' }}>
        <Alert variant="danger" style={{ border: '1px solid #f5c2c7', borderRadius: '8px' }}>
          <Alert.Heading>Error</Alert.Heading>
          <p>{error}</p>
          <Button
            variant="outline-danger"
            onClick={() => navigate('/policyholder/claims')}
            style={{ fontSize: '0.9rem' }}
          >
            Back to Claims
          </Button>
        </Alert>
      </Container>
    );
  }

  if (!claim) {
    return (
      <Container className="mt-5">
        <Alert variant="warning">
          <p>Claim not found</p>
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="mt-5 mb-5" style={{ maxWidth: '1200px' }}>
      {/* Header */}
      <div className="mb-4 d-flex justify-content-between align-items-start">
        <div>
          <h2 className="mb-1" style={{ fontSize: '1.75rem', fontWeight: '600', color: '#1a1a1a' }}>
            Claim Details
          </h2>
          <p className="text-muted mb-0" style={{ fontSize: '0.95rem' }}>
            {claim.claimId}
          </p>
        </div>
        <Badge
          bg=""
          style={{
            backgroundColor: getStatusColor(claim.status),
            color: 'white',
            fontSize: '0.9rem',
            padding: '0.5rem 1rem',
            fontWeight: '500',
            borderRadius: '6px'
          }}
        >
          {claim.status}
        </Badge>
      </div>

      {/* Summary Cards */}
      <Row className="g-3 mb-4">
        <Col md={3}>
          <Card className="border" style={{ borderRadius: '8px', borderColor: '#e0e0e0' }}>
            <Card.Body className="p-3">
              <p className="text-muted mb-1" style={{ fontSize: '0.8rem', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Claimed Amount
              </p>
              <h5 className="mb-0" style={{ fontSize: '1.25rem', fontWeight: '600', color: '#1a1a1a' }}>
                {formatCurrency(claim.billing?.claimedAmount || 0)}
              </h5>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="border" style={{ borderRadius: '8px', borderColor: '#e0e0e0' }}>
            <Card.Body className="p-3">
              <p className="text-muted mb-1" style={{ fontSize: '0.8rem', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Approved Amount
              </p>
              <h5 className="mb-0" style={{ fontSize: '1.25rem', fontWeight: '600', color: '#2e7d32' }}>
                {formatCurrency(claim.billing?.approvedAmount || 0)}
              </h5>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="border" style={{ borderRadius: '8px', borderColor: '#e0e0e0' }}>
            <Card.Body className="p-3">
              <p className="text-muted mb-1" style={{ fontSize: '0.8rem', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Admission Date
              </p>
              <h5 className="mb-0" style={{ fontSize: '1.25rem', fontWeight: '600', color: '#1a1a1a' }}>
                {formatDate(claim.hospitalDetails?.admissionDate)}
              </h5>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="border" style={{ borderRadius: '8px', borderColor: '#e0e0e0' }}>
            <Card.Body className="p-3">
              <p className="text-muted mb-1" style={{ fontSize: '0.8rem', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Policy Number
              </p>
              <h5 className="mb-0" style={{ fontSize: '1.25rem', fontWeight: '600', color: '#1a1a1a' }}>
                {claim.policyNumber}
              </h5>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Patient & Treatment Information */}
      <Card className="border mb-4" style={{ borderRadius: '8px', borderColor: '#e0e0e0' }}>
        <Card.Header className="bg-white" style={{ borderBottom: '1px solid #e0e0e0', padding: '1.25rem' }}>
          <h5 className="mb-0" style={{ fontSize: '1.1rem', fontWeight: '600', color: '#1a1a1a' }}>
            Patient & Treatment Information
          </h5>
        </Card.Header>
        <Card.Body style={{ padding: '1.5rem' }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '1.5rem'
          }}>
            <div>
              <p className="mb-2" style={{ fontSize: '0.875rem', color: '#666' }}>Patient Name</p>
              <p className="mb-0" style={{ fontSize: '0.95rem', fontWeight: '500', color: '#1a1a1a' }}>
                {claim.patientName}
              </p>
            </div>
            <div>
              <p className="mb-2" style={{ fontSize: '0.875rem', color: '#666' }}>Diagnosis</p>
              <p className="mb-0" style={{ fontSize: '0.95rem', fontWeight: '500', color: '#1a1a1a' }}>
                {claim.treatmentDetails?.diagnosis || 'N/A'}
              </p>
            </div>
            <div>
              <p className="mb-2" style={{ fontSize: '0.875rem', color: '#666' }}>Treatment Type</p>
              <p className="mb-0" style={{ fontSize: '0.95rem', fontWeight: '500', color: '#1a1a1a' }}>
                {claim.treatmentDetails?.treatmentType || 'N/A'}
              </p>
            </div>
            <div>
              <p className="mb-2" style={{ fontSize: '0.875rem', color: '#666' }}>Procedure Performed</p>
              <p className="mb-0" style={{ fontSize: '0.95rem', fontWeight: '500', color: '#1a1a1a' }}>
                {claim.treatmentDetails?.procedurePerformed || 'N/A'}
              </p>
            </div>
            <div>
              <p className="mb-2" style={{ fontSize: '0.875rem', color: '#666' }}>Stay Type</p>
              <p className="mb-0" style={{ fontSize: '0.95rem', fontWeight: '500', color: '#1a1a1a' }}>
                {claim.treatmentDetails?.stayType || 'N/A'}
              </p>
            </div>
            <div>
              <p className="mb-2" style={{ fontSize: '0.875rem', color: '#666' }}>Critical Case</p>
              <p className="mb-0" style={{ fontSize: '0.95rem', fontWeight: '500', color: '#1a1a1a' }}>
                {claim.treatmentDetails?.isCritical ? 'Yes' : 'No'}
              </p>
            </div>
          </div>
        </Card.Body>
      </Card>

      {/* Hospital Details */}
      <Card className="border mb-4" style={{ borderRadius: '8px', borderColor: '#e0e0e0' }}>
        <Card.Header className="bg-white" style={{ borderBottom: '1px solid #e0e0e0', padding: '1.25rem' }}>
          <h5 className="mb-0" style={{ fontSize: '1.1rem', fontWeight: '600', color: '#1a1a1a' }}>
            Hospital Details
          </h5>
        </Card.Header>
        <Card.Body style={{ padding: '1.5rem' }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '1.5rem'
          }}>
            <div>
              <p className="mb-2" style={{ fontSize: '0.875rem', color: '#666' }}>Hospital Name</p>
              <p className="mb-0" style={{ fontSize: '0.95rem', fontWeight: '500', color: '#1a1a1a' }}>
                {claim.hospitalDetails?.name || 'N/A'}
              </p>
            </div>
            <div>
              <p className="mb-2" style={{ fontSize: '0.875rem', color: '#666' }}>City</p>
              <p className="mb-0" style={{ fontSize: '0.95rem', fontWeight: '500', color: '#1a1a1a' }}>
                {claim.hospitalDetails?.city || 'N/A'}
              </p>
            </div>
            <div>
              <p className="mb-2" style={{ fontSize: '0.875rem', color: '#666' }}>Doctor Name</p>
              <p className="mb-0" style={{ fontSize: '0.95rem', fontWeight: '500', color: '#1a1a1a' }}>
                {claim.hospitalDetails?.doctorName || 'N/A'}
              </p>
            </div>
            <div>
              <p className="mb-2" style={{ fontSize: '0.875rem', color: '#666' }}>Admission Date</p>
              <p className="mb-0" style={{ fontSize: '0.95rem', fontWeight: '500', color: '#1a1a1a' }}>
                {formatDate(claim.hospitalDetails?.admissionDate)}
              </p>
            </div>
            <div>
              <p className="mb-2" style={{ fontSize: '0.875rem', color: '#666' }}>Discharge Date</p>
              <p className="mb-0" style={{ fontSize: '0.95rem', fontWeight: '500', color: '#1a1a1a' }}>
                {formatDate(claim.hospitalDetails?.dischargeDate)}
              </p>
            </div>
          </div>
        </Card.Body>
      </Card>

      {/* Billing Details */}
      <Card className="border mb-4" style={{ borderRadius: '8px', borderColor: '#e0e0e0' }}>
        <Card.Header className="bg-white" style={{ borderBottom: '1px solid #e0e0e0', padding: '1.25rem' }}>
          <h5 className="mb-0" style={{ fontSize: '1.1rem', fontWeight: '600', color: '#1a1a1a' }}>
            Billing Details
          </h5>
        </Card.Header>
        <Card.Body style={{ padding: '1.5rem' }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '1.5rem'
          }}>
            <div>
              <p className="mb-2" style={{ fontSize: '0.875rem', color: '#666' }}>Total Bill Amount</p>
              <p className="mb-0" style={{ fontSize: '0.95rem', fontWeight: '500', color: '#1a1a1a' }}>
                {formatCurrency(claim.billing?.totalBillAmount || 0)}
              </p>
            </div>
            <div>
              <p className="mb-2" style={{ fontSize: '0.875rem', color: '#666' }}>Room Rent Per Day</p>
              <p className="mb-0" style={{ fontSize: '0.95rem', fontWeight: '500', color: '#1a1a1a' }}>
                {formatCurrency(claim.billing?.roomRentPerDay || 0)}
              </p>
            </div>
            <div>
              <p className="mb-2" style={{ fontSize: '0.875rem', color: '#666' }}>Claimed Amount</p>
              <p className="mb-0" style={{ fontSize: '0.95rem', fontWeight: '500', color: '#1a1a1a' }}>
                {formatCurrency(claim.billing?.claimedAmount || 0)}
              </p>
            </div>
            <div>
              <p className="mb-2" style={{ fontSize: '0.875rem', color: '#666' }}>Approved Amount</p>
              <p className="mb-0" style={{ fontSize: '0.95rem', fontWeight: '600', color: '#2e7d32' }}>
                {formatCurrency(claim.billing?.approvedAmount || 0)}
              </p>
            </div>
            {claim.billing?.transactionId && (
              <div>
                <p className="mb-2" style={{ fontSize: '0.875rem', color: '#666' }}>Transaction ID</p>
                <p className="mb-0" style={{ fontSize: '0.95rem', fontWeight: '500', color: '#1a1a1a' }}>
                  {claim.billing.transactionId}
                </p>
              </div>
            )}
          </div>
        </Card.Body>
      </Card>

      {/* Uploaded Documents */}
      {claim.attachedDocuments && claim.attachedDocuments.length > 0 && (
        <Card className="border mb-4" style={{ borderRadius: '8px', borderColor: '#e0e0e0' }}>
          <Card.Header className="bg-white" style={{ borderBottom: '1px solid #e0e0e0', padding: '1.25rem' }}>
            <h5 className="mb-0" style={{ fontSize: '1.1rem', fontWeight: '600', color: '#1a1a1a' }}>
              Attached Documents
            </h5>
          </Card.Header>
          <Card.Body style={{ padding: '0' }}>
            <Table className="mb-0" style={{ fontSize: '0.9rem' }}>
              <thead style={{ backgroundColor: '#f8f9fa', borderBottom: '1px solid #e0e0e0' }}>
                <tr>
                  <th style={{ padding: '1rem', fontWeight: '600', color: '#666', fontSize: '0.85rem' }}>Document Name</th>
                  <th style={{ padding: '1rem', fontWeight: '600', color: '#666', fontSize: '0.85rem' }}>Type</th>
                  <th style={{ padding: '1rem', fontWeight: '600', color: '#666', fontSize: '0.85rem' }}>Size</th>
                  <th style={{ padding: '1rem', fontWeight: '600', color: '#666', fontSize: '0.85rem' }}>Uploaded Date</th>
                </tr>
              </thead>
              <tbody>
                {claim.attachedDocuments.map((doc, index) => (
                  <tr key={index} style={{ borderBottom: '1px solid #f0f0f0' }}>
                    <td style={{ padding: '1rem', color: '#1a1a1a' }}>{doc.name}</td>
                    <td style={{ padding: '1rem', color: '#666' }}>{doc.type}</td>
                    <td style={{ padding: '1rem', color: '#666' }}>{formatFileSize(doc.size)}</td>
                    <td style={{ padding: '1rem', color: '#666' }}>{formatDate(doc.uploadedDate)}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card.Body>
        </Card>
      )}

      {/* Action Buttons */}
      <div className="d-flex gap-3">
        <Button
          variant="outline-secondary"
          onClick={() => navigate('/policyholder/?tab=claims')}
          style={{
            backgroundColor: '#1976d2',
            color: "white",
            border: 'none',
            padding: '0.625rem 1.5rem',
            fontSize: '0.95rem',
            fontWeight: '500',
            borderRadius: '6px',
            transition: 'all 0.2s'
          }}
        >
          Back to Claims
        </Button>
      </div>
    </Container>
  );
};

export default ClaimOverview;
