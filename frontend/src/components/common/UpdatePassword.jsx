import React, { useState } from "react";
import {
  Container,
  Row,
  Col,
  Form,
  Button,
  Card,
  Alert,
} from "react-bootstrap";
import { FaEye, FaEyeSlash } from "react-icons/fa";

export default function UpdatePassword() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [currentError, setCurrentError] = useState("");
  const [newError, setNewError] = useState("");
  const [confirmError, setConfirmError] = useState("");
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");

  // Strong password validation (same as Login)
  const validatePassword = (value) => {
    const trimmed = value.trim();
    if (!trimmed) return "Password is required.";
    const strongPattern =
      /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,}$/;
    if (!strongPattern.test(trimmed)) {
      return "Password must be at least 8 characters, include 1 uppercase, 1 number, and 1 special symbol.";
    }
    return "";
  };

  // Strict reuse prevention: compare trimmed values exactly
  const validateNewVsCurrent = (currentVal, newVal) => {
    const c = currentVal.trim();
    const n = newVal.trim();
    if (c && n && c === n) {
      return "New password cannot be the same as the current password.";
    }
    return "";
  };

  // Button enablement (no reuse, strong new, confirm matches)
  const isFormValid = () => {
    const cOk = !!currentPassword.trim();
    const strongOk = !validatePassword(newPassword);
    const reuseOk = !validateNewVsCurrent(currentPassword, newPassword);
    const matchOk = confirmPassword.trim() === newPassword.trim();
    return cOk && strongOk && reuseOk && matchOk;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError("");
    setSuccess("");

    const cErr = !currentPassword.trim() ? "Current password is required." : "";
    const reuseErr = validateNewVsCurrent(currentPassword, newPassword);
    const nErr = validatePassword(newPassword) || reuseErr;
    const confErr =
      confirmPassword.trim() !== newPassword.trim()
        ? "Passwords do not match."
        : "";

    setCurrentError(cErr);
    setNewError(nErr);
    setConfirmError(confErr);

    // Hard stop: if any errors exist, don't proceed
    if (cErr || nErr || confErr) {
      setFormError("Please fix the errors above and try again.");
      return;
    }

    // Simulate server update success (frontend only)
    setTimeout(() => {
      setSuccess("Password updated successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    }, 800);
  };

  const handleUpdatePasswordSubmit = (e) => {
    e.preventDefault();
    window.location.href = "/policyholder";
  }


  return (
    <Container
      fluid
      className="d-flex flex-column align-items-center justify-content-center min-vh-100 bg-light"
    >
      <Row className="w-100 justify-content-center">
        <Col xs={12} md={6} lg={4}>
          <Card className="shadow-lg">
            <Card.Body>
              <h2 className="text-center fw-bold mb-4">Update Password</h2>

              <Form onSubmit={handleSubmit} noValidate>
                {/* Current Password */}
                <Form.Group className="mb-3" controlId="currentPassword">
                  <Form.Label>Current Password</Form.Label>
                  <div className="position-relative">
                    <Form.Control
                      type={showCurrent ? "text" : "password"}
                      value={currentPassword}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCurrentPassword(val);
                        // Live revalidation
                        setCurrentError(!val.trim() ? "Current password is required." : "");
                        if (newPassword) {
                          const reuseErr = validateNewVsCurrent(val, newPassword);
                          setNewError(reuseErr || validatePassword(newPassword));
                        }
                      }}
                      isInvalid={!!currentError}
                      required
                      style={{ paddingRight: "2.5rem" }}
                    />
                    <Button
                      variant="link"
                      type="button"
                      onClick={() => setShowCurrent(!showCurrent)}
                      className="position-absolute top-50 end-0 translate-middle-y me-2 p-0"
                      aria-label={showCurrent ? "Hide password" : "Show password"}
                    >
                      {showCurrent ? <FaEyeSlash /> : <FaEye />}
                    </Button>
                    <Form.Control.Feedback type="invalid">
                      {currentError}
                    </Form.Control.Feedback>
                  </div>
                </Form.Group>

                {/* New Password */}
                <Form.Group className="mb-3" controlId="newPassword">
                  <Form.Label>New Password</Form.Label>
                  <div className="position-relative">
                    <Form.Control
                      type={showNew ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => {
                        const val = e.target.value;
                        setNewPassword(val);
                        const reuseErr = validateNewVsCurrent(currentPassword, val);
                        setNewError(reuseErr || validatePassword(val));
                        // If confirm already typed, re-check match
                        if (confirmPassword) {
                          setConfirmError(
                            confirmPassword.trim() !== val.trim()
                              ? "Passwords do not match."
                              : ""
                          );
                        }
                      }}
                      isInvalid={!!newError}
                      required
                      style={{ paddingRight: "2.5rem" }}
                    />
                    <Button
                      variant="link"
                      type="button"
                      onClick={() => setShowNew(!showNew)}
                      className="position-absolute top-50 end-0 translate-middle-y me-2 p-0"
                      aria-label={showNew ? "Hide password" : "Show password"}
                    >
                      {showNew ? <FaEyeSlash /> : <FaEye />}
                    </Button>
                    <Form.Control.Feedback type="invalid">
                      {newError}
                    </Form.Control.Feedback>
                  </div>
                  <Form.Text className="text-muted">
                    Must be at least 8 characters, include 1 uppercase, 1 number, and 1 special symbol. New password must differ from current.
                  </Form.Text>
                </Form.Group>

                {/* Confirm Password */}
                <Form.Group className="mb-3" controlId="confirmPassword">
                  <Form.Label>Confirm New Password</Form.Label>
                  <div className="position-relative">
                    <Form.Control
                      type={showConfirm ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => {
                        const val = e.target.value;
                        setConfirmPassword(val);
                        setConfirmError(
                          val.trim() !== newPassword.trim()
                            ? "Passwords do not match."
                            : ""
                        );
                      }}
                      isInvalid={!!confirmError}
                      required
                      style={{ paddingRight: "2.5rem" }}
                    />
                    <Button
                      variant="link"
                      type="button"
                      onClick={() => setShowConfirm(!showConfirm)}
                      className="position-absolute top-50 end-0 translate-middle-y me-2 p-0"
                      aria-label={showConfirm ? "Hide password" : "Show password"}
                    >
                      {showConfirm ? <FaEyeSlash /> : <FaEye />}
                    </Button>
                    <Form.Control.Feedback type="invalid">
                      {confirmError}
                    </Form.Control.Feedback>
                  </div>
                </Form.Group>

                <Button
                  type="submit"
                  className="w-100"
                  variant={isFormValid() ? "primary" : "secondary"}
                  disabled={!isFormValid()}
                  onClick={handleUpdatePasswordSubmit}
                >
                  Update Password
                </Button>
              </Form>

              {formError && (
                <Alert variant="danger" className="mt-3">
                  {formError}
                </Alert>
              )}
              {success && (
                <Alert variant="success" className="mt-3">
                  {success}
                </Alert>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

// Make sure you have react-icons installed:
// npm install react-icons
