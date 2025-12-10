
import React from "react";
import { useFormContext } from "react-hook-form";

const PersonalDetails = () => {
  const { register, formState: { errors }, trigger } = useFormContext();

  return (
    <section className="py-4">
      <form className="mx-auto" style={{ maxWidth: "900px" }} noValidate>
        {/* Personal Information */}
        <div>
          <h1 className="h5 text-center fw-semibold mb-3">Personal Information</h1>

          {/* Name row: First / Middle / Last */}
          <div className="row g-3">
            <div className="col-12 col-md-4">
              <label htmlFor="firstName" className="form-label">First Name</label>
              <input
                type="text"
                id="firstName"
                className={`form-control ${errors.personal?.name?.firstName ? "is-invalid" : ""}`}
                {...register("personal.name.firstName", {
                  required: "First name is required",
                  onBlur: async () => { await trigger("personal.name.firstName"); },
                })}
              />
              <div className="invalid-feedback">
                {errors.personal?.name?.firstName?.message}
              </div>
            </div>

            <div className="col-12 col-md-4">
              <label htmlFor="middleName" className="form-label">Middle Name</label>
              <input
                type="text"
                id="middleName"
                className="form-control"
                {...register("personal.name.middleName")}
              />
            </div>

            <div className="col-12 col-md-4">
              <label htmlFor="lastName" className="form-label">Last Name</label>
              <input
                type="text"
                id="lastName"
                className={`form-control ${errors.personal?.name?.lastName ? "is-invalid" : ""}`}
                {...register("personal.name.lastName", {
                  required: "Last name is required",
                  onBlur: async () => { await trigger("personal.name.lastName"); },
                })}
              />
              <div className="invalid-feedback">
                {errors.personal?.name?.lastName?.message}
              </div>
            </div>
          </div>

          {/* DOB / Gender / Marital Status */}
          <div className="row g-3 mt-3">
            <div className="col-12 col-md-4">
              <label htmlFor="dateOfBirth" className="form-label">Date of Birth</label>
              <input
                type="date"
                id="dateOfBirth"
                className={`form-control ${errors.personal?.dateOfBirth ? "is-invalid" : ""}`}
                {...register("personal.dateOfBirth", {
                  required: "Date of birth is required",
                  onBlur: async () => { await trigger("personal.dateOfBirth"); },
                })}
              />
              <div className="invalid-feedback">
                {errors.personal?.dateOfBirth?.message}
              </div>
            </div>

            <div className="col-12 col-md-4">
              <label htmlFor="gender" className="form-label">Gender</label>
              <select
                id="gender"
                className={`form-select ${errors.personal?.gender ? "is-invalid" : ""}`}
                {...register("personal.gender", {
                  validate: (val) => (val ? true : "Please select gender"),
                  onBlur: async () => { await trigger("personal.gender"); },
                })}
              >
                <option value="">Select</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
                <option value="prefer_not_to_say">Prefer not to say</option>
              </select>
              <div className="invalid-feedback">
                {errors.personal?.gender?.message}
              </div>
            </div>

            <div className="col-12 col-md-4">
              <label htmlFor="maritalStatus" className="form-label">Marital Status</label>
              <select
                id="maritalStatus"
                className={`form-select ${errors.personal?.maritalStatus ? "is-invalid" : ""}`}
                {...register("personal.maritalStatus", {
                  validate: (val) => (val ? true : "Please select marital status"),
                  onBlur: async () => { await trigger("personal.maritalStatus"); },
                })}
              >
                <option value="">Select</option>
                <option value="single">Single</option>
                <option value="married">Married</option>
                <option value="widowed">Widowed</option>
                <option value="divorced">Divorced</option>
              </select>
              <div className="invalid-feedback">
                {errors.personal?.maritalStatus?.message}
              </div>
            </div>
          </div>

          {/* Mobile / Alternate Mobile */}
          <div className="row g-3 mt-3">
            <div className="col-12 col-md-6">
              <label htmlFor="mobileNo" className="form-label">Mobile No</label>
              <input
                type="tel"
                id="mobileNo"
                className={`form-control ${errors.personal?.mobileNo ? "is-invalid" : ""}`}
                {...register("personal.mobileNo", {
                  pattern: {
                    // Simple Indian mobile pattern (starts 6-9, 10 digits)
                    value: /^[6-9]\d{9}$/,
                    message: "Enter a valid 10-digit mobile number",
                  },
                  onBlur: async () => { await trigger("personal.mobileNo"); },
                })}
              />
              <div className="invalid-feedback">
                {errors.personal?.mobileNo?.message}
              </div>
            </div>

            <div className="col-12 col-md-6">
              <label htmlFor="altMobileNo" className="form-label">Alternate Mobile No</label>
              <input
                type="tel"
                id="altMobileNo"
                className={`form-control ${errors.personal?.altMobileNo ? "is-invalid" : ""}`}
                {...register("personal.altMobileNo", {
                  pattern: {
                    value: /^[6-9]\d{9}$/,
                    message: "Enter a valid 10-digit mobile number",
                  },
                  onBlur: async () => { await trigger("personal.altMobileNo"); },
                })}
              />
              <div className="invalid-feedback">
                {errors.personal?.altMobileNo?.message}
              </div>
            </div>
          </div>
        </div>

        {/* Communication Address */}
        <div className="mt-4">
          <h1 className="h5 text-center fw-semibold mb-3">Communication Address</h1>

          <div className="row g-3">
            <div className="col-12 col-md-4">
              <label htmlFor="roomNo" className="form-label">Room/Flat No</label>
              <input
                type="text"
                id="roomNo"
                className="form-control"
                {...register("personal.address.roomNo")}
              />
            </div>

            <div className="col-12 col-md-4">
              <label htmlFor="street" className="form-label">Street</label>
              <input
                type="text"
                id="street"
                className="form-control"
                {...register("personal.address.street")}
              />
            </div>

            <div className="col-12 col-md-4">
              <label htmlFor="city" className="form-label">City</label>
              <input
                type="text"
                id="city"
                className="form-control"
                {...register("personal.address.city")}
              />
            </div>

            <div className="col-12 col-md-4">
              <label htmlFor="state" className="form-label">State</label>
              <input
                type="text"
                id="state"
                className="form-control"
                {...register("personal.address.state")}
              />
            </div>

            <div className="col-12 col-md-4">
              <label htmlFor="zipCode" className="form-label">ZIP Code</label>
              <input
                type="text"
                id="zipCode"
                className={`form-control ${errors.personal?.address?.zipCode ? "is-invalid" : ""}`}
                {...register("personal.address.zipCode", {
                  pattern: {
                    // Indian PIN code: 6 digits
                    value: /^\d{6}$/,
                    message: "Enter a valid 6-digit PIN/ZIP code",
                  },
                  onBlur: async () => { await trigger("personal.address.zipCode"); },
                })}
              />
              <div className="invalid-feedback">
                {errors.personal?.address?.zipCode?.message}
              </div>
            </div>
          </div>
        </div>

        {/* Nominee Details */}
        <div className="mt-4">
          <h1 className="h5 text-center fw-semibold mb-3">Nominee Details</h1>

          <div className="row g-3">
            <div className="col-12 col-md-4">
              <label htmlFor="nomineeName" className="form-label">Nominee Name</label>
              <input
                type="text"
                id="nomineeName"
                className="form-control"
                {...register("personal.nomineeDetails.name")}
              />
            </div>

            <div className="col-12 col-md-4">
              <label htmlFor="nomineeRelation" className="form-label">Relation</label>
              <input
                type="text"
                id="nomineeRelation"
                className="form-control"
                {...register("personal.nomineeDetails.relation")}
              />
            </div>

            <div className="col-12 col-md-4">
              <label htmlFor="nomineeContact" className="form-label">Contact No</label>
              <input
                type="tel"
                id="nomineeContact"
                className={`form-control ${errors.personal?.nomineeDetails?.contactNo ? "is-invalid" : ""}`}
                {...register("personal.nomineeDetails.contactNo", {
                  pattern: {
                    value: /^[6-9]\d{9}$/,
                    message: "Enter a valid 10-digit mobile number",
                  },
                  onBlur: async () => { await trigger("personal.nomineeDetails.contactNo"); },
                })}
              />
              <div className="invalid-feedback">
                {errors.personal?.nomineeDetails?.contactNo?.message}
              </div>
            </div>
          </div>
        </div>
      </form>
    </section>
  );
};

export default PersonalDetails;
