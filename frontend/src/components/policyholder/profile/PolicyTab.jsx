import { useState } from 'react';
import { toast } from "react-hot-toast";
import { Button, Table } from 'react-bootstrap';
import AddPolicyModal from "../../common/policy/AddPolicyModal.jsx"

const styles = {
  headerSection: {
    background: '#667eea',
    padding: '1.5rem',
    borderRadius: '12px',
    marginBottom: '1.5rem',
    color: 'white'
  },
  addButton: {
    background: 'white',
    color: '#667eea',
    border: 'none',
    borderRadius: '8px',
    padding: '0.6rem 1.5rem',
    fontWeight: '600',
    fontSize: '0.9rem',
    boxShadow: '0 4px 12px rgba(255,255,255,0.3)',
    transition: 'all 0.3s ease'
  },
  tableContainer: {
    background: 'white',
    borderRadius: '12px',
    overflow: 'hidden',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
  },
  emptyState: {
    textAlign: 'center',
    padding: '3rem 2rem',
    background: '#f8f9fa',
    borderRadius: '12px',
    border: '2px dashed #dee2e6'
  }
};

const PolicyTab = ({ policyList = [], onAddPolicy, onRemovePolicy }) => {
  const [showModal, setShowModal] = useState(false);

  const handleAdd = (policyData) => {
    const exists = policyList.some(p => p.policyNumber === policyData.policyNumber);
    if (exists) {
      toast.error("You already have this policy.");
      return;
    }
    
    // Call parent handler to update both state and db.json
    onAddPolicy(policyData);
    setShowModal(false);
  };

  const handleRemovePolicy = (policyNumber) => {
    // Call parent handler to update both state and db.json
    onRemovePolicy(policyNumber);
  };

  return (
    <>
      <div style={styles.headerSection}>
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <h5 className="mb-1 fw-bold">
              <i className="bi bi-file-earmark-medical-fill me-2"></i>
              Active Health Insurance Policies
            </h5>
            <p className="mb-0 opacity-75" style={{ fontSize: '0.85rem' }}>
              Manage your registered health insurance coverage
            </p>
          </div>
          <button
            style={styles.addButton}
            onClick={() => setShowModal(true)}
            onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
            onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
          >
            <i className="bi bi-plus-circle-fill me-2"></i>
            Add Policy
          </button>
        </div>
      </div>

      {policyList.length > 0 ? (
        <div style={styles.tableContainer}>
          <Table hover responsive className="mb-0">
            <thead style={{ background: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
              <tr>
                <th className="py-3 px-4 text-uppercase fw-semibold" style={{ fontSize: '0.75rem', color: '#6c757d', letterSpacing: '0.5px' }}>
                  Policy Details
                </th>
                <th className="py-3 px-4 text-uppercase fw-semibold" style={{ fontSize: '0.75rem', color: '#6c757d', letterSpacing: '0.5px' }}>
                  Status
                </th>
                <th className="py-3 px-4 text-uppercase fw-semibold" style={{ fontSize: '0.75rem', color: '#6c757d', letterSpacing: '0.5px' }}>
                  Coverage
                </th>
                <th className="py-3 px-4 text-uppercase fw-semibold" style={{ fontSize: '0.75rem', color: '#6c757d', letterSpacing: '0.5px' }}>
                  Validity
                </th>
                <th className="py-3 px-4 text-uppercase fw-semibold" style={{ fontSize: '0.75rem', color: '#6c757d', letterSpacing: '0.5px' }}>
                  Insured Members
                </th>
                <th className="py-3 px-4 text-center text-uppercase fw-semibold" style={{ fontSize: '0.75rem', color: '#6c757d', letterSpacing: '0.5px' }}>
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {policyList.map((p, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid #f0f0f0' }}>
                  <td className="py-3 px-4">
                    <div className="fw-bold text-primary mb-1" style={{ fontSize: '0.95rem' }}>
                      {p.policyNumber}
                    </div>
                    <div className="text-muted" style={{ fontSize: '0.8rem' }}>
                      { p.policyName || 'Health Insurance Policy'}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span 
                      // className={`badge ${p.status === 'Active' ? 'bg-success' : 'bg-secondary'}`}
                      className='badge bg-success' 
                      style={{ 
                        padding: '0.5rem 1rem', 
                        borderRadius: '20px',
                        fontSize: '0.75rem',
                        fontWeight: '600'
                      }}
                    >
                      {/* <i className={`bi ${p.status === 'Active' ? 'bi-check-circle' : 'bi-x-circle'} me-1`}></i> */}
                      <i className={`bi bi-check-circle me-1`}></i>
                      {p.status}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="fw-bold text-dark" style={{ fontSize: '0.95rem' }}>
                      ₹{(p.totalSumInsured / 100000).toFixed(1)}L
                    </div>
                    <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                      Balance: ₹{(p.remainingBalance / 100000).toFixed(1)}L
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    {p ? (
                      <div style={{ fontSize: '0.85rem' }}>
                        <div className="text-dark fw-medium">
                          <i className="bi bi-calendar-check text-success me-1"></i>
                          {p.startDate}
                        </div>
                        <div className="text-muted">
                          <i className="bi bi-calendar-x text-danger me-1"></i>
                          {p.endDate}
                        </div>
                      </div>
                    ) : (
                      <span className="text-muted fst-italic">Not set</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    {p.insuredMembers && p.insuredMembers.length > 0 ? (
                      <div>
                        {p.insuredMembers.map((member, mIdx) => (
                          <div key={mIdx} className="mb-1" style={{ fontSize: '0.85rem' }}>
                            <i className="bi bi-person-fill text-primary me-1"></i>
                            <strong>{member.name}</strong>
                            <span className="text-muted ms-1">({member.relationship})</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <span className="text-muted fst-italic" style={{ fontSize: '0.85rem' }}>
                        <i className="bi bi-person text-primary me-1"></i>
                        Self Only
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <Button 
                      variant="outline-danger" 
                      size="sm"
                      onClick={() => handleRemovePolicy(p.policyNumber)}
                      style={{ 
                        borderRadius: '8px', 
                        fontWeight: '600',
                        fontSize: '0.8rem'
                      }}
                    >
                      <i className="bi bi-trash me-1"></i>
                      Remove
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      ) : (
        <div style={styles.emptyState}>
          <div className="mb-3">
            <i className="bi bi-inbox" style={{ fontSize: '3rem', color: '#dee2e6' }}></i>
          </div>
          <h6 className="fw-semibold mb-2" style={{ color: '#6c757d' }}>No Policies Found</h6>
          <p className="text-muted mb-3" style={{ fontSize: '0.9rem' }}>
            You haven't registered any health insurance policies yet.
          </p>
          <button
            className="btn btn-primary"
            onClick={() => setShowModal(true)}
            style={{ borderRadius: '8px', fontWeight: '600' }}
          >
            <i className="bi bi-plus-circle-fill me-2"></i>
            Add Your First Policy
          </button>
        </div>
      )}

      {/* Add Policy Modal */}
      <AddPolicyModal 
        show={showModal} 
        handleClose={() => setShowModal(false)} 
        onAdd={handleAdd} 
      />
    </>
  );
};

export default PolicyTab;