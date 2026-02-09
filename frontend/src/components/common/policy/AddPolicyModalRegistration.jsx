import React, { useState, useEffect } from 'react';
import { Modal, Button, Card, Form, Row, Col, InputGroup } from 'react-bootstrap';
import { toast } from "react-hot-toast";
import { useFormContext } from 'react-hook-form';
import { getFullName, formatPremium } from '../../../utils/formatters';
import { preExistingDiseasesList } from '../../../constants/preExistingDiseases';
import API_ENDPOINTS from '../../../config/apiConfig';

const AddPolicyModalRegistration = ({ show, handleClose, onAdd }) => {
  const { getValues } = useFormContext();
  const [allPolicies, setAllPolicies] = useState([]);
  const [preExistingDiseases, setPreExistingDiseases] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [currentPolicyDetails, setCurrentPolicyDetails] = useState(null);
  const [insuredMembers, setInsuredMembers] = useState([]);
  const [selfDetails, setSelfDetails] = useState({
    name: "",
    dob: "",
    preExistingDiseases: []
  });
  const [policyStartDate, setPolicyStartDate] = useState("");
  const [policyEndDate, setPolicyEndDate] = useState("");

  useEffect(() => {
    if (show) {
      const fetchAll = async () => {
        try {
          const policiesRes = await fetch(API_ENDPOINTS.POLICIES.GET_ALL());
          
          if (!policiesRes.ok) {
            toast.error(`Failed to load policies: ${policiesRes.statusText}`);
            return;
          }
          
          const policiesData = await policiesRes.json();
          setAllPolicies(Array.isArray(policiesData) ? policiesData : policiesData.data || []);
          // Use the imported pre-existing diseases list
          setPreExistingDiseases(preExistingDiseasesList);
        } catch (error) {
          toast.error("Failed to load policies. Please try again.");
          // Fallback to imported diseases list even on error
          setPreExistingDiseases(preExistingDiseasesList);
        }
      };
      fetchAll();
    }
  }, [show]);

  const handleSelectPolicy = (policy) => {
    if (!policy || !policy.policyNumber) {
      toast.error("Invalid policy selected");
      return;
    }

    setCurrentPolicyDetails(policy);
    
    const formData = getValues();
    let fullName = "";
    let dob = "";
    
    // Get form data - handle both registration (form fields) and logged-in (user object) scenarios
    const personalData = formData?.personal;
    
    if (personalData) {
      const firstName = personalData.firstName || "";
      const middleName = personalData.middleName || "";
      const lastName = personalData.lastName || "";
      
      if (firstName || lastName) {
        fullName = [firstName, middleName, lastName].filter(Boolean).join(" ").trim();
      }
      
      if (personalData.dateOfBirth) {
        dob = personalData.dateOfBirth;
      }
    }
    
    setSelfDetails({
      name: fullName,
      dob: dob,
      preExistingDiseases: []
    });
    
    setShowConfigModal(true);
  };

  const handleSavePolicy = () => {
    if (!currentPolicyDetails) return;

    if (!policyStartDate || !policyEndDate) {
      toast.error("Please enter both start and end dates for policy validity");
      return;
    }

    if (new Date(policyStartDate) >= new Date(policyEndDate)) {
      toast.error("End date must be after start date");
      return;
    }

    if (selfDetails.preExistingDiseases.length === 0) {
      toast.error("Please select pre-existing diseases (select 'None' if not applicable)");
      return;
    }

    const policyData = {
      policyNumber: currentPolicyDetails.policyNumber,
      policyName: currentPolicyDetails.policyName,
      policyType: currentPolicyDetails.policyType,
      premium: currentPolicyDetails.premium,
      status: "ACTIVE",
      totalSumInsured: currentPolicyDetails.coverageAmount,
      remainingBalance: currentPolicyDetails.coverageAmount,
      startDate: policyStartDate,
      endDate: policyEndDate
    };

    const allInsuredMembers = [
      {
        name: selfDetails.name,
        relationship: "SELF",
        dob: selfDetails.dob,
        preExistingDiseases: selfDetails.preExistingDiseases
      }
    ];

    if (currentPolicyDetails.policyType === "FAMILY_FLOATER" || 
        currentPolicyDetails.policyType === "SENIOR_CITIZEN" || 
        currentPolicyDetails.policyType === "GROUP") {
      if (insuredMembers.length === 0) {
        toast.error(`${currentPolicyDetails.policyType.replace(/_/g, " ")} policy requires at least one family member besides yourself`);
        return;
      }
      for (let i = 0; i < insuredMembers.length; i++) {
        const member = insuredMembers[i];
        if (!member.name || !member.relationship || !member.dob) {
          toast.error(`Please complete all fields for Family Member ${i + 1}`);
          return;
        }
        if (!member.preExistingDiseases || member.preExistingDiseases.length === 0) {
          toast.error(`Please select pre-existing diseases for Family Member ${i + 1}`);
          return;
        }
      }

      // Add family members to insured members
      insuredMembers.forEach((member, idx) => {
        allInsuredMembers.push({
          name: member.name,
          relationship: member.relationship,
          dob: member.dob,
          preExistingDiseases: member.preExistingDiseases
        });
      });
    }

    policyData.insuredMembers = allInsuredMembers;

    // Call the onAdd callback with configured policy data
    onAdd(policyData);
    
    toast.success(`${currentPolicyDetails.policyName} added successfully!`);
    
    // Reset state
    setShowConfigModal(false);
    setCurrentPolicyDetails(null);
    setInsuredMembers([]);
    setSelfDetails({ name: "", dob: "", preExistingDiseases: [] });
    setPolicyStartDate("");
    setPolicyEndDate("");
    handleClose();
  };

  const addInsuredMember = () => {
    if (!currentPolicyDetails) return;
    
    // Max members should account for self + family members
    const maxFamilyMembers = (currentPolicyDetails.maxInsuredMembers || 5) - 1; // -1 for self, default to 5
    
    if (insuredMembers.length >= maxFamilyMembers) {
      toast.error(`Maximum ${maxFamilyMembers} family members allowed (plus yourself)`);
      return;
    }

    setInsuredMembers([...insuredMembers, { name: "", relationship: "", dob: "", preExistingDiseases: [] }]);
  };

  const removeInsuredMember = (index) => {
    setInsuredMembers(insuredMembers.filter((_, idx) => idx !== index));
  };

  const updateInsuredMember = (index, field, value) => {
    const updated = [...insuredMembers];
    updated[index][field] = value;
    setInsuredMembers(updated);
  };

  const handleCloseConfigModal = () => {
    setShowConfigModal(false);
    setCurrentPolicyDetails(null);
    setInsuredMembers([]);
    setSelfDetails({ name: "", dob: "", preExistingDiseases: [] });
    setPolicyStartDate("");
    setPolicyEndDate("");
  };

  // Shared Minimal Styles
  const labelStyle = { 
    fontSize: '0.7rem', 
    fontWeight: '600', 
    color: '#6b7280', 
    textTransform: 'uppercase',
    letterSpacing: '0.025em',
    marginBottom: '4px',
    display: 'block'
  };

  const getInputStyle = (error) => ({
    padding: '10px 0',
    borderTop: '0',
    borderLeft: '0',
    borderRight: '0',
    borderRadius: '0',
    fontSize: '0.95rem',
    boxShadow: 'none',
    borderBottom: error ? '2px solid #dc3545' : '1px solid #e5e7eb',
    backgroundColor: 'transparent',
    transition: 'border-color 0.2s ease'
  });

  // Search logic remains encapsulated here
  const filteredPolicies = allPolicies.filter(p =>
    p.policyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.policyNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <>
    <Modal show={show && !showConfigModal} onHide={handleClose} size="lg" scrollable>
      <Modal.Header closeButton className="bg-light">
        <Modal.Title>Select a Health Policy</Modal.Title>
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
                        <span>Premium:</span> <strong>{formatPremium(p.premium)}</strong>
                      </div>
                    </div>
                    <Button variant="primary" size="sm" className="w-100" onClick={() => handleSelectPolicy(p)}>
                      Select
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
        <Button variant="secondary" onClick={handleClose}>Cancel</Button>
      </Modal.Footer>
    </Modal>

    {/* Policy Configuration Modal - Shows based on policy type */}
    {showConfigModal && currentPolicyDetails && (
      <Modal show={showConfigModal} onHide={handleCloseConfigModal} size="lg" scrollable backdrop="static">
        <Modal.Header closeButton>
          <Modal.Title>
            Configure Policy: {currentPolicyDetails.policyName}
            <span className="badge bg-info text-dark ms-2" style={{ fontSize: '0.75rem' }}>
              {currentPolicyDetails.policyType}
            </span>
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="mb-4 p-3 bg-light rounded">
            <p className="text-muted small mb-1">Policy Number: <strong>{currentPolicyDetails.policyNumber}</strong></p>
            <p className="text-muted small mb-1">Policy Type: <strong>{currentPolicyDetails.policyType}</strong></p>
            <p className="text-muted small mb-0">Coverage Amount: <strong>₹{currentPolicyDetails.coverageAmount?.toLocaleString()}</strong></p>
          </div>

          {/* Validity Dates - Show for both Individual and Floater */}
          <h6 className="mb-3">Policy Validity Period</h6>
          <div className="row g-3 mb-4">
            <div className="col-md-6">
              <label style={labelStyle}>Start Date <span className="text-danger">*</span></label>
              <input 
                type="date"
                className="form-control"
                style={getInputStyle()}
                value={policyStartDate}
                onChange={(e) => setPolicyStartDate(e.target.value)}
                required
              />
            </div>
            <div className="col-md-6">
              <label style={labelStyle}>End Date <span className="text-danger">*</span></label>
              <input 
                type="date"
                className="form-control"
                style={getInputStyle()}
                value={policyEndDate}
                onChange={(e) => setPolicyEndDate(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Self Details Section */}
          <h6 className="mb-3">Your Details (Auto-populated)</h6>
          <div className="border rounded p-3 mb-4" style={{ backgroundColor: '#e9ecef' }}>
            <div className="row g-3">
              <div className="col-md-6">
                <label style={labelStyle}>Full Name <span className="text-danger">*</span></label>
                <input 
                  type="text"
                  className="form-control"
                  style={getInputStyle()}
                  value={selfDetails.name}
                  disabled
                  required
                />
                <small className="text-muted">{selfDetails.name ? "Auto-populated from your profile" : "Will be populated from your registration details"}</small>
              </div>
              <div className="col-md-6">
                <label style={labelStyle}>Date of Birth <span className="text-danger">*</span></label>
                <input 
                  type="date"
                  className="form-control"
                  style={getInputStyle()}
                  value={selfDetails.dob}
                  disabled
                  required
                />
                <small className="text-muted">{selfDetails.dob ? "Auto-populated from your profile" : "Will be populated from your registration details"}</small>
              </div>
              <div className="col-md-4">
                <label style={labelStyle}>Relationship <span className="text-danger">*</span></label>
                <input 
                  type="text"
                  className="form-control"
                  style={getInputStyle()}
                  value="SELF"
                  disabled
                  required
                />
              </div>
              <div className="col-md-12">
                <label style={labelStyle}>Pre-Existing Diseases <span className="text-danger">*</span></label>
                <div className="border rounded p-3" style={{ maxHeight: '300px', overflowY: 'auto', backgroundColor: 'white' }}>
                  <div className="row g-2">
                    {preExistingDiseases.map((disease) => (
                      <div key={disease.id} className="col-md-6">
                        <div className="form-check">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            id={`self-disease-${disease.id}`}
                            checked={selfDetails.preExistingDiseases.includes(disease.name)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                // If "None" is selected, clear all others
                                if (disease.name === "None") {
                                  setSelfDetails({...selfDetails, preExistingDiseases: ["None"]});
                                } else {
                                  // Remove "None" if another disease is selected
                                  const filtered = selfDetails.preExistingDiseases.filter(d => d !== "None");
                                  setSelfDetails({...selfDetails, preExistingDiseases: [...filtered, disease.name]});
                                }
                              } else {
                                setSelfDetails({
                                  ...selfDetails, 
                                  preExistingDiseases: selfDetails.preExistingDiseases.filter(d => d !== disease.name)
                                });
                              }
                            }}
                          />
                          <label className="form-check-label" htmlFor={`self-disease-${disease.id}`} style={{ fontSize: '0.9rem', cursor: 'pointer' }}>
                            {disease.name}
                          </label>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                {selfDetails.preExistingDiseases.length > 0 && (
                  <small className="text-muted mt-2 d-block">
                    Selected: {selfDetails.preExistingDiseases.join(', ')}
                  </small>
                )}
              </div>
            </div>
          </div>

          {/* Individual Policy - Simple confirmation message */}
          

          {/* Insured Members - For FAMILY_FLOATER, SENIOR_CITIZEN, and GROUP policies */}
          {(currentPolicyDetails.policyType === "FAMILY_FLOATER" || 
            currentPolicyDetails.policyType === "SENIOR_CITIZEN" || 
            currentPolicyDetails.policyType === "GROUP") && (
            <>
              <h6 className="mb-3">
                Insured Members 
                <span className="badge bg-secondary ms-2" style={{ fontSize: '0.7rem' }}>
                  {insuredMembers.length} / {Math.max(1, (currentPolicyDetails.maxInsuredMembers || 5) - 1)}
                </span>
              </h6>
              
              {insuredMembers.map((member, idx) => (
                <div key={idx} className="border rounded p-3 mb-3">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <strong>Insured Member {idx + 1}</strong>
                    <button 
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => removeInsuredMember(idx)}
                    >
                      Remove
                    </button>
                  </div>
                  
                  <div className="row g-3">
                    <div className="col-md-4">
                      <label style={labelStyle}>Full Name <span className="text-danger">*</span></label>
                      <input 
                        type="text"
                        className="form-control"
                        style={getInputStyle()}
                        value={member.name}
                        onChange={(e) => updateInsuredMember(idx, 'name', e.target.value)}
                        placeholder="Enter full name"
                        required
                      />
                    </div>
                    <div className="col-md-4">
                      <label style={labelStyle}>Relationship <span className="text-danger">*</span></label>
                      <select
                        className="form-control"
                        style={getInputStyle()}
                        value={member.relationship}
                        onChange={(e) => updateInsuredMember(idx, 'relationship', e.target.value)}
                        required
                      >
                        <option value="">Select relationship</option>
                        <option value="MOTHER">Mother</option>
                        <option value="FATHER">Father</option>
                        <option value="SPOUSE">Spouse</option>
                        <option value="SON">Son</option>
                        <option value="DAUGHTER">Daughter</option>
                        <option value="SIBLING">Sibling</option>
                        <option value="GRANDPARENT">Grandparent</option>
                        <option value="GRANDCHILD">Grandchild</option>
                        <option value="OTHER">Other</option>
                      </select>
                    </div>
                    <div className="col-md-4">
                      <label style={labelStyle}>Date of Birth <span className="text-danger">*</span></label>
                      <input 
                        type="date"
                        className="form-control"
                        style={getInputStyle()}
                        value={member.dob}
                        onChange={(e) => updateInsuredMember(idx, 'dob', e.target.value)}
                        required
                      />
                    </div>
                    <div className="col-md-12">
                      <label style={labelStyle}>Pre-Existing Diseases <span className="text-danger">*</span></label>
                      <div className="border rounded p-3" style={{ maxHeight: '250px', overflowY: 'auto', backgroundColor: 'white' }}>
                        <div className="row g-2">
                          {preExistingDiseases.map((disease) => (
                            <div key={disease.id} className="col-md-6">
                              <div className="form-check">
                                <input
                                  className="form-check-input"
                                  type="checkbox"
                                  id={`member-${idx}-disease-${disease.id}`}
                                  checked={member.preExistingDiseases?.includes(disease.name) || false}
                                  onChange={(e) => {
                                    const currentDiseases = member.preExistingDiseases || [];
                                    if (e.target.checked) {
                                      // If "None" is selected, clear all others
                                      if (disease.name === "None") {
                                        updateInsuredMember(idx, 'preExistingDiseases', ["None"]);
                                      } else {
                                        // Remove "None" if another disease is selected
                                        const filtered = currentDiseases.filter(d => d !== "None");
                                        updateInsuredMember(idx, 'preExistingDiseases', [...filtered, disease.name]);
                                      }
                                    } else {
                                      updateInsuredMember(
                                        idx, 
                                        'preExistingDiseases', 
                                        currentDiseases.filter(d => d !== disease.name)
                                      );
                                    }
                                  }}
                                />
                                <label className="form-check-label" htmlFor={`member-${idx}-disease-${disease.id}`} style={{ fontSize: '0.9rem', cursor: 'pointer' }}>
                                  {disease.name}
                                </label>
                              </div>
                            </div>
                          ))}
                        </div>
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

              {insuredMembers.length < ((currentPolicyDetails.maxInsuredMembers || 5) - 1) && (
                <button 
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={addInsuredMember}
                >
                  <i className="bi bi-plus-circle me-1"></i> Add Insured Member
                </button>
              )}

              {insuredMembers.length === 0 && (
                <div className="text-center text-muted py-3" style={{ fontSize: '0.9rem' }}>
                  <i className="bi bi-people me-2"></i>
                  No insured members added yet. Click "Add Insured Member" to begin.
                </div>
              )}
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseConfigModal}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSavePolicy}>
            Save Policy
          </Button>
        </Modal.Footer>
      </Modal>
    )}
    </>
  );
};

export default AddPolicyModalRegistration;