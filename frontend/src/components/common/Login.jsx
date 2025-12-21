import React, { useState } from "react";
import {
  Container,
  Row,
  Col,
  Form,
  Button,
  Card,
  Alert,
  InputGroup,
} from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext.jsx";

export default function Login() {

  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Field-level errors
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [formError, setFormError] = useState("");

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

    const strongPattern =
      /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,}$/;

    if (!strongPattern.test(trimmed)) {
      return "Password must be at least 8 characters, include 1 uppercase, 1 number, and 1 special symbol.";
    }
    return "";
  };

  const handleEmailBlur = () => setEmailError(validateEmail(email));
  const handlePasswordBlur = () => setPasswordError(validatePassword(password));

  const isFormValid = () =>
    !validateEmail(email) && !validatePassword(password);

  const sanitizeUser = (user) => {
    // remove password and confirmPassword from user.account
    const { account, ...rest } = user;
    const { password, confirmPassword, ...sanitizedAccount } = account || {};
    return { ...rest, account: sanitizedAccount };
  }

  const handleSubmit = async (e) => {
    e.preventDefault();

    const eErr = validateEmail(email);
    const pErr = validatePassword(password);
    setEmailError(eErr);
    setPasswordError(pErr);

    if (eErr || pErr) {
      setFormError("Please fix the errors above and try again.");
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/users");
      const allUsers = await response.json();
      
      const foundUser = allUsers.find(
        (user) => {
          if (!user || !user.account) return false;
          const isEmailMatch = user.account.emailId?.toLowerCase() === email.trim().toLowerCase();
          const isPasswordMatch = user.account.password === password.trim();

          return isEmailMatch && isPasswordMatch;
        }
      );

      // console.log("foundUser:", foundUser);



      if (foundUser) {
        setFormError("");
        
        login( sanitizeUser(foundUser) );
        if (foundUser.role === "admin") {
          navigate("/admin");
        } else {
          navigate("/policyholder");
        }
      } else {
        setFormError("Invalid credentials. Please try again.");
      }
    } catch (err) {
      console.log(err)
      setFormError("Server error. Please try again later.");
    }

  };

  return (
    <Container
      fluid
      className="d-flex flex-column align-items-center justify-content-center min-vh-100 bg-light"
    >
      {/* Brand title */}
      {/* <h1 className="text-center fw-bold mb-4">ClaimWise</h1> */}
      <div className="text-center mb-4">
        <h1 className="h4 mb-1">
          <span className="fw-semibold text-success">Claim</span>Wise
        </h1>
        <p className="text-muted mb-0">Claims processing system</p>
      </div>

      <Row className="w-100 justify-content-center">
        <Col xs={12} md={6} lg={4}>
          <Card className="shadow-sm">
            <Card.Body>
              <h2 className="text-center fw-bold mb-4">Login</h2>

              <Form onSubmit={handleSubmit} noValidate aria-label="Login Form">
                {/* Email */}
                <Form.Group className="mb-3" controlId="email">
                  <Form.Label>Email</Form.Label>
                  <Form.Control
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (emailError) setEmailError(validateEmail(e.target.value));
                    }}
                    onBlur={handleEmailBlur}
                    isInvalid={!!emailError}
                    autoComplete="off"
                    required
                  />
                  <Form.Control.Feedback type="invalid">
                    {emailError}
                  </Form.Control.Feedback>
                </Form.Group>

                {/* Password with inline Show/Hide */}
                <Form.Group className="mb-3" controlId="password">
                  <Form.Label>Password</Form.Label>
                  <div className="input-group">
                    <Form.Control
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (passwordError)
                          setPasswordError(validatePassword(e.target.value));
                      }}
                      onBlur={handlePasswordBlur}
                      isInvalid={!!passwordError}
                      autoComplete="new-password"
                      required
                      style={{ paddingRight: "4rem" }} // space for button
                    />
                    <Button
                      variant="link"
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="border text-primary fw-semibold"
                      style={{ textDecoration: "none" }}
                    >
                      <i className={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"}`}></i>
                    </Button>
                    <Form.Control.Feedback type="invalid">
                      {passwordError}
                    </Form.Control.Feedback>
                  </div>
                </Form.Group>

                {/* Submit */}
                <Button
                  type="submit"
                  className="w-100"
                  variant={isFormValid() ? "primary" : "secondary"}
                  disabled={!isFormValid()}
                >
                  Login
                </Button>
              </Form>

              {/* Form-level error */}
              {formError && (
                <Alert
                  variant="danger"
                  className="mt-3"
                  role="alert"
                  aria-live="polite"
                >
                  {formError}
                </Alert>
              )}

              {/* Forgot + Remember */}
              <div className="d-flex justify-content-between align-items-center mt-3">
                <a href="/forgot-password" className="text-primary">
                  Forgot Password?
                </a>
                <Form.Check
                  type="checkbox"
                  label="Remember Me"
                  className="text-muted"
                />
              </div>

              {/* Registration */}
              <div className="text-center mt-3">
                <span className="text-muted">Don’t have an account?</span>{" "}
                <a href="/register" className="fw-semibold text-primary">
                  Create one
                </a>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}
