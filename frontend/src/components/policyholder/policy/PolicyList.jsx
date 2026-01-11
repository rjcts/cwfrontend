import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Row, Col, Form, Button, Card, Badge, Spinner, Modal } from 'react-bootstrap';
import { FileEarmarkMedical, Trash, PencilSquare } from 'react-bootstrap-icons';
import { formatCurrency, formatUserPolicyDetails } from '../../../utils/formatters';
import axios from "axios";
import toast from 'react-hot-toast';
import AddPolicyModal from '../../common/policy/AddPolicyModal';
import EditPolicyModal from '../../common/policy/EditPolicyModal';

const PolicyList = ({ user }) => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');


  // Mock data 
  const mockPolicies = [
    {
      id: 1,
      name: 'Comprehensive Health Plan',
      status: 'Active',
      coverage: 'Premium Individual Plan',
      premium: '₹299/month',
      startDate: '01/01/2025',
      endDate: '12/31/2025'
    },
    {
      id: 2,
      name: 'Family Coverage Plus',
      status: 'Active',
      coverage: 'Family Health Plan',
      premium: '₹599/month',
      startDate: '01/15/2025',
      endDate: '01/15/2026'
    },
    {
      id: 4,
      name: 'Previous Year Policy',
      status: 'Inactive',
      coverage: 'Basic Individual Plan',
      premium: '₹199/month',
      startDate: '01/01/2024',
      endDate: '12/31/2024'
    },
    {
      id: 3,
      name: 'Senior Health Protection',
      status: 'Active',
      coverage: 'Senior Citizen Plan',
      premium: '₹399/month',
      startDate: '03/01/2025',
      endDate: '02/28/2026'
    }
  ];


  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddPolicyModal, setShowAddPolicyModal] = useState(false);
  const [showEditPolicyModal, setShowEditPolicyModal] = useState(false);
  const [selectedPolicyNumber, setSelectedPolicyNumber] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [policyToDelete, setPolicyToDelete] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    const fetchPolicies = async () => {
      try {
        setLoading(true);
        const response = await axios.get('http://localhost:5000/allPolicies');
        const allPolicies = response.data;

        if (user && user.registeredPolicies) {
          const formatted = formatUserPolicyDetails(user.registeredPolicies, allPolicies);
          setPolicies(formatted);
        } else {
          setPolicies([]);
        }
      } catch (error) {
        console.error("Error fetching policy details:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPolicies();
  }, [user, refreshTrigger]);


  // Filter logic
  const filteredPolicies = policies.filter( policy => {

    const policyNum = (policy?.policyNumber || '').toLowerCase();
    const policyName = (policy?.policyName || policy?.name || '').toLowerCase();
    const search = searchTerm.toLowerCase();

    const matchesSearch = policyNum.includes(search) || policyName.includes(search);
    const matchesStatus =
      filterStatus === 'all' ||
      policy.status.toLowerCase() === filterStatus.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  const handleApplyClaim = (policyNumber) => {
    navigate("/policyholder/claims/new/" + policyNumber);
  };

  const handleViewPolicy = (policyNumber) => {
    navigate('/policyholder/policies/' + policyNumber);
  };

  const handleEditPolicy = (policyNumber) => {
    setSelectedPolicyNumber(policyNumber);
    setShowEditPolicyModal(true);
  };

  const handleAddPolicy = () => {
    setShowAddPolicyModal(true);
  };

  const handleCloseModal = () => {
    setShowAddPolicyModal(false);
  };

  const handleCloseEditModal = () => {
    setShowEditPolicyModal(false);
    setSelectedPolicyNumber(null);
  };

  const handleDeleteClick = (policyNumber, policyName) => {
    setPolicyToDelete({ policyNumber, policyName });
    setShowDeleteConfirm(true);
  };

  const handleDeleteConfirm = async () => {
    if (!policyToDelete || !user) {
      toast.error('Missing required data for deletion');
      return;
    }

    try {
      setLoading(true);
      
      // Get user ID (could be 'id' or 'userId')
      const userId = user.id || user.userId;
      
      if (!userId) {
        throw new Error('User ID not found');
      }

      // Filter out the policy to delete
      const updatedPolicies = user.registeredPolicies.filter(
        p => p.policyNumber !== policyToDelete.policyNumber
      );

      console.log('Deleting policy:', policyToDelete.policyNumber);
      console.log('User ID:', userId);
      console.log('Updated policies:', updatedPolicies);

      // Update user in backend
      const response = await axios.patch(`http://localhost:5000/users/${userId}`, {
        registeredPolicies: updatedPolicies
      });

      console.log('Delete response:', response);

      toast.success(`Policy ${policyToDelete.policyNumber} deleted successfully!`);

      // Close modal
      setShowDeleteConfirm(false);
      setPolicyToDelete(null);

      // Update user object and trigger refresh
      user.registeredPolicies = updatedPolicies;
      setRefreshTrigger(prev => prev + 1);
    } catch (error) {
      console.error('Error deleting policy:', error);
      console.error('Error details:', error.response?.data);
      toast.error(`Failed to delete policy: ${error.message || 'Please try again.'}`);
      setLoading(false);
      setShowDeleteConfirm(false);
      setPolicyToDelete(null);
    }
  };

  const handleDeleteCancel = () => {
    setShowDeleteConfirm(false);
    setPolicyToDelete(null);
  };

  const handleSelectPolicy = async (policyData) => {
    console.log('Selected policy:', policyData);
    
    if (!user) {
      toast.error('User not found. Please login again.');
      return;
    }

    try {
      setLoading(true);
      
      // Get user ID
      const userId = user.id || user.userId;
      
      if (!userId) {
        throw new Error('User ID not found');
      }

      // Get current registered policies or initialize empty array
      const currentPolicies = user.registeredPolicies || [];
      
      // Add new policy to the list
      const updatedPolicies = [...currentPolicies, policyData];

      // Update user in backend
      await axios.patch(`http://localhost:5000/users/${userId}`, {
        registeredPolicies: updatedPolicies
      });

      toast.success('Policy added successfully!');

      setShowAddPolicyModal(false);
      
      // Update user object and trigger refresh
      user.registeredPolicies = updatedPolicies;
      setRefreshTrigger(prev => prev + 1);
    } catch (error) {
      console.error('Error adding policy:', error);
      toast.error(`Failed to add policy: ${error.message || 'Please try again.'}`);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    if (status === 'Active') {
      return <Badge bg="success">{status}</Badge>;
    } else {
      return <Badge bg="secondary">{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  return (
    <>
      <style>{`\n/* POLICIES COMPONENT INLINE STYLES */\n.policies-container { background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%); min-height: 100vh; }\n.policies-header { background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }\n.policies-header h2 { color: #0056b3; font-size: 28px; margin-bottom: 20px; }\n.search-input, .filter-select { border: 2px solid #e0e0e0; padding: 10px 15px; font-size: 14px; border-radius: 6px; transition: all 0.3s ease; }\n.search-input:focus, .filter-select:focus { border-color: #0056b3; box-shadow: 0 0 0 0.2rem rgba(0,86,179,0.25); outline: none; }\n.btn-add-policy { background: linear-gradient(135deg,#0056b3,#004494); border: none; font-weight: 600; padding: 10px 20px; border-radius: 6px; }\n.policy-card { border-radius:12px; overflow:hidden; transition: all 0.3s ease; background: white; border:1px solid #e8e8e8 !important; position: relative; }\n.policy-card::before { content: ''; position: absolute; top:0; left:0; width:4px; height:100%; background: linear-gradient(180deg,#0056b3,#28a745); }\n.policy-card:hover { transform: translateY(-4px); box-shadow: 0 12px 24px rgba(0,86,179,0.15) !important; }\n.policy-id { color:#0056b3; font-size:18px; }\n.detail-label { font-size:11px; color:#999; font-weight:600; text-transform:uppercase; }\n.detail-value { font-size:14px; color:#333; font-weight:500; }\n.btn-apply-claim { background: linear-gradient(135deg,#28a745,#1f7a32); border: none; font-weight:600; }\n.btn-view-policy { border:2px solid #0056b3; color:#0056b3; padding:8px 12px; }\n.empty-state { padding:60px 20px; background:white; border-radius:12px; box-shadow:0 2px 8px rgba(0,0,0,0.08); }\n@media (max-width:768px){ .policies-header{padding:15px;} .policies-header h2{font-size:22px;} .policy-id{font-size:16px;} .btn-add-policy{width:100% !important;} }\n`}</style>
      <Container fluid className="policies-container py-4">
        {/* Header Section */}
        <div className="policies-header mb-4">
          <h2 className="fw-semibold fs-2 text-dark mb-3">Active Policies</h2>

          {/* Search and Filter Bar */}
          <Row className="g-3 mb-4">
            <Col md={6}>
              <Form.Group>
                <Form.Control
                  type="text"
                  placeholder="Search by Policy ID or Name..."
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
                  <option value="all">All Policies</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </Form.Select>
              </Form.Group>
            </Col>

            <Col md={3}>
              <Button
                variant="primary"
                onClick={handleAddPolicy}
                className="w-100 btn-add-policy"
              >
                + Add New Policy
              </Button>
            </Col>
          </Row>
        </div>

        {/* Policies Cards Section */}
        <Row className="g-4">
          { (filteredPolicies.length > 0 ) ? (
            filteredPolicies.map((policy) => (
              <Col key={policy.id} lg={6} className="mb-3">
                <Card className="policy-card h-100 border-0 shadow-sm hover-shadow">
                  <Card.Body className="p-">
                    {/* Policy ID and Status */}
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <div>
                        <h5 className="policy-id mb-2 fw-bold">{policy.policyNumber}</h5>
                        <p className="policy-name text-muted small mb-0">{policy.policyName}</p>
                      </div>
                      <div className="d-flex align-items-center gap-2">
                        {getStatusBadge(policy.status)}
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => handleDeleteClick(policy.policyNumber, policy.policyName)}
                          title="Delete policy"
                          style={{ padding: '4px 8px' }}
                        >
                          <Trash size={14} />
                        </Button>
                      </div>
                    </div>

                    {/* Policy Details */}
                    <div className="policy-details mb-3 pb-3 border-bottom">
                      <Row className="g-2">
                        <Col xs={6}>
                          <p className="detail-label mb-1">Coverage Amount</p>
                          <p className="detail-value">{ formatCurrency(policy.coverageAmount)}</p>
                        </Col>
                        <Col xs={6}>
                          <p className="detail-label mb-1">Premium</p>
                          <p className="detail-value text-success fw-bold">{policy.premium}</p>
                        </Col>
                        <Col xs={6}>
                          <p className="detail-label mb-1">Start Date</p>
                          <p className="detail-value">{policy.validity.startDate}</p>
                        </Col>
                        <Col xs={6}>
                          <p className="detail-label mb-1">End Date</p>
                          <p className="detail-value">{policy.validity.endDate}</p>
                        </Col>
                      </Row>
                    </div>

                    {/* Action Buttons */}
                    <div className="d-flex gap-2">
                      <Button
                        variant="success"
                        size="sm"
                        onClick={() => handleApplyClaim(policy.policyNumber)}
                        className="flex-grow-1 btn-apply-claim"
                      >
                        Apply Claim
                      </Button>
                      <Button
                        variant="outline-primary"
                        size="sm"
                        onClick={() => handleViewPolicy(policy.policyNumber)}
                        className="btn-view-policy"
                        title="View detailed policy summary"
                      >
                        <FileEarmarkMedical size={18} />
                      </Button>
                      {policy.status === 'Active' && (
                        <Button
                          variant="outline-secondary"
                          size="sm"
                          onClick={() => handleEditPolicy(policy.policyNumber)}
                          className="btn-edit-policy"
                          title="Edit insured members"
                        >
                          <PencilSquare size={18} />
                        </Button>
                      )}
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))
          ) : (
            <Col xs={12}>
              <div className="empty-state text-center py-5">
                <h4 className="text-muted">No Policies Found</h4>
                <p className="text-secondary mb-3">
                  {searchTerm
                    ? 'Try adjusting your search criteria'
                    : 'No policies match the selected filters'}
                </p>
                <Button variant="primary" onClick={handleAddPolicy}>
                  + Add Your First Policy
                </Button>
              </div>
            </Col>
          )}
        </Row>
      </Container>

      {/* Add Policy Modal */}
      <AddPolicyModal 
        show={showAddPolicyModal} 
        handleClose={handleCloseModal} 
        onAdd={handleSelectPolicy} 
      />

      {/* Edit Policy Modal */}
      <EditPolicyModal
        show={showEditPolicyModal}
        handleClose={handleCloseEditModal}
        policyNumber={selectedPolicyNumber}
        onUpdate={() => {
          // Trigger refresh without reloading
          setRefreshTrigger(prev => prev + 1);
        }}
      />

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteConfirm} onHide={handleDeleteCancel} centered>
        <Modal.Header closeButton style={{ borderBottom: '2px solid #fee2e2' }}>
          <Modal.Title>
            <div className="d-flex align-items-center gap-2">
              <Trash size={24} className="text-danger" />
              <span>Confirm Deletion</span>
            </div>
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="text-center py-3">
            <div className="mb-3">
              <div className="bg-danger bg-opacity-10 rounded-circle d-inline-flex p-3 mb-3">
                <Trash size={40} className="text-danger" />
              </div>
            </div>
            <h5 className="mb-3">Are you sure you want to delete this policy?</h5>
            {policyToDelete && (
              <div className="mb-3">
                <p className="mb-2">
                  <strong>Policy Number:</strong> {policyToDelete.policyNumber}
                </p>
                <p className="mb-0">
                  <strong>Policy Name:</strong> {policyToDelete.policyName}
                </p>
              </div>
            )}
            <p className="text-muted small">
              This action cannot be undone. All associated data will be permanently removed.
            </p>
          </div>
        </Modal.Body>
        <Modal.Footer style={{ borderTop: '2px solid #fee2e2' }}>
          <Button variant="secondary" onClick={handleDeleteCancel}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDeleteConfirm}>
            Yes, Delete Policy
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default PolicyList;