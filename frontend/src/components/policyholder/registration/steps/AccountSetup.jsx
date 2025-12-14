
import { useState } from "react";
import { useFormContext } from "react-hook-form";

const AccountSetup = () => {
  const {
    register,
    watch,
    trigger,
    formState: { errors },
  } = useFormContext();

  // Watch password value for confirm-password validation
  const password = watch("account.password");

  // Visibility toggles
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  return (
    <section className="py-4">
      <h1 className="h5 fw-semibold mb-3 text-center">Account Setup</h1>

      <form className="mx-auto" style={{ maxWidth: "500px" }} noValidate>
        {/* Email */}
        <div className="mb-3">
          <label htmlFor="emailId" className="form-label">Email ID</label>
          <input
            type="email"
            id="emailId"
            className={`form-control ${errors.account?.emailId ? "is-invalid" : ""}`}
            {...register("account.emailId", {
              required: "Email is required",
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: "Please enter a valid email address",
              },
              onBlur: async () => { await trigger("account.emailId"); },
            })}
          />
          <div className="invalid-feedback">
            {errors.account?.emailId?.message}
          </div>
        </div>

        {/* Password */}
        <div className="mb-3">
          <label htmlFor="password" className="form-label">Password</label>

          <div className="input-group">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              className={`form-control ${errors.account?.password ? "is-invalid" : ""}`}
              {...register("account.password", {
                required: "Password is required",
                minLength: { value: 6, message: "Password must be at least 6 characters" },
                pattern: {
                  // at least one lowercase, one uppercase, one digit, one symbol, min length 6
                  value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{6,}$/,
                  message: "Must include uppercase, lowercase, number, and symbol",
                },
                onBlur: async () => { await trigger("account.password"); },
              })}
            />
            <button
              type="button"
              className="btn btn-outline-secondary"
              style={{ border: "1px solid #ced4da", borderLeft: "none" }}
              onClick={() => setShowPassword(s => !s)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
            >
              <i className={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"}`}></i>
            </button>
          </div>

          {/* Show feedback under the group */}
          <div className="invalid-feedback d-block">
            {errors.account?.password?.message}
          </div>
        </div>

        {/* Confirm Password */}
        <div className="mb-3">
          <label htmlFor="confirmPassword" className="form-label">Confirm Password</label>

          <div className="input-group">
            <input
              id="confirmPassword"
              type={showConfirm ? "text" : "password"}
              className={`form-control ${errors.account?.confirmPassword ? "is-invalid" : ""}`}
              {...register("account.confirmPassword", {
                required: "Please confirm your password",
                validate: (val) => val === password || "Passwords do not match",
                onBlur: async () => { await trigger("account.confirmPassword"); },
              })}
            />
            <button
              type="button"
              className="btn btn-outline-secondary"
              style={{ border: "1px solid #ced4da", borderLeft: "none" }}
              onClick={() => setShowConfirm(s => !s)}
              aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
              aria-pressed={showConfirm}
            >
              <i className={`bi ${showConfirm ? "bi-eye-slash" : "bi-eye"}`}></i>
            </button>
          </div>

          <div className="invalid-feedback d-block">
            {errors.account?.confirmPassword?.message}
          </div>
        </div>
      </form>


      <div className="text-center mt-4">
        <small className="text-muted">
          Already have an account? <a href="/">Login</a>
        </small>
      </div>

    </section>
  );
};

export default AccountSetup;
