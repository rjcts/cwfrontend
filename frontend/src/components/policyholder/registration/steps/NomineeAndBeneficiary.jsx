import React, { useMemo, useState } from "react";
import { useFormContext, useFieldArray, useForm } from "react-hook-form";

// --- UPDATED ACTION STYLE ---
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

const SectionHeading = ({ title, actionLabel, onAction }) => (
  <div className="d-flex justify-content-between align-items-end mt-5 mb-3">
    <h5 className="fw-light m-0" style={{ letterSpacing: "-0.5px", color: "#111827" }}>
      {title}
    </h5>
    {actionLabel && (
      <button type="button" onClick={onAction} style={actionButtonStyle}>
        {actionLabel}
      </button>
    )}
  </div>
);

const ErrorMessage = ({ error }) => {
  if (!error) return null;
  return <span style={{ fontSize: '0.75rem', color: '#dc3545', marginTop: '4px', display: 'block' }}>{error.message}</span>;
};

// --- Beneficiary Modal Component ---
const BeneficiaryModal = ({ closeModal, appendBeneficiary, hasPersonalAddress, formattedPersonalAddress }) => {
  const { register, handleSubmit, setValue, trigger, formState: { errors } } = useForm();

  const handleCopy = async () => {
    if (formattedPersonalAddress) {
      setValue("address", formattedPersonalAddress, { shouldDirty: true, shouldTouch: true, shouldValidate: true });
      await trigger("address");
    }
  };

  const onSubmit = (data) => {
    appendBeneficiary(data);
    closeModal();
  };

  return (
    <>
      <div className="modal fade show d-block" tabIndex="-1" role="dialog">
        <div className="modal-dialog modal-lg modal-dialog-centered">
          <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '12px' }}>
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="modal-header border-0 px-4 pt-4 pb-0">
                <h5 className="fw-light m-0">Add Beneficiary</h5>
                <button type="button" className="btn-close shadow-none" onClick={closeModal}></button>
              </div>
              <div className="modal-body px-4 py-4">
                <div className="row g-4">
                  <div className="col-md-6">
                    <label style={labelStyle}>Full Name</label>
                    <input {...register("name", { required: "Name is required" })} className="form-control" style={getInputStyle(errors.name)} />
                    <ErrorMessage error={errors.name} />
                  </div>
                  <div className="col-md-6">
                    <label style={labelStyle}>Relation</label>
                    <input {...register("relation", { required: "Relation is required" })} className="form-control" style={getInputStyle(errors.relation)} />
                    <ErrorMessage error={errors.relation} />
                  </div>
                  <div className="col-md-4">
                    <label style={labelStyle}>Contact No</label>
                    <input type="tel" {...register("contactNo", { required: "Required", pattern: { value: /^[6-9]\d{9}$/, message: "Invalid mobile number" } })} className="form-control" style={getInputStyle(errors.contactNo)} />
                    <ErrorMessage error={errors.contactNo} />
                  </div>
                  <div className="col-md-4">
                    <label style={labelStyle}>Date of Birth</label>
                    <input type="date" {...register("dob", { required: "Required" })} className="form-control" style={getInputStyle(errors.dob)} />
                    <ErrorMessage error={errors.dob} />
                  </div>
                  <div className="col-md-4">
                    <label style={labelStyle}>Gender</label>
                    <select className="form-select" style={getInputStyle(errors.gender)} {...register("gender", { required: "Required" })}>
                      <option value="">Select</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div className="col-12 mt-4">
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <label style={labelStyle}>Residential Address</label>
                      <button 
                        type="button" 
                        onClick={handleCopy} 
                        disabled={!hasPersonalAddress} 
                        style={actionButtonStyle}
                      >
                        <span>⎘</span> Same as Personal Address
                      </button>
                    </div>
                    <textarea {...register("address", { required: "Address required" })} rows={2} className="form-control" style={getInputStyle(errors.address)} />
                    <ErrorMessage error={errors.address} />
                  </div>
                </div>
              </div>
              <div className="modal-footer border-0 px-4 pb-4">
                <button type="button" className="btn btn-light rounded-pill px-4 btn-sm fw-medium" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn btn-dark rounded-pill px-4 btn-sm fw-medium shadow-sm">Save Beneficiary</button>
              </div>
            </form>
          </div>
        </div>
      </div>
      <div className="modal-backdrop fade show"></div>
    </>
  );
};

// --- Main Component ---
const NomineeAndBeneficiary = () => {
  const { register, formState: { errors }, trigger, getValues, setValue, control } = useFormContext();
  const { fields: beneficiaryFields, append: appendBeneficiary, remove: removeBeneficiary } = useFieldArray({ control, name: "beneficiaries" });

  const [showModal, setShowModal] = useState(false);

  const formatPersonalAddress = (address) => {
    if (!address) return "";
    const parts = [address.street, address.city, address.zipCode];
    return parts.filter((p) => p && p.trim() !== "").join(", ");
  };

  const hasPersonalAddress = useMemo(() => {
    const addr = getValues("personal.address");
    return addr && (addr.street || addr.city);
  }, [getValues]);

  const copyAddressToNominee = async () => {
    const personalAddr = getValues("personal.address");
    setValue("nominee.address", formatPersonalAddress(personalAddr), { shouldDirty: true, shouldTouch: true, shouldValidate: true });
    await trigger("nominee.address");
  };

  return (
    <div className="py-5" style={{ maxWidth: "1000px", margin: "0 auto", fontFamily: "Inter, sans-serif" }}>
      
      <div className="mb-5 px-3 text-center">
        <h2 className="fw-light m-0" style={{ letterSpacing: "-1px" }}>Nominee & Beneficiaries</h2>
        <p className="text-muted small">Update designation for account succession and benefits.</p>
      </div>

      <form noValidate className="px-3">
        {/* Nominee Identity Section */}
        <SectionHeading title="Primary Nominee" />
        <div className="row g-5 mb-4">
          <div className="col-12 col-md-4">
            <label style={labelStyle}>Full Name</label>
            <input className="form-control" style={getInputStyle(errors.nominee?.name)} {...register("nominee.name", { required: "Required" })} />
            <ErrorMessage error={errors.nominee?.name} />
          </div>
          <div className="col-12 col-md-4">
            <label style={labelStyle}>Relation</label>
            <input className="form-control" style={getInputStyle(errors.nominee?.relation)} {...register("nominee.relation", { required: "Required" })} />
            <ErrorMessage error={errors.nominee?.relation} />
          </div>
          <div className="col-12 col-md-4">
            <label style={labelStyle}>Contact No</label>
            <input type="tel" className="form-control" style={getInputStyle(errors.nominee?.contactNo)} {...register("nominee.contactNo", { required: "Required" })} />
            <ErrorMessage error={errors.nominee?.contactNo} />
          </div>
        </div>

        {/* Nominee Secondary Section */}
        <div className="row g-5 mb-4 align-items-end">
          <div className="col-12 col-md-4">
            <label style={labelStyle}>Date of Birth</label>
            <input type="date" className="form-control" style={getInputStyle(errors.nominee?.dob)} {...register("nominee.dob", { required: "Required" })} />
            <ErrorMessage error={errors.nominee?.dob} />
          </div>
          <div className="col-12 col-md-8">
            <div className="d-flex justify-content-between align-items-center mb-1">
              <label style={labelStyle}>Residential Address</label>
              <button 
                type="button" 
                onClick={copyAddressToNominee} 
                disabled={!hasPersonalAddress} 
                style={actionButtonStyle}
              >
                <span>⎘</span> Same as Personal Address
              </button>
            </div>
            <input className="form-control" style={getInputStyle(errors.nominee?.address)} {...register("nominee.address", { required: "Required" })} />
            <ErrorMessage error={errors.nominee?.address} />
          </div>
        </div>

        {/* Beneficiaries Section */}
        <SectionHeading 
          title="Beneficiaries" 
          actionLabel="+ Add Beneficiary" 
          onAction={() => setShowModal(true)} 
        />

        <div className="table-responsive">
          <table className="table table-borderless align-middle" style={{ fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #000000' }}>
                <th className="ps-0 text-muted" style={{ fontSize: '0.7rem', fontWeight: '600', textTransform: 'uppercase' }}>Identity</th>
                <th className="text-muted" style={{ fontSize: '0.7rem', fontWeight: '600', textTransform: 'uppercase' }}>Relation</th>
                <th className="text-muted" style={{ fontSize: '0.7rem', fontWeight: '600', textTransform: 'uppercase' }}>Contact</th>
                <th className="text-end pe-0 text-muted" style={{ fontSize: '0.7rem', fontWeight: '600', textTransform: 'uppercase' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {beneficiaryFields.length === 0 ? (
                <tr><td colSpan="4" className="text-muted py-5 ps-0 text-center border-bottom">No beneficiaries found.</td></tr>
              ) : (
                beneficiaryFields.map((item, idx) => (
                  <tr key={item.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                    <td className="ps-0 py-3">
                      <div className="fw-medium" style={{ color: '#111827' }}>{item.name}</div>
                      <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>{item.address}</div>
                    </td>
                    <td className="text-muted">{item.relation}</td>
                    <td className="text-muted">{item.contactNo}</td>
                    <td className="text-end pe-0">
                      <button 
                        type="button" 
                        onClick={() => removeBeneficiary(idx)} 
                        style={{ fontSize: '0.6rem', border: 'none', background: 'none', color: '#ef4444', fontWeight: '700', textTransform: 'uppercase' }}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </form>

      {showModal && (
        <BeneficiaryModal 
          closeModal={() => setShowModal(false)}
          appendBeneficiary={appendBeneficiary}
          hasPersonalAddress={hasPersonalAddress}
          formattedPersonalAddress={formatPersonalAddress(getValues("personal.address"))}
        />
      )}

      <style>{`
        button:hover { opacity: 0.8; }
        button:disabled { opacity: 0.5; cursor: not-allowed; }
      `}</style>
    </div>
  );
};

export default NomineeAndBeneficiary;