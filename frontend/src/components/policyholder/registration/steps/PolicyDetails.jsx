import { useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import AddPolicyModalRegistration from "../../../common/policy/AddPolicyModalRegistration";
import { toast } from "react-hot-toast";

const PolicyDetails = () => {
  const { control, getValues, setValue } = useFormContext();
  const selectedPolicies = useWatch({ control, name: "registeredPolicies" }) || [];
  
  const [showModal, setShowModal] = useState(false);

  const handleAddPolicy = (policyData) => {
    // Check if policy already exists
    const currentPolicies = getValues("registeredPolicies") || [];
    const alreadyExists = currentPolicies.some(p => p.policyNumber === policyData.policyNumber);
    
    if (alreadyExists) {
      toast.error("This policy has already been added");
      return;
    }

    // Add to existing policies array
    setValue("registeredPolicies", [...currentPolicies, policyData], { shouldDirty: true, shouldValidate: true });
  };

  const handleRemove = (policyNumber) => {
    const updated = selectedPolicies.filter(p => p.policyNumber !== policyNumber);
    setValue("registeredPolicies", updated, { shouldDirty: true });
    toast.success("Policy removed");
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

  const actionButtonStyle = {
    fontSize: '0.65rem',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: '#2563eb',
    backgroundColor: '#eff6ff',
    padding: '4px 10px',
    borderRadius: '4px',
    border: 'none',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px'
  };

  return (
    <div className="container py-5" style={{ maxWidth: "1000px", fontFamily: "Inter, sans-serif" }}>
      
      {/* Header Section */}
      <div className="d-flex justify-content-between align-items-end mb-5">
        <div>
          <h2 className="fw-light m-0" style={{ letterSpacing: "-1px" }}>Policy Registration</h2>
          <p className="text-muted small m-0">Register insurance policies for your account (one at a time).</p>
        </div>
        <button 
          className="btn btn-link text-decoration-none"
          style={actionButtonStyle}
          onClick={() => setShowModal(true)}
        >
          + Add Policy
        </button>
      </div>

      {/* Selected Policies Display - Concise Table Format */}
      <div className="mt-4">
        {selectedPolicies.length === 0 ? (
          <div className="py-5 text-center border rounded-3" style={{ borderStyle: 'dashed !important', borderColor: '#e5e7eb !important' }}>
            <p className="text-muted fw-light m-0">No policies have been registered yet.</p>
          </div>
        ) : (
          <div className="border rounded-3 overflow-hidden">
            {/* Table Header */}
            <div className="row g-0 bg-light border-bottom px-4 py-3 d-none d-md-flex">
              <div className="col-md-3" style={labelStyle}>Policy Details</div>
              <div className="col-md-2" style={labelStyle}>Coverage</div>
              <div className="col-md-2" style={labelStyle}>Validity</div>
              <div className="col-md-4" style={labelStyle}>Insured Members</div>
              <div className="col-md-1" style={labelStyle}></div>
            </div>

            {/* Policy Rows */}
            {selectedPolicies.map((policy, index) => (
              <div key={policy.policyNumber} className="row g-0 px-4 py-4 border-bottom align-items-center">
                {/* Policy Details */}
                <div className="col-md-3 mb-3 mb-md-0">
                  <div className="fw-semibold small text-uppercase mb-1" style={{ fontSize: '0.65rem', color: '#4f46e5' }}>
                    {policy.policyNumber}
                  </div>
                  <div className="fw-medium text-dark" style={{ fontSize: '0.95rem' }}>
                    {policy.policyName}
                  </div>
                  <span className="badge rounded-pill px-2 mt-1" style={{ backgroundColor: '#ecfdf5', color: '#059669', fontSize: '0.65rem' }}>
                    {policy.status}
                  </span>
                </div>

                {/* Coverage */}
                <div className="col-md-2 mb-3 mb-md-0">
                  <small className="text-muted d-block d-md-none mb-1" style={labelStyle}>Coverage</small>
                  <div className="fw-semibold" style={{ fontSize: '0.9rem' }}>
                    ₹{(policy.totalSumInsured / 100000).toFixed(1)}L
                  </div>
                  <small className="text-muted" style={{ fontSize: '0.7rem' }}>
                    Remaining: ₹{(policy.remainingBalance / 100000).toFixed(1)}L
                  </small>
                </div>

                {/* Validity */}
                <div className="col-md-2 mb-3 mb-md-0">
                  <small className="text-muted d-block d-md-none mb-1" style={labelStyle}>Validity</small>
                  {policy.validity && (
                    <div style={{ fontSize: '0.8rem' }}>
                      <div className="fw-medium">{policy.validity.startDate}</div>
                      <div className="text-muted">to {policy.validity.endDate}</div>
                    </div>
                  )}
                </div>

                {/* Insured Members - Single Row Format */}
                <div className="col-md-4 mb-3 mb-md-0">
                  <small className="text-muted d-block d-md-none mb-1" style={labelStyle}>Insured Members</small>
                  {policy.insuredMembers && policy.insuredMembers.length > 0 ? (
                    <div style={{ fontSize: '0.75rem' }}>
                      {policy.insuredMembers.map((member, idx) => (
                        <div key={idx} className="d-flex align-items-center gap-2 mb-1">
                          <span className="badge bg-secondary" style={{ fontSize: '0.65rem', minWidth: '20px' }}>
                            {idx + 1}
                          </span>
                          <span className="fw-medium">{member.name}</span>
                          <span className="text-muted">({member.relationship})</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <small className="text-muted fst-italic">Self</small>
                  )}
                </div>

                {/* Actions */}
                <div className="col-md-1 text-end">
                  <button 
                    className="btn btn-sm p-0 border-0 text-danger"
                    style={{ fontSize: '0.75rem', fontWeight: '600' }}
                    onClick={() => handleRemove(policy.policyNumber)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Policy Selection Modal */}
      <AddPolicyModalRegistration 
        show={showModal} 
        handleClose={() => setShowModal(false)} 
        onAdd={handleAddPolicy} 
      />

      <style>{`
        button:hover { opacity: 0.8; }
        button:disabled { opacity: 0.5; cursor: not-allowed; }
      `}</style>
    </div>
  );
};

export default PolicyDetails;