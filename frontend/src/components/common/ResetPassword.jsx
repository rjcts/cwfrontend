
import React, { useState, useEffect } from "react";
import { Form, Button, Card, Container } from "react-bootstrap";

const ResetPassword = () => {
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [enteredOtp, setEnteredOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    const otp = Math.floor(100000 + Math.random() * 900000);
    setGeneratedOtp(otp.toString());
  }, []);

  const validatePassword = (password) => {
    const regex =
      /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>/?]).{8,}$/;
    return regex.test(password);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (enteredOtp !== generatedOtp) {
      setMessage("❌ Invalid OTP");
      return;
    }

    if (!validatePassword(newPassword)) {
      setMessage(
        "❌ Password must be 8 characters long, include 1 uppercase, 1 number, and 1 special character."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage("❌ New password and confirm password do not match");
      return;
    }

    setMessage("✅ Password reset successful!");
  };

  return (
    <Container
      style={{
        maxWidth: "450px",
        marginTop: "40px",
        background:"white",
        minHeight:"100vh",
        paddingTop:"120px"

      }}
    >
      <Card className="p-4 shadow">
        <h3 className="text-center mb-3">Reset Password</h3>

        {/* OTP D isplay */}
        <p className="fw-bold text-center">
          Your OTP: <span className="text-primary">{generatedOtp}</span>
        </p>

        <Form onSubmit={handleSubmit}>
          {/* OTP Field */}
          <Form.Group className="mb-3">
            <Form.Label>Enter OTP</Form.Label>
            <Form.Control
              type="text"
              value={enteredOtp}
              onChange={(e) => setEnteredOtp(e.target.value)}
              required
            />
          </Form.Group>

          {/* New Password */}
          <Form.Group className="mb-3">
            <Form.Label>New Password</Form.Label>
            <div className="position-relative">
              <Form.Control
                type={showNewPassword ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="btn btn-sm position-absolute end-0 top-50 translate-middle-y border-0 shadow-none"
                style={{ color: '#6b7280' }}
                onClick={() => setShowNewPassword(!showNewPassword)}
              >
                <i className={`bi ${showNewPassword ? "bi-eye-slash" : "bi-eye"}`}></i>
              </button>
            </div>
          </Form.Group>

          {/* Confirm Password */}
          <Form.Group className="mb-3">
            <Form.Label>Confirm Password</Form.Label>
            <div className="position-relative">
              <Form.Control
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="btn btn-sm position-absolute end-0 top-50 translate-middle-y border-0 shadow-none"
                style={{ color: '#6b7280' }}
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                <i className={`bi ${showConfirmPassword ? "bi-eye-slash" : "bi-eye"}`}></i>
              </button>
            </div>
          </Form.Group>

          <Button type="submit" variant="primary" className="w-100 mt-2">
            Reset Password
          </Button>
        </Form>

        {/* Output message */}
        {message && (
          <p className="fw-bold text-center mt-3">
            {message}
          </p>
        )}
      </Card>
    </Container>
  );
};

export default ResetPassword;



