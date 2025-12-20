import React, { useState, useEffect } from 'react';
import { Modal, Button, Card, Form, Row, Col, InputGroup } from 'react-bootstrap';
import { toast } from "react-hot-toast";

const AddPolicyModal = ({ show, handleClose, onAdd }) => {
  const [allPolicies, setAllPolicies] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    if (show) {
      const fetchAll = async () => {
        try {
          const res = await fetch('http://localhost:5000/allPolicies');
          const data = await res.json();
          setAllPolicies(data);
        } catch (err) {
          toast.error("Failed to load policies.");
        }
      };
      fetchAll();
    }
  }, [show]);

  // Search logic remains encapsulated here
  const filteredPolicies = allPolicies.filter(p =>
    p.policyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.policyNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Modal show={show} onHide={handleClose} size="lg" scrollable>
      <Modal.Header closeButton className="bg-light">
        <Modal.Title>Explore Health Policies</Modal.Title>
      </Modal.Header>
      <Modal.Body className="bg-light">
        
        <InputGroup className="mb-4 shadow-sm">
          <InputGroup.Text id="search-icon">🔍</InputGroup.Text>
          <Form.Control
            placeholder="Search by policy name or number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </InputGroup>

        <Row xs={1} md={2} className="g-3">
          {filteredPolicies.length > 0 ? (
            filteredPolicies.map((p) => (
              <Col key={p.id}>
                <Card className="h-100 shadow-sm border-0">
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <Card.Title className="text-success h6 mb-0">{p.policyName}</Card.Title>
                      <span className="badge bg-info text-dark" style={{ fontSize: '10px' }}>{p.policyNumber}</span>
                    </div>
                    <Card.Text className="small text-muted mb-2">{p.summary}</Card.Text>
                    <div className="bg-light p-2 rounded mb-3">
                      <div className="d-flex justify-content-between small">
                        <span>Coverage:</span> <strong>{p.coverageAmount}</strong>
                      </div>
                      <div className="d-flex justify-content-between small">
                        <span>Premium:</span> <strong>{p.premium}</strong>
                      </div>
                    </div>
                    <Button variant="primary" size="sm" className="w-100" onClick={() => onAdd(p)}>
                      Add
                    </Button>
                  </Card.Body>
                </Card>
              </Col>
            ))
          ) : (
            <Col xs={12} className="text-center py-4">
              <p className="text-muted">No policies match your search.</p>
            </Col>
          )}
        </Row>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={handleClose}>Done</Button>
      </Modal.Footer>
    </Modal>
  );
};

export default AddPolicyModal;