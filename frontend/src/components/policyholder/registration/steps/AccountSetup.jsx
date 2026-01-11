import { useState } from "react";
import { useFormContext } from "react-hook-form";

const AccountSetup = () => {
  const { register, watch, trigger, formState: { errors } } = useFormContext();

  // Watch password value for confirm-password validation
  const password = watch("account.password");

  // Visibility toggles
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // --- Style Toolkit (Reverted to Bottom-Border Only) ---
  const labelStyle = { 
    fontSize: '0.7rem', 
    fontWeight: '600', 
    color: '#111827', 
    textTransform: 'uppercase',
    letterSpacing: '0.025em',
    display: 'block',
    marginBottom: '0'
  };

  const getInputStyle = (error) => ({ 
    padding: '10px 0', 
    borderTop: '0', 
    borderLeft: '0', 
    borderRight: '0', 
    borderRadius: '0', 
    fontSize: '0.95rem',
    boxShadow: 'none',
    backgroundColor: 'transparent',
    borderBottom: error ? '2px solid #dc3545' : '1px solid #e5e7eb',
    transition: 'border-color 0.2s ease'
  });

  const placeholderStyle = `
    ::placeholder {
      color: #9ca3af !important;
      opacity: 1;
    }
    :-ms-input-placeholder {
      color: #9ca3af !important;
    }
    ::-ms-input-placeholder {
      color: #9ca3af !important;
    }
  `;

  const errorTextStyle = {
    fontSize: '0.75rem',
    color: '#dc3545',
    marginTop: '4px',
    display: 'block'
  };

  const ErrorMessage = ({ error }) => {
    if (!error) return null;
    return <span style={errorTextStyle}>{error.message}</span>;
  };

  return (
    <div className="container-fluid py-5" style={{ width: "90%", margin: "0 auto", fontFamily: "Inter, sans-serif" }}>
      
      {/* Header */}
      <div className="mb-5 text-center">
        <h2 className="fw-light m-0" style={{ letterSpacing: "-1px" }}>Account Setup</h2>
        <p className="text-muted small">Configure your login credentials.</p>
      </div>

      <form className="mx-auto" style={{ maxWidth: "500px" }} noValidate>
        <style>{placeholderStyle}</style>
        {/* Email */}
        <div className="mb-4">
          <label style={labelStyle}>Email ID</label>
          <input
            type="email"
            className="form-control"
            style={getInputStyle(errors.account?.emailId)}
            placeholder="Enter your email address"
            {...register("account.emailId", {
              required: "Email is required",
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: "Please enter a valid email address",
              },
              onBlur: async () => { await trigger("account.emailId"); },
            }) }
          />
          <ErrorMessage error={errors.account?.emailId} />
        </div>

        {/* Password */}
        <div className="mb-4">
          <label style={labelStyle}>Password</label>
          <div className="position-relative">
            <input
              type={showPassword ? "text" : "password"}
              className="form-control"
              style={getInputStyle(errors.account?.password)}
              placeholder="Create a strong password"
              {...register("account.password", {
                required: "Password is required",
                minLength: { value: 6, message: "At least 6 characters" },
                pattern: {
                  value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{6,}$/,
                  message: "Must include uppercase, lowercase, number, and symbol",
                },
                onBlur: async () => { await trigger("account.password"); },
              })}
            />
            <button
              type="button"
              className="btn btn-sm position-absolute end-0 top-50 translate-middle-y border-0"
              style={{ padding: '0 5px', color: '#6b7280' }}
              onClick={() => setShowPassword(s => !s)}
            >
              <i className={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"}`}></i>
            </button>
          </div>
          <ErrorMessage error={errors.account?.password} />
        </div>

        {/* Confirm Password */}
        <div className="mb-4">
          <label style={labelStyle}>Confirm Password</label>
          <div className="position-relative">
            <input
              type={showConfirm ? "text" : "password"}
              className="form-control"
              style={getInputStyle(errors.account?.confirmPassword)}
              placeholder="Re-enter your password"
              {...register("account.confirmPassword", {
                required: "Please confirm password",
                validate: (val) => val === password || "Passwords do not match",
                onBlur: async () => { await trigger("account.confirmPassword"); },
              })}
            />
            <button
              type="button"
              className="btn btn-sm position-absolute end-0 top-50 translate-middle-y border-0"
              style={{ padding: '0 5px', color: '#6b7280' }}
              onClick={() => setShowConfirm(s => !s)}
            >
              <i className={`bi ${showConfirm ? "bi-eye-slash" : "bi-eye"}`}></i>
            </button>
          </div>
          <ErrorMessage error={errors.account?.confirmPassword} />
        </div>
      </form>

      <div className="text-center mt-5">
        <small className="text-muted">
          Already have an account? <a href="/" className="text-decoration-none fw-bold" style={{ color: "#111827" }}>Login</a>
        </small>
      </div>
    </div>
  );
};

export default AccountSetup;