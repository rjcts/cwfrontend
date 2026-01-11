import React from 'react';
import { useFormContext } from 'react-hook-form';

const HospitalizationDetails = () => {

  const { register, formState: { errors }, watch } = useFormContext();
  
  // Watch dates for validation
  const admissionDate = watch("hospitalDetails.admissionDate");
  const dischargeDate = watch("hospitalDetails.dischargeDate");

  return (
    <div className="container-fluid px-0">
      
      {/* Page Header */}
      <div className="mb-4 pb-3 border-bottom">
        <h5 className="text-dark fw-bold mb-2">
          <i className="bi bi-hospital-fill me-2 text-primary"></i>
          Hospitalization & Treatment Details
        </h5>
        <p className="text-muted small mb-0">
          Please provide accurate information as per your hospital discharge summary and medical records.
        </p>
      </div>

      {/* Section 1: Hospital Information */}
      <div className="card border-0 shadow-sm mb-4" style={{ borderRadius: '12px' }}>
        <div className="card-body p-4">
          <h6 className="fw-bold text-secondary mb-3">
            <i className="bi bi-building me-2"></i>Hospital Information
          </h6>
          
          <div className="row g-3">
            <div className="col-md-8">
              <label className="form-label fw-semibold text-dark">
                Hospital Name <span className="text-danger">*</span>
              </label>
              <div className="input-group">
                <span className="input-group-text bg-light border-end-0">
                  <i className="bi bi-hospital text-primary"></i>
                </span>
                <input 
                  {...register("hospitalDetails.name", { 
                    required: "Hospital name is required",
                    minLength: { value: 3, message: "Hospital name must be at least 3 characters" }
                  })}
                  type="text" 
                  className={`form-control border-start-0 ${errors.hospitalDetails?.name ? 'is-invalid' : ''}`}
                  placeholder="e.g., Apollo Hospital, Fortis Healthcare" 
                  style={{ borderRadius: '0 8px 8px 0' }}
                />
              </div>
              {errors.hospitalDetails?.name && (
                <div className="text-danger small mt-1">
                  <i className="bi bi-exclamation-circle me-1"></i>
                  {errors.hospitalDetails.name.message}
                </div>
              )}
            </div>
            
            <div className="col-md-4">
              <label className="form-label fw-semibold text-dark">
                City <span className="text-danger">*</span>
              </label>
              <div className="input-group">
                <span className="input-group-text bg-light border-end-0">
                  <i className="bi bi-geo-alt-fill text-primary"></i>
                </span>
                <input 
                  {...register("hospitalDetails.city", { 
                    required: "City is required" 
                  })}
                  type="text" 
                  className={`form-control border-start-0 ${errors.hospitalDetails?.city ? 'is-invalid' : ''}`}
                  placeholder="e.g., Hyderabad" 
                  style={{ borderRadius: '0 8px 8px 0' }}
                />
              </div>
              {errors.hospitalDetails?.city && (
                <div className="text-danger small mt-1">
                  <i className="bi bi-exclamation-circle me-1"></i>
                  {errors.hospitalDetails.city.message}
                </div>
              )}
            </div>
            
            <div className="col-md-12">
              <label className="form-label fw-semibold text-dark">
                Consulting Doctor Name <span className="text-danger">*</span>
              </label>
              <div className="input-group">
                <span className="input-group-text bg-light border-end-0">
                  <i className="bi bi-person-badge-fill text-primary"></i>
                </span>
                <input 
                  {...register("hospitalDetails.doctorName", { 
                    required: "Doctor name is required" 
                  })}
                  type="text" 
                  className={`form-control border-start-0 ${errors.hospitalDetails?.doctorName ? 'is-invalid' : ''}`}
                  placeholder="e.g., Dr. Rajesh Kumar" 
                  style={{ borderRadius: '0 8px 8px 0' }}
                />
              </div>
              {errors.hospitalDetails?.doctorName && (
                <div className="text-danger small mt-1">
                  <i className="bi bi-exclamation-circle me-1"></i>
                  {errors.hospitalDetails.doctorName.message}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: Admission & Discharge Dates */}
      <div className="card border-0 shadow-sm mb-4" style={{ borderRadius: '12px', background: 'linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%)' }}>
        <div className="card-body p-4">
          <h6 className="fw-bold text-secondary mb-3">
            <i className="bi bi-calendar-range me-2"></i>Hospitalization Period
          </h6>
          
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label fw-semibold text-dark">
                Date of Admission <span className="text-danger">*</span>
              </label>
              <div className="input-group">
                <span className="input-group-text bg-light border-end-0">
                  <i className="bi bi-calendar-check text-success"></i>
                </span>
                <input 
                  {...register("hospitalDetails.admissionDate", { 
                    required: "Admission date is required",
                    validate: {
                      notFuture: (value) => new Date(value) <= new Date() || "Admission date cannot be in the future"
                    }
                  })}
                  type="date" 
                  className={`form-control border-start-0 ${errors.hospitalDetails?.admissionDate ? 'is-invalid' : ''}`}
                  max={new Date().toISOString().split('T')[0]}
                  style={{ borderRadius: '0 8px 8px 0' }}
                />
              </div>
              {errors.hospitalDetails?.admissionDate && (
                <div className="text-danger small mt-1">
                  <i className="bi bi-exclamation-circle me-1"></i>
                  {errors.hospitalDetails.admissionDate.message}
                </div>
              )}
            </div>
            
            <div className="col-md-6">
              <label className="form-label fw-semibold text-dark">
                Date of Discharge <span className="text-danger">*</span>
              </label>
              <div className="input-group">
                <span className="input-group-text bg-light border-end-0">
                  <i className="bi bi-calendar-x text-danger"></i>
                </span>
                <input 
                  {...register("hospitalDetails.dischargeDate", { 
                    required: "Discharge date is required",
                    validate: {
                      afterAdmission: (value) => !admissionDate || new Date(value) >= new Date(admissionDate) || "Discharge date must be after admission date",
                      notFuture: (value) => new Date(value) <= new Date() || "Discharge date cannot be in the future"
                    }
                  })}
                  type="date" 
                  className={`form-control border-start-0 ${errors.hospitalDetails?.dischargeDate ? 'is-invalid' : ''}`}
                  min={admissionDate}
                  max={new Date().toISOString().split('T')[0]}
                  style={{ borderRadius: '0 8px 8px 0' }}
                />
              </div>
              {errors.hospitalDetails?.dischargeDate && (
                <div className="text-danger small mt-1">
                  <i className="bi bi-exclamation-circle me-1"></i>
                  {errors.hospitalDetails.dischargeDate.message}
                </div>
              )}
            </div>
            
            <div className="col-12">
              <div className="alert alert-info mb-0 border-0" style={{ borderRadius: '8px' }}>
                <i className="bi bi-info-circle-fill me-2"></i>
                <small>
                  Ensure the dates match exactly with your hospital discharge summary and medical records.
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Section 3: Treatment Details */}
      <div className="card border-0 shadow-sm mb-4" style={{ borderRadius: '12px' }}>
        <div className="card-body p-4">
          <h6 className="fw-bold text-secondary mb-3">
            <i className="bi bi-clipboard2-pulse me-2"></i>Treatment Information
          </h6>
          
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label fw-semibold text-dark">
                Diagnosis / Medical Condition <span className="text-danger">*</span>
              </label>
              <div className="input-group">
                <span className="input-group-text bg-light border-end-0">
                  <i className="bi bi-clipboard-heart text-primary"></i>
                </span>
                <input 
                  {...register("treatmentDetails.diagnosis", { 
                    required: "Diagnosis is required",
                    minLength: { value: 3, message: "Please provide a valid diagnosis" }
                  })}
                  type="text" 
                  className={`form-control border-start-0 ${errors.treatmentDetails?.diagnosis ? 'is-invalid' : ''}`}
                  placeholder="e.g., Dengue Fever, Appendicitis" 
                  style={{ borderRadius: '0 8px 8px 0' }}
                />
              </div>
              {errors.treatmentDetails?.diagnosis && (
                <div className="text-danger small mt-1">
                  <i className="bi bi-exclamation-circle me-1"></i>
                  {errors.treatmentDetails.diagnosis.message}
                </div>
              )}
            </div>
            
            <div className="col-md-6">
              <label className="form-label fw-semibold text-dark">
                Treatment Type <span className="text-danger">*</span>
              </label>
              <div className="input-group">
                <span className="input-group-text bg-light border-end-0">
                  <i className="bi bi-bandaid text-primary"></i>
                </span>
                <select 
                  {...register("treatmentDetails.treatmentType", { 
                    required: "Please select treatment type" 
                  })}
                  className={`form-select border-start-0 ${errors.treatmentDetails?.treatmentType ? 'is-invalid' : ''}`}
                  style={{ borderRadius: '0 8px 8px 0' }}
                >
                  <option value="">-- Select Type --</option>
                  <option value="In-patient">In-patient (Hospitalization)</option>
                  <option value="Surgical">Surgical Procedure</option>
                  <option value="Day Care">Day Care Procedure</option>
                  <option value="Emergency">Emergency Treatment</option>
                </select>
              </div>
              {errors.treatmentDetails?.treatmentType && (
                <div className="text-danger small mt-1">
                  <i className="bi bi-exclamation-circle me-1"></i>
                  {errors.treatmentDetails.treatmentType.message}
                </div>
              )}
            </div>
            
            <div className="col-12">
              <label className="form-label fw-semibold text-dark">
                Procedure Performed <span className="text-danger">*</span>
              </label>
              <div className="input-group">
                <span className="input-group-text bg-light border-end-0">
                  <i className="bi bi-activity text-primary"></i>
                </span>
                <textarea 
                  {...register("treatmentDetails.procedurePerformed", { 
                    required: "Please describe the procedure performed",
                    minLength: { value: 10, message: "Please provide a detailed description" }
                  })}
                  className={`form-control border-start-0 ${errors.treatmentDetails?.procedurePerformed ? 'is-invalid' : ''}`}
                  rows="3"
                  placeholder="e.g., Laparoscopic Appendectomy, Fluid Management & Monitoring, etc."
                  style={{ borderRadius: '0 8px 8px 0' }}
                />
              </div>
              {errors.treatmentDetails?.procedurePerformed && (
                <div className="text-danger small mt-1">
                  <i className="bi bi-exclamation-circle me-1"></i>
                  {errors.treatmentDetails.procedurePerformed.message}
                </div>
              )}
            </div>
            
            <div className="col-md-12">
              <div className="form-check p-3 bg-light rounded" style={{ borderRadius: '8px' }}>
                <input 
                  {...register("treatmentDetails.isCritical")}
                  className="form-check-input" 
                  type="checkbox" 
                  id="criticalIllness"
                />
                <label className="form-check-label fw-semibold ms-2" htmlFor="criticalIllness">
                  <i className="bi bi-exclamation-triangle-fill text-warning me-2"></i>
                  This was a critical illness or life-threatening condition
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Section 4: Room Category */}
      <div className="card border-0 shadow-sm" style={{ borderRadius: '12px' }}>
        <div className="card-body p-4">
          <h6 className="fw-bold text-secondary mb-3">
            <i className="bi bi-door-closed me-2"></i>Room Category Occupied
          </h6>
          
          <div className="row g-3">
            {[
              { value: 'General Ward', icon: 'bi-grid-3x3', color: 'primary' },
              { value: 'Semi-Private Room', icon: 'bi-door-open', color: 'info' },
              { value: 'Private Suite', icon: 'bi-house-door', color: 'success' },
              { value: 'ICU', icon: 'bi-heart-pulse', color: 'danger' },
              { value: 'Twin Sharing', icon: 'bi-people', color: 'warning' }
            ].map((room) => (
              <div key={room.value} className="col-md-6 col-lg-4">
                <div className="form-check border rounded p-3 h-100 position-relative" 
                  style={{ 
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    background: 'white'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.background = '#f8f9fa'}
                  onMouseOut={(e) => e.currentTarget.style.background = 'white'}
                >
                  <input 
                    {...register("treatmentDetails.stayType", { 
                      required: "Please select a room category" 
                    })}
                    className="form-check-input" 
                    type="radio" 
                    id={room.value} 
                    value={room.value} 
                  />
                  <label className="form-check-label w-100 ms-2" htmlFor={room.value} style={{ cursor: 'pointer' }}>
                    <i className={`bi ${room.icon} text-${room.color} me-2`}></i>
                    <span className="fw-semibold">{room.value}</span>
                  </label>
                </div>
              </div>
            ))}
          </div>
          {errors.treatmentDetails?.stayType && (
            <div className="text-danger small mt-2">
              <i className="bi bi-exclamation-circle me-1"></i>
              {errors.treatmentDetails.stayType.message}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HospitalizationDetails;