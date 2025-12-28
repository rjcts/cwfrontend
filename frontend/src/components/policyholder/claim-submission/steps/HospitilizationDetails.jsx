import React from 'react';
import { useFormContext } from 'react-hook-form';

const HospitalizationDetails = () => {

  const { register, formState: { errors } } = useFormContext();

  return (
    <div className="container-fluid px-0">
      <h5 className="text-secondary fw-bold mb-4">
        <i className="bi bi-hospital me-2 text-danger"></i>Hospitalization & Treatment Details
      </h5>

      {/* Section 1: Hospital Info */}
      <div className="row g-3 mb-4">
        <div className="col-md-8">
          <label className="form-label fw-semibold">Hospital Name</label>
          <div className="input-group shadow-sm">
            <span className="input-group-text bg-white"><i className="bi bi-building"></i></span>
            <input 
              {...register("hospitalDetails.hospitalName", { required: "Hospital name is required" })}
              type="text" 
              className={`form-control ${errors.hospitalDetails?.hospitalName ? 'is-invalid' : ''}`}
              placeholder="e.g. Apollo Hospital" 
            />
          </div>
          {errors.hospitalDetails?.hospitalName && <div className="text-danger small mt-1">{errors.hospitalDetails.hospitalName.message}</div>}
        </div>
        <div className="col-md-4">
          <label className="form-label fw-semibold">City</label>
          <input 
            {...register("hospitalDetails.city")}
            type="text" 
            className="form-control shadow-sm" 
            placeholder="e.g. Hyderabad" 
          />
        </div>
      </div>

      {/* Section 2: Dates of Stay */}
      <div className="row g-3 mb-4 p-3 bg-light rounded mx-0">
        <div className="col-md-6">
          <label className="form-label fw-semibold">Date of Admission</label>
          <input 
            {...register("hospitalDetails.admissionDate", { required: true })}
            type="date" 
            className="form-control shadow-sm" 
          />
        </div>
        <div className="col-md-6">
          <label className="form-label fw-semibold">Date of Discharge</label>
          <input 
            {...register("hospitalDetails.dischargeDate", { required: true })}
            type="date" 
            className="form-control shadow-sm" 
          />
        </div>
        <div className="col-12 mt-2">
          <small className="text-muted"><i className="bi bi-info-circle me-1"></i> Ensure dates match the discharge summary exactly.</small>
        </div>
      </div>

      {/* Section 3: Treatment Details */}
      <div className="row g-3 mb-4">
        <div className="col-md-6">
          <label className="form-label fw-semibold">Reason for Hospitalization</label>
          <input 
            {...register("hospitalDetails.reason", { required: "Please specify the reason" })}
            type="text" 
            className="form-control shadow-sm" 
            placeholder="e.g. Fever, Surgery, Accident" 
          />
        </div>
        <div className="col-md-6">
          <label className="form-label fw-semibold">Treatment Type</label>
          <select 
            {...register("hospitalDetails.treatmentType")}
            className="form-select shadow-sm"
          >
            <option value="medical">Medical Management</option>
            <option value="surgical">Surgical</option>
            <option value="daycare">Day Care Procedure</option>
            <option value="maternity">Maternity</option>
          </select>
        </div>
        <div className="col-12">
          <label className="form-label fw-semibold">Consultant Doctor Name</label>
          <div className="input-group shadow-sm">
            <span className="input-group-text bg-white"><i className="bi bi-person-badge"></i></span>
            <input 
              {...register("hospitalDetails.doctorName")}
              type="text" 
              className="form-control" 
              placeholder="Dr. Name" 
            />
          </div>
        </div>
      </div>

      {/* Section 4: Room Type */}
      <div className="mb-2">
        <label className="form-label fw-semibold">Room Category Occupied</label>
        <div className="d-flex gap-3 flex-wrap">
          {['General Ward', 'Semi-Private', 'Private AC', 'ICU'].map((room) => (
            <div key={room} className="form-check border p-2 px-3 rounded shadow-sm bg-white">
              <input 
                {...register("hospitalDetails.roomType")}
                className="form-check-input" 
                type="radio" 
                id={room} 
                value={room} 
              />
              <label className="form-check-label ms-1" htmlFor={room}>{room}</label>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HospitalizationDetails;