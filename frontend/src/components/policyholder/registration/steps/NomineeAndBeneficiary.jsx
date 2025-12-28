import React, { useMemo, useState } from "react";
import { useFormContext, useFieldArray, useForm } from "react-hook-form";

// --- Helper Component for Beneficiary Modal ---
const BeneficiaryModal = ({ closeModal, appendBeneficiary, hasPersonalAddress, formattedPersonalAddress }) => {
  const { register, handleSubmit, setValue, trigger, formState: { errors }, } = useForm({
    defaultValues: {
      name: "",
      relation: "",
      contactNo: "",
      dob: "",
      gender: "",
      address: "",
    },
  });

  const handleCopy = async () => {
    if (formattedPersonalAddress) {
      setValue("address", formattedPersonalAddress, {
        shouldDirty: true,
        shouldTouch: true,
        shouldValidate: true
      });
      await trigger("address");
    }
  };

  const onSubmit = (data) => {
    appendBeneficiary(data);
    closeModal();
  };

  return (
    <>
      <div className="modal fade show" style={{ display: "block" }} aria-modal="true" role="dialog">
        <div className="modal-dialog modal-lg modal-dialog-centered">
          <div className="modal-content">
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="modal-header">
                <h5 className="modal-title">Add Beneficiary</h5>
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Close"
                  onClick={closeModal}
                ></button>
              </div>

              <div className="modal-body">
                <div className="row g-3">
                  {/* Name (required) */}
                  <div className="col-12 col-md-6">
                    <label className="form-label">Name</label>
                    <input
                      type="text"
                      className={`form-control ${errors.name ? "is-invalid" : ""}`}
                      {...register("name", {
                        required: "Name is required",
                      })}
                    />
                    <div className="invalid-feedback">{errors.name?.message}</div>
                  </div>

                  {/* Relation (required) */}
                  <div className="col-12 col-md-6">
                    <label className="form-label">Relation</label>
                    <input
                      type="text"
                      className={`form-control ${errors.relation ? "is-invalid" : ""}`}
                      {...register("relation", {
                        required: "Relation is required",
                      })}
                    />
                    <div className="invalid-feedback">{errors.relation?.message}</div>
                  </div>

                  {/* Contact No (required + pattern) */}
                  <div className="col-12 col-md-6">
                    <label className="form-label">Contact No</label>
                    <input
                      type="tel"
                      className={`form-control ${errors.contactNo ? "is-invalid" : ""}`}
                      placeholder="10-digit mobile number"
                      {...register("contactNo", {
                        required: "Contact number is required",
                        pattern: {
                          value: /^[6-9]\d{9}$/,
                          message: "Enter a valid 10-digit Indian mobile number",
                        },
                      })}
                    />
                    <div className="invalid-feedback">{errors.contactNo?.message}</div>
                  </div>

                  {/* Date of Birth (required) */}
                  <div className="col-12 col-md-6">
                    <label className="form-label">Date of Birth</label>
                    <input
                      type="date"
                      className={`form-control ${errors.dob ? "is-invalid" : ""}`}
                      {...register("dob", {
                        required: "Date of birth is required",
                      })}
                    />
                    <div className="invalid-feedback">{errors.dob?.message}</div>
                  </div>

                  {/* Gender (required) */}
                  <div className="col-12 col-md-6">
                    <label className="form-label">Gender</label>
                    <select
                      className={`form-select ${errors.gender ? "is-invalid" : ""}`}
                      {...register("gender", {
                        required: "Gender is required",
                      })}
                    >
                      <option value="">Select</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                    <div className="invalid-feedback">{errors.gender?.message}</div>
                  </div>

                  {/* Address (required + copy button) */}
                  <div className="col-12">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <label htmlFor="address" className="form-label mb-0">Address</label>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary"
                        onClick={handleCopy}
                        disabled={!hasPersonalAddress}
                        title={hasPersonalAddress ? "Copy personal address" : "Fill personal address first"}
                      >
                        Same as Personal Address
                      </button>
                    </div>
                    <textarea
                      rows={3}
                      className={`form-control ${errors.address ? "is-invalid" : ""}`}
                      placeholder="House/Street, City, State, ZIP"
                      {...register("address", {
                        required: "Address is required",
                      })}
                    ></textarea>
                    <div className="invalid-feedback">{errors.address?.message}</div>
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={closeModal}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Beneficiary
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
      {/* Backdrop */}
      <div className="modal-backdrop fade show"></div>
    </>
  );
};


// --- Main Component ---
const NomineeAndBeneficiary = () => {

  const { register, formState: { errors }, trigger, getValues, setValue, control } = useFormContext();

  // ---- Beneficiaries field array (top-level: beneficiaries[]) ----
  const {
    fields: beneficiaryFields,
    append: appendBeneficiary,
    remove: removeBeneficiary
  } = useFieldArray({ control, name: "beneficiaries", });

  // ---- Modal state for adding a beneficiary ----
  const [showModal, setShowModal] = useState(false);
  const openModal = () => setShowModal(true);
  const closeModal = () => setShowModal(false);

  // ---- Nominee helpers (copy personal address) ----
  const formatPersonalAddress = (address) => {
    if (!address) return "";
    const parts = [
      address.roomNo,
      address.street,
      address.city,
      address.state,
      address.zipCode,
    ];
    return parts.filter((p) => p && p.trim() !== "").join(", ");
  };

  const hasPersonalAddress = useMemo(() => {
    const addr = getValues("personal.address");
    if (!addr) return false;
    const { roomNo, street, city, state, zipCode } = addr;
    return [roomNo, street, city, state, zipCode].some(Boolean);
  }, [getValues]);

  const copyPersonalAddressToNominee = async () => {
    const personalAddr = getValues("personal.address");
    const composed = formatPersonalAddress(personalAddr);
    setValue("nominee.address", composed, { shouldDirty: true, shouldTouch: true });
    await trigger("nominee.address");
  };



  return (
    <section className="py-4 mx-auto" style={{ maxWidth: "900px" }}>
      {/* ======================= Nominee Details ======================= */}
      <div>
        <h1 className="h5 text-center fw-semibold mb-3 pb-2 border-bottom"> Nominee Details </h1>

        <div className="row g-3">
          {/* Nominee Name (required) */}
          <div className="col-12 col-md-4">
            <label htmlFor="nomineeName" className="form-label"> Nominee Name </label>
            <input type="text" id="nomineeName"
              className={`form-control ${errors.nominee?.name ? "is-invalid" : ""}`}
              {...register("nominee.name", {
                required: "Nominee name is required",
                onBlur: () => trigger("nominee.name"), // async not needed here
              })}
            />
            <div className="invalid-feedback">{errors.nominee?.name?.message}</div>
          </div>

          {/* Relation (required) */}
          <div className="col-12 col-md-4">
            <label htmlFor="nomineeRelation" className="form-label">
              Relation
            </label>
            <input
              type="text"
              id="nomineeRelation"
              className={`form-control ${errors.nominee?.relation ? "is-invalid" : ""
                }`}
              {...register("nominee.relation", {
                required: "Relation is required",
                onBlur: () => trigger("nominee.relation"),
              })}
            />
            <div className="invalid-feedback">
              {errors.nominee?.relation?.message}
            </div>
          </div>

          {/* Contact No (required + pattern) */}
          <div className="col-12 col-md-4">
            <label htmlFor="nomineeContact" className="form-label">
              Contact No
            </label>
            <input
              type="tel"
              id="nomineeContact"
              className={`form-control ${errors.nominee?.contactNo ? "is-invalid" : ""
                }`}
              {...register("nominee.contactNo", {
                required: "Contact number is required",
                pattern: {
                  value: /^[6-9]\d{9}$/,
                  message: "Enter a valid 10-digit Indian mobile number",
                },
                onBlur: () => trigger("nominee.contactNo"),
              })}
            />
            <div className="invalid-feedback">
              {errors.nominee?.contactNo?.message}
            </div>
          </div>
        </div>

        <div className="row g-2">
          {/* DOB (required) */}
          <div className="col-12 col-md-4 mt-3">
            <label htmlFor="nomineeDOB" className="form-label">
              Date of Birth
            </label>
            <input
              type="date"
              id="nomineeDOB"
              className={`form-control ${errors.nominee?.dob ? "is-invalid" : ""}`}
              {...register("nominee.dob", {
                required: "Date of birth is required",
                onBlur: () => trigger("nominee.dob"),
              })}
            />
            <div className="invalid-feedback">{errors.nominee?.dob?.message}</div>
          </div>

          {/* Gender (required) */}
          <div className="col-12 col-md-4 mt-3">
            <label htmlFor="nomineeGender" className="form-label">
              Gender
            </label>
            <select
              id="nomineeGender"
              className={`form-select ${errors.nominee?.gender ? "is-invalid" : ""}`}
              {...register("nominee.gender", {
                required: "Gender is required",
                onBlur: () => trigger("nominee.gender"),
              })}
            >
              <option value="">Select</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
            <div className="invalid-feedback">
              {errors.nominee?.gender?.message}
            </div>
          </div>
        </div>

        {/* Address (required + copy button) */}
        <div className="col-12 mt-3">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <label htmlFor="nomineeAddress" className="form-label mb-0">
              Nominee Address
            </label>
            <button
              type="button"
              className="btn btn-sm btn-outline-primary"
              onClick={copyPersonalAddressToNominee}
              disabled={!hasPersonalAddress}
              title={
                hasPersonalAddress
                  ? "Copy personal address"
                  : "Fill personal address first"
              }
            >
              Same as Personal Address
            </button>
          </div>
          <textarea
            id="nomineeAddress"
            className={`form-control ${errors.nominee?.address ? "is-invalid" : ""}`}
            rows={3}
            {...register("nominee.address", {
              required: "Address is required",
              onBlur: () => trigger("nominee.address"),
            })}
          ></textarea>
          <div className="invalid-feedback">
            {errors.nominee?.address?.message}
          </div>
        </div>
      </div>

      {/* ======================= Beneficiaries ======================= */}
      <div className="mt-5">
        <h1 className="h5 text-center fw-semibold mb-3 pb-2 border-bottom"> Beneficiary Details </h1>
        <h2 className="h6 mb-3 pt-2 pb-2 d-flex justify-content-between align-items-center">
          <span>Beneficiaries</span>
          <button type="button" className="btn btn-sm btn-primary" onClick={openModal}>
            + Add Beneficiary
          </button>
        </h2>

        {/* Cards list */}
        {beneficiaryFields.length === 0 ? (
          <p className="text-muted">No beneficiaries added yet.</p>
        ) : (
          <div className="row g-3">
            {beneficiaryFields.map((item, idx) => (
              <div className="col-12" key={item.id}>
                <div className="card shadow-sm">
                  <div className="card-body d-flex justify-content-between align-items-start">
                    <div>
                      <h5 className="card-title mb-1">
                        {item.name || <em>Unnamed</em>}
                      </h5>
                      <p className="card-text mb-1 text-muted">
                        Relation: {item.relation || "-"} &nbsp;|&nbsp;
                        Gender: {item.gender || "-"} &nbsp;|&nbsp;
                        DOB: {item.dob || "-"}  &nbsp;|&nbsp;
                        Contact: {item.contactNo || "-"}
                      </p>
                      <p className="card-text text-muted">
                        Address: {item.address || "-"}
                      </p>
                    </div>
                    <div className="ms-3">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => removeBeneficiary(idx)}
                        title="Remove beneficiary"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ======================= Modal (Refactored) ======================= */}
      {showModal && (
        <BeneficiaryModal closeModal={closeModal}
          appendBeneficiary={appendBeneficiary}
          hasPersonalAddress={hasPersonalAddress}
          formattedPersonalAddress={formatPersonalAddress(getValues("personal.address"))}
        />
      )}
    </section>
  );
};

export default NomineeAndBeneficiary;