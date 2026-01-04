import { useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import AddPolicyModal from "../../../common/policy/AddPolicyModal";

const PolicyDetails = () => {
  const { control, getValues, setValue } = useFormContext();
  const selectedPolicies = useWatch({ control, name: "policy" }) || [];
  
  const [showModal, setShowModal] = useState(false);

  const handleAddPolicy = (newPolicy) => {
    const currentPolicies = getValues("policy") || [];
    const alreadyExists = currentPolicies.some(p => p.id === newPolicy.id);
    if (!alreadyExists) {
      setValue("policy", [...currentPolicies, newPolicy], { shouldDirty: true, shouldValidate: true });
    }
  };

  const handleRemove = (id) => {
    const updated = selectedPolicies.filter(p => p.id !== id);
    setValue("policy", updated, { shouldDirty: true });
  };

  // Shared Minimal Styles
  const labelStyle = { 
    fontSize: '0.7rem', 
    fontWeight: '600', 
    color: '#6b7280', 
    textTransform: 'uppercase',
    letterSpacing: '0.025em'
  };

  const actionButtonStyle = {
  fontSize: '0.65rem',
  fontWeight: '700',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  color: '#2563eb', // Professional Blue
  backgroundColor: '#eff6ff', // Very light blue background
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
          <h2 className="fw-light m-0" style={{ letterSpacing: "-1px" }}>Policies</h2>
          <p className="text-muted small m-0">Manage active insurance coverages associated with this profile.</p>
        </div>
        <button 
          className="btn btn-link text-decoration-none"
          style={actionButtonStyle }
          onClick={() => setShowModal(true)}
        >
          + Add New Policy
        </button>
      </div>

      {/* Selected List - Minimal Table-like Layout */}
      <div className="mt-4">
        {selectedPolicies.length === 0 ? (
          <div className="py-5 text-center border rounded-3" style={{ borderStyle: 'dashed !important', borderColor: '#e5e7eb !important' }}>
            <p className="text-muted fw-light m-0">No policies have been linked yet.</p>
          </div>
        ) : (
          <div className="row g-0">
            {/* Table Header Labels */}
            <div className="col-12 d-none d-md-flex pb-2 border-bottom mb-3">
              <div className="col-md-5" style={labelStyle}>Policy Name & ID</div>
              <div className="col-md-3" style={labelStyle}>Premium</div>
              <div className="col-md-3" style={labelStyle}>Status</div>
              <div className="col-md-1"></div>
            </div>

            {selectedPolicies.map((p) => (
              <div key={p.id} className="col-12 d-flex align-items-center py-4 border-bottom hover-bg-light">
                <div className="col-md-5">
                  <div className="fw-semibold small text-uppercase" style={{ fontSize: '0.65rem', color: '#4f46e5' }}>
                    {p.policyNumber || "N/A"}
                  </div>
                  <div className="fw-medium text-dark" style={{ fontSize: '1rem' }}>
                    {p.policyName || p.policyType}
                  </div>
                </div>
                
                <div className="col-md-3">
                  <span className="text-dark fw-light">{p.premium}</span>
                </div>

                <div className="col-md-3">
                  <span className="badge rounded-pill px-3 fw-medium" style={{ backgroundColor: '#ecfdf5', color: '#059669', fontSize: '0.7rem' }}>
                    Active
                  </span>
                </div>

                <div className="col-md-1 text-end">
                  <button 
                    className="btn btn-sm p-0 border-0 text-danger opacity-70 hover-opacity-100"
                    style={{ fontSize: '0.8rem' }}
                    onClick={() => handleRemove(p.id)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal - Ensure your AddPolicyModal component internal inputs use border-bottom styling */}
      <AddPolicyModal 
        show={showModal} 
        handleClose={() => setShowModal(false)} 
        onAdd={handleAddPolicy} 
      />
    </div>
  );
};

export default PolicyDetails;