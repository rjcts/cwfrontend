import React, { useState } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Form,
  ProgressBar,
  ListGroup,
  Badge,
} from "react-bootstrap";
 
const mockPolicyholder = {
  policyholderId: "PH-102938",
  name: "Ananya Iyer",
  policyType: "Individual Health – Silver",
  coverageDetails: { coverageLimit: 500000, coverageUsed: 125000, coverageRemaining: 375000 },
  contact: { email: "ananya.iyer@example.com", phone: "+91-90000-12345" },
  dependents: [
    { name: "Raghav Iyer", relationship: "Spouse", dob: "1995-03-12" },
    { name: "Diya Iyer", relationship: "Daughter", dob: "2020-08-21" },
  ],
};
 
const Profile = () => {
  const [data, setData] = useState(mockPolicyholder);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(data.contact);
 
  const coveragePct = Math.round(
    (data.coverageDetails.coverageUsed / data.coverageDetails.coverageLimit) * 100
  );
 
  const handleEditToggle = () => {
    setEditing((prev) => !prev);
    setForm(data.contact);
  };
 
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };
 
  const handleSave = () => {
    setData((prev) => ({ ...prev, contact: { ...form } }));
    setEditing(false);
  };
 
  return (
    <Container as="section" aria-label="Policyholder Profile" className="py-4">
      {/* Header */}
      <Row className="align-items-center mb-3">
        <Col>
          <h1 className="h3 mb-0">Policyholder Profile</h1>
        </Col>
        <Col xs="auto">
          <Button
            variant="primary"
            onClick={handleEditToggle}
            aria-label={editing ? "Cancel editing contact details" : "Edit contact details"}
          >
            {editing ? "Cancel" : "Edit Contact"}
          </Button>
        </Col>
      </Row>
 
      {/* Identity Card */}
      <Card className="mb-3">
        <Card.Body>
          <Row xs={1} sm={2} md={3} className="g-3">
            <Col>
              <small className="text-muted d-block">Policyholder ID</small>
              <div className="fw-semibold">{data.policyholderId}</div>
            </Col>
            <Col>
              <small className="text-muted d-block">Name</small>
              <div className="fw-semibold">{data.name}</div>
            </Col>
            <Col>
              <small className="text-muted d-block">Policy Type</small>
              <div className="fw-semibold">{data.policyType}</div>
            </Col>
          </Row>
        </Card.Body>
      </Card>
 
      {/* Coverage Summary */}
      <Card className="mb-3">
        <Card.Body>
          <Card.Title as="h2" className="h5">Coverage Summary</Card.Title>
          <Row xs={1} sm={3} className="g-3">
            <Col>
              <small className="text-muted d-block">Coverage Limit</small>
              <div className="fw-semibold">
                ₹{data.coverageDetails.coverageLimit.toLocaleString("en-IN")}
              </div>
            </Col>
            <Col>
              <small className="text-muted d-block">Used</small>
              <div className="fw-semibold">
                ₹{data.coverageDetails.coverageUsed.toLocaleString("en-IN")}
              </div>
            </Col>
            <Col>
              <small className="text-muted d-block">Remaining</small>
              <div className="fw-semibold">
                ₹{data.coverageDetails.coverageRemaining.toLocaleString("en-IN")}
              </div>
            </Col>
          </Row>
 
          <div className="mt-3">
            <ProgressBar
              now={coveragePct}
              variant="primary"
              aria-label={`Coverage used ${coveragePct}%`}
            />
            <div className="mt-2 text-muted small">{coveragePct}% used</div>
          </div>
        </Card.Body>
      </Card>
 
      {/* Contact (Editable) */}
      <Card className="mb-3">
        <Card.Body>
          <Row className="align-items-center mb-2">
            <Col>
              <Card.Title as="h2" className="h5 mb-0">Contact Details</Card.Title>
            </Col>
            {!editing && (
              <Col xs="auto">
                <span className="text-muted small">Use Edit to update</span>
              </Col>
            )}
          </Row>
 
          <Form>
            <Row xs={1} sm={2} className="g-3">
              <Col>
                <Form.Group controlId="contactEmail">
                  <Form.Label>Email</Form.Label>
                  <Form.Control
                    type="email"
                    name="email"
                    value={editing ? form.email : data.contact.email}
                    onChange={handleChange}
                    disabled={!editing}
                    placeholder="Enter email"
                    aria-describedby="emailHelp"
                  />
                  <Form.Text id="emailHelp" className="text-muted">
                    We'll use this to notify you about claims and approvals.
                  </Form.Text>
                </Form.Group>
              </Col>
 
              <Col>
                <Form.Group controlId="contactPhone">
                  <Form.Label>Phone</Form.Label>
                  <Form.Control
                    type="tel"
                    name="phone"
                    value={editing ? form.phone : data.contact.phone}
                    onChange={handleChange}
                    disabled={!editing}
                    placeholder="+91-XXXXXXXXXX"
                    pattern="^\+?[0-9\- ]{7,}$"
                  />
                </Form.Group>
              </Col>
            </Row>
 
            {editing && (
              <div className="mt-3">
                <Button variant="primary" onClick={handleSave}>
                  Save
                </Button>
              </div>
            )}
          </Form>
        </Card.Body>
      </Card>
 
      {/* Dependents */}
      <Card>
        <Card.Body>
          <Card.Title as="h2" className="h5">Dependents</Card.Title>
          {data.dependents?.length ? (
            <ListGroup variant="flush">
              {data.dependents.map((d, idx) => (
                <ListGroup.Item key={`${d.name}-${idx}`}>
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <div className="fw-semibold">{d.name}</div>
                      <div className="text-muted small">
                        {d.relationship} &bull; DOB: {d.dob}
                      </div>
                    </div>
                    <Badge bg="secondary" pill>View</Badge>
                  </div>
                </ListGroup.Item>
              ))}
            </ListGroup>
          ) : (
            <div className="text-muted small">No dependents added.</div>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
};
 
export default Profile;