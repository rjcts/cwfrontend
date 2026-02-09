import React, { useState, useEffect } from 'react';
import { Modal, Button, Form } from 'react-bootstrap';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../../../contexts/AuthContext';
import { getFullName } from '../../../utils/formatters';
import API_ENDPOINTS from '../../../config/apiConfig';

const EditPolicyModal = ({ show, handleClose, policyNumber, onUpdate }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [policyData, setPolicyData] = useState(null);
  const [preExistingDiseases, setPreExistingDiseases] = useState([]);
  const [insuredMembers, setInsuredMembers] = useState([]);
  const [maxMembers, setMaxMembers] = useState(1);

  // Fetch policy data and diseases when modal opens
  useEffect(() => {
    if (show && policyNumber && user) {
      fetchPolicyData();
      fetchPreExistingDiseases();
    }
  }, [show, policyNumber, user]);

  const fetchPolicyData = async () => {
    try {
      setLoading(true);
      // Find the policy in user's registered policies
      const policy = user.registeredPolicies?.find(p => p.policyNumber === policyNumber);
      
      if (!policy) {
        toast.error('Policy not found', {
          duration: 3000,
          position: 'top-center',
        });
        handleClose();
        return;
      }

      // Fetch the full policy details to get maxInsuredMembers
      const response = await axios.get(API_ENDPOINTS.POLICIES.GET_ALL());
      const allPolicies = response.data;
      
      // Extract policy ID from policy number (e.g., "HLT-PRO-9901" -> find policy with matching pattern)
      const fullPolicy = allPolicies.find(p => {
        // Match by policy name or ID pattern
        return policy.policyNumber.includes(p.id);
      });

      setPolicyData({ ...policy, maxInsuredMembers: fullPolicy?.maxInsuredMembers || 1 });
      setMaxMembers(fullPolicy?.maxInsuredMembers || 1);
      setInsuredMembers(policy.insuredMembers || []);
    } catch (error) {
      console.error('Error fetching policy data:', error);
      toast.error('Failed to load policy data', {
        duration: 3000,
        position: 'top-center',
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchPreExistingDiseases = async () => {
    try {
      const response = await axios.get('http://localhost:5000/preExistingDiseases');
      setPreExistingDiseases(response.data);
    } catch (error) {
      console.error('Error fetching diseases:', error);
    }
  };

  const handleMemberChange = (index, field, value) => {
    const updated = [...insuredMembers];
    updated[index] = { ...updated[index], [field]: value };
    setInsuredMembers(updated);
  };

  const handleDiseaseToggle = (memberIndex, diseaseName) => {
    const updated = [...insuredMembers];
    const member = updated[memberIndex];
    const currentDiseases = member.preExistingDiseases || [];

    if (diseaseName === "None") {
      // If "None" is selected, clear all others
      member.preExistingDiseases = currentDiseases.includes("None") ? [] : ["None"];
    } else {
      // Remove "None" if another disease is selected
      let filteredDiseases = currentDiseases.filter(d => d !== "None");
      
      if (currentDiseases.includes(diseaseName)) {
        // Remove the disease
        filteredDiseases = filteredDiseases.filter(d => d !== diseaseName);
      } else {
        // Add the disease
        filteredDiseases.push(diseaseName);
      }
      
      member.preExistingDiseases = filteredDiseases;
    }

    setInsuredMembers(updated);
  };

  const addMember = () => {
    if (insuredMembers.length < maxMembers) {
      setInsuredMembers([
        ...insuredMembers,
        {
          memberId: insuredMembers.length,
          name: '',
          relationship: '',
          dob: '',
          preExistingDiseases: []
        }
      ]);
    }
  };

  const removeMember = (index) => {
    // Don't allow removing the self member (memberId: 0)
    if (insuredMembers[index].memberId === 0) {
      toast.error('Cannot remove self from policy', {
        duration: 3000,
        position: 'top-center',
      });
      return;
    }
    
    const updated = insuredMembers.filter((_, i) => i !== index);
    // Reassign memberIds
    updated.forEach((member, idx) => {
      member.memberId = idx;
    });
    setInsuredMembers(updated);
  };

  const handleSave = async () => {
    // Validation
    for (let i = 0; i < insuredMembers.length; i++) {
      const member = insuredMembers[i];
      
      // Skip validation for self member (auto-populated)
      if (member.memberId === 0) {
        if (!member.preExistingDiseases || member.preExistingDiseases.length === 0) {
          toast.error(`Please select pre-existing diseases for ${member.name} (select "None" if not applicable)`, {
            duration: 4000,
            position: 'top-center',
          });
          return;
        }
        continue;
      }

      if (!member.name || !member.relationship || !member.dob) {
        toast.error(`Please fill all details for Member ${i + 1}`, {
          duration: 3000,
          position: 'top-center',
        });
        return;
      }

      if (!member.preExistingDiseases || member.preExistingDiseases.length === 0) {
        toast.error(`Please select pre-existing diseases for ${member.name} (select "None" if not applicable)`, {
          duration: 4000,
          position: 'top-center',
        });
        return;
      }
    }

    try {
      setLoading(true);
      
      // Get user ID (could be 'id' or 'userId')
      const userId = user.id || user.userId;
      
      if (!userId) {
        throw new Error('User ID not found');
      }

      // Update the policy in user's registeredPolicies
      const updatedPolicies = user.registeredPolicies.map(p => {
        if (p.policyNumber === policyNumber) {
          return { ...p, insuredMembers };
        }
        return p;
      });

      // Update user in backend
      await axios.patch(API_ENDPOINTS.USERS.PATCH(userId), {
        registeredPolicies: updatedPolicies
      });

      toast.success('Policy updated successfully!', {
        duration: 3000,
        position: 'top-center',
        style: {
          background: '#10b981',
          color: '#fff',
          fontWeight: '500',
        },
      });
      
      // Update user object in place
      user.registeredPolicies = updatedPolicies;
      
      if (onUpdate) {
        onUpdate();
      }
      
      handleClose();
    } catch (error) {
      console.error('Error updating policy:', error);
      toast.error(`Failed to update policy: ${error.message || 'Please try again.'}`, {
        duration: 3000,
        position: 'top-center',
        style: {
          background: '#ef4444',
          color: '#fff',
          fontWeight: '500',
        },
      });
    } finally {
      setLoading(false);
    }
  };

  const labelStyle = {
    fontWeight: '600',
    fontSize: '14px',
    color: '#374151',
    marginBottom: '8px'
  };

  const getInputStyle = () => ({
    borderRadius: '8px',
    border: '1px solid #d1d5db',
    padding: '10px 12px',
    fontSize: '14px',
    transition: 'all 0.2s'
  });

  if (!show) return null;

  return (
    <Modal show={show} onHide={handleClose} size="lg" backdrop="static">
      <Modal.Header closeButton style={{ borderBottom: '2px solid #e5e7eb' }}>
        <Modal.Title>
          <div>
            <h5 className="mb-1">Edit Policy Members</h5>
            <small className="text-muted">Policy: {policyNumber}</small>
          </div>
        </Modal.Title>
      </Modal.Header>
      
      <Modal.Body style={{ maxHeight: '600px', overflowY: 'auto' }}>
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        ) : (
          <div>
            <p className="text-muted small mb-4">
              Update insured members and their pre-existing diseases. Maximum {maxMembers} member(s) allowed.
            </p>

            {insuredMembers.map((member, index) => (
              <div 
                key={index} 
                className="border rounded p-3 mb-3"
                style={{ backgroundColor: member.memberId === 0 ? '#e9ecef' : '#f8f9fa' }}
              >
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h6 className="mb-0">
                    {member.memberId === 0 ? 'Self (Auto-populated)' : `Family Member ${index}`}
                  </h6>
                  {member.memberId !== 0 && (
                    <Button
                      variant="outline-danger"
                      size="sm"
                      onClick={() => removeMember(index)}
                    >
                      Remove
                    </Button>
                  )}
                </div>

                <div className="row g-3">
                  <div className="col-md-6">
                    <label style={labelStyle}>Full Name <span className="text-danger">*</span></label>
                    <input
                      type="text"
                      className="form-control"
                      style={getInputStyle()}
                      value={member.name}
                      onChange={(e) => handleMemberChange(index, 'name', e.target.value)}
                      placeholder="Enter full name"
                      disabled={member.memberId === 0}
                    />
                    {member.memberId === 0 && (
                      <small className="text-muted">Auto-populated from your profile</small>
                    )}
                  </div>

                  <div className="col-md-6">
                    <label style={labelStyle}>Relationship <span className="text-danger">*</span></label>
                    <select
                      className="form-control"
                      style={getInputStyle()}
                      value={member.relationship}
                      onChange={(e) => handleMemberChange(index, 'relationship', e.target.value)}
                      disabled={member.memberId === 0}
                    >
                      <option value="">Select Relationship</option>
                      <option value="Self">Self</option>
                      <option value="Spouse">Spouse</option>
                      <option value="Son">Son</option>
                      <option value="Daughter">Daughter</option>
                      <option value="Father">Father</option>
                      <option value="Mother">Mother</option>
                      <option value="Brother">Brother</option>
                      <option value="Sister">Sister</option>
                    </select>
                  </div>

                  <div className="col-md-6">
                    <label style={labelStyle}>Date of Birth <span className="text-danger">*</span></label>
                    <input
                      type="date"
                      className="form-control"
                      style={getInputStyle()}
                      value={member.dob}
                      onChange={(e) => handleMemberChange(index, 'dob', e.target.value)}
                      disabled={member.memberId === 0}
                    />
                    {member.memberId === 0 && (
                      <small className="text-muted">Auto-populated from your profile</small>
                    )}
                  </div>

                  <div className="col-md-12">
                    <label style={labelStyle}>Pre-Existing Diseases <span className="text-danger">*</span></label>
                    <div 
                      className="border rounded p-3" 
                      style={{ maxHeight: '200px', overflowY: 'auto', backgroundColor: 'white' }}
                    >
                      {preExistingDiseases.map((disease) => (
                        <div key={disease.id} className="form-check mb-2">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            id={`member-${index}-disease-${disease.id}`}
                            checked={(member.preExistingDiseases || []).includes(disease.name)}
                            onChange={() => handleDiseaseToggle(index, disease.name)}
                          />
                          <label 
                            className="form-check-label" 
                            htmlFor={`member-${index}-disease-${disease.id}`}
                          >
                            {disease.name}
                          </label>
                        </div>
                      ))}
                    </div>
                    {member.preExistingDiseases && member.preExistingDiseases.length > 0 && (
                      <small className="text-muted mt-2 d-block">
                        Selected: {member.preExistingDiseases.join(', ')}
                      </small>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {insuredMembers.length < maxMembers && (
              <Button
                variant="outline-primary"
                onClick={addMember}
                className="w-100"
              >
                + Add Family Member
              </Button>
            )}
          </div>
        )}
      </Modal.Body>

      <Modal.Footer style={{ borderTop: '2px solid #e5e7eb' }}>
        <Button variant="secondary" onClick={handleClose} disabled={loading}>
          Cancel
        </Button>
        <Button variant="primary" onClick={handleSave} disabled={loading}>
          {loading ? 'Saving...' : 'Save Changes'}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default EditPolicyModal;
