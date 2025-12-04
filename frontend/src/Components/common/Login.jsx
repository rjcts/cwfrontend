import React, { use, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Login() {

    const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Field-level errors
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [formError, setFormError] = useState("");

  // Demo-only users
  const users = [
    { name: "Admin", email: "admin@gmail.com", password: "Admin123!", role: "admin" },
    { name: "User", email: "user@gmail.com", password: "User123!", role: "user" }
  ];

  // Email validation
  const validateEmail = (value) => {
    const trimmed = value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!trimmed) return "Email is required.";
    if (!emailPattern.test(trimmed)) return "Enter a valid email address.";
    return "";
  };

  // Strong password validation
  const validatePassword = (value) => {
    const trimmed = value.trim();
    if (!trimmed) return "Password is required.";

    // Regex: min 8 chars, 1 uppercase, 1 number, 1 special symbol
    const strongPattern = /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,}$/;

    if (!strongPattern.test(trimmed)) {
      return "Password must be at least 8 characters, include 1 uppercase, 1 number, and 1 special symbol.";
    }
    return "";
  };

  const handleEmailBlur = () => setEmailError(validateEmail(email));
  const handlePasswordBlur = () => setPasswordError(validatePassword(password));

  const isFormValid = () =>
    !validateEmail(email) && !validatePassword(password);

  const handleSubmit = (e) => {
    e.preventDefault();

    // Re-validate on submit
    const eErr = validateEmail(email);
    const pErr = validatePassword(password);
    setEmailError(eErr);
    setPasswordError(pErr);

    if (eErr || pErr) {
      setFormError("Please fix the errors above and try again.");
      return;
    }

    const foundUser = users.find(
      (u) => u.email === email.trim() && u.password === password.trim()
    );

    if (foundUser) {
      setFormError("");
      if (foundUser.role === "admin") {
        window.location.href = "/admin";
      } else {
        window.location.href = "/policyholder";
      }
    } else {
      setFormError("Invalid credentials. Please try again.");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 space-y-6">
      {/* Brand title outside the box */}
      <h1 className="text-4xl font-extrabold text-gray-900 text-center">ClaimWise</h1>

      {/* Login box */}
      <div className="w-full max-w-md bg-white shadow-md rounded-lg p-6">
        {/* Login heading inside the box */}
        <h2 className="text-2xl font-bold text-center mb-6">Login</h2>

        <form onSubmit={handleSubmit} aria-label="Login Form" className="space-y-4" noValidate>
          {/* Email */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
              Email
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (emailError) setEmailError(validateEmail(e.target.value));
              }}
              onBlur={handleEmailBlur}
              required
              autoComplete="off"
              aria-invalid={!!emailError}
              aria-describedby={emailError ? "email-error" : undefined}
              className={`mt-1 w-full border rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500
                ${emailError ? "border-red-500 focus:border-red-500 focus:ring-red-500" : "border-gray-300"}`}
            />
            {emailError && (
              <p id="email-error" className="mt-1 text-xs text-red-600">{emailError}</p>
            )}
          </div>

          {/* Password */}
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (passwordError) setPasswordError(validatePassword(e.target.value));
                }}
                onBlur={handlePasswordBlur}
                required
                autoComplete="new-password"
                aria-invalid={!!passwordError}
                aria-describedby={passwordError ? "password-error" : undefined}
                className={`mt-1 w-full border rounded-md px-3 py-2 pr-16 focus:ring-blue-500 focus:border-blue-500
                  ${passwordError ? "border-red-500 focus:border-red-500 focus:ring-red-500" : "border-gray-300"}`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 px-3 text-sm text-gray-600 hover:text-gray-800"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            {passwordError && (
              <p id="password-error" className="mt-1 text-xs text-red-600">{passwordError}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={!isFormValid()}
            onClick={ ()=>navigate("/policyholder") }
            className={`w-full py-2 rounded-md text-white
              ${isFormValid() ? "bg-blue-600 hover:bg-blue-700" : "bg-blue-300 cursor-not-allowed"}`}
          >
            Login
          </button>
        </form>

        {/* Form-level error */}
        {formError && (
          <p className="mt-4 text-red-600 text-sm" role="alert" aria-live="polite">{formError}</p>
        )}

        {/* Forgot + Remember */}
        <div className="mt-4 flex justify-between items-center text-sm">
          <a href="/forgot-password" className="text-blue-600 hover:underline">Forgot Password?</a>
          <label className="flex items-center space-x-2">
            <input type="checkbox" className="h-4 w-4 text-blue-600 border-gray-300 rounded" />
            <span>Remember Me</span>
          </label>
        </div>

        {/* Registration */}
        <div className="mt-4 text-center text-sm">
          <span className="text-gray-600">Don’t have an account?</span>{" "}
          <a href="/register" className="text-blue-600 font-semibold hover:underline">Create one</a>
        </div>
      </div>
    </div>
  );
}
