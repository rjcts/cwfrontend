import React, { useState } from "react";
import { Container, Row, Col, Form, Button, Alert } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext.jsx";
import API_ENDPOINTS from "../../config/apiConfig";
import toast from "react-hot-toast";

export default function Login() {
  const navigate = useNavigate();
  const { userId, login, setUserInfo } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [formError, setFormError] = useState("");

  // --- Style Toolkit (Previous Styling) ---
  const labelStyle = { 
    fontSize: '0.7rem', 
    fontWeight: '600', 
    color: '#6b7280', 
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
    transition: 'border-color 0.2s ease',
    width: '100%'
  });

  const errorTextStyle = {
    fontSize: '0.75rem',
    color: '#dc3545',
    marginTop: '4px',
    display: 'block'
  };

  const validateEmail = (value) => {
    const trimmed = value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!trimmed) return "Email is required.";
    if (!emailPattern.test(trimmed)) return "Enter a valid email address.";
    return "";
  };

  const validatePassword = (value) => {
    const trimmed = value.trim();
    if (!trimmed) return "Password is required.";
    return "";
  };

  const handleEmailBlur = () => setEmailError(validateEmail(email));
  const handlePasswordBlur = () => setPasswordError(validatePassword(password));

  const isFormValid = () => !validateEmail(email) && !validatePassword(password);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setUserInfo(null);  
    login(null);

    const eErr = validateEmail(email);
    const pErr = validatePassword(password);
    setEmailError(eErr);
    setPasswordError(pErr);

    if (eErr || pErr) {
      setFormError("Please fix the errors above.");
      return;
    }

    try {

      const res = await fetch(API_ENDPOINTS.AUTH.LOGIN, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emailId: email.trim(), password: password.trim() }),
      });

      const data = await res.json();

      if( data.success ) {
          const id = data.data.id; 
          login(id);
          console.log("Logged in user ID:", id);
          toast.success("Login success");
          
          const role = data.data.role;
          
          role==="POLICYHOLDER" && await getUserDetails(id);

          navigate(role.toLowerCase() === "admin" ? "/admin" : "/policyholder");
      }
      else {
        toast.error( data.error || "An unexpected error occurred." );
        setFormError( data.error || "Login failed. Please try again.");
      }
    } catch (err) {
      setFormError("Server error. Please try again later.");
    }

    

  };

  const getUserDetails = async ( id ) => {
    try {
      const res = await fetch(API_ENDPOINTS.USERS.GET_BY_ID(id), {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json();
      if( data.success ){
        setUserInfo(data.data);
        console.log("login user: ", data.data );
      }
    } catch (err) {
      toast.error("Failed to fetch user details.");
    }
  }

  
  return (
    <Container fluid className=" d-flex flex-column align-items-center justify-content-center min-vh-100 bg-white">
      {/* Brand title - Unchanged */}
      <div className="text-center mb-5">
        <h1 className="h4 mb-1">
          <span className="fw-semibold text-success">Claim</span>Wise
        </h1>
        <p className="text-muted mb-0">Claims processing system</p>
      </div>

      <Row className="w-100 justify-content-center ">
        {/* Adjusted width to 90% for mobile, max-width for desktop */}
        <Col xs={11} md={6} lg={4} style={{ maxWidth: "450px" }} className="border rounded shadow-sm">
          <div className="p-4">
            <h2 className="fw-light mb-5 text-center" style={{ letterSpacing: "-1px" }}>Login</h2>

            <Form onSubmit={handleSubmit} noValidate>
              {/* Email */}
              <Form.Group className="mb-4">
                <Form.Label style={labelStyle}>Email ID</Form.Label>
                <Form.Control
                  type="email"
                  value={email}
                  style={getInputStyle(emailError)}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (emailError) setEmailError(validateEmail(e.target.value));
                  }}
                  onBlur={handleEmailBlur}
                  autoComplete="off"
                />
                {emailError && <span style={errorTextStyle}>{emailError}</span>}
              </Form.Group>

              {/* Password */}
              <Form.Group className="mb-4">
                <Form.Label style={labelStyle}>Password</Form.Label>
                <div className="position-relative">
                  <Form.Control
                    type={showPassword ? "text" : "password"}
                    value={password}
                    style={getInputStyle(passwordError)}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (passwordError) setPasswordError(validatePassword(e.target.value));
                    }}
                    onBlur={handlePasswordBlur}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    className="btn btn-sm position-absolute end-0 top-50 translate-middle-y border-0 shadow-none"
                    style={{ color: '#6b7280' }}
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    <i className={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"}`}></i>
                  </button>
                </div>
                {passwordError && <span style={errorTextStyle}>{passwordError}</span>}
              </Form.Group>

              {formError && (
                <Alert variant="danger" className="py-2 small border-0 bg-transparent text-danger p-0 mb-3">
                  {formError}
                </Alert>
              )}

              <Button
                type="submit"
                className="w-100 mt-3 rounded-pill py-2 fw-bold"
                variant={isFormValid() ? "dark" : "secondary"}
                disabled={!isFormValid()}
              >
                Sign In
              </Button>
            </Form>

            <div className="d-flex justify-content-between align-items-center mt-4 px-1">
               <a href="/register" className="small text-decoration-none fw-bold text-dark">
                Create Account
              </a>
              {/* <a href="/forgot-password" size="sm" className="small text-muted text-decoration-none">
                Forgot Password?
              </a> */}
            </div>
          </div>
        </Col>
      </Row>
    </Container>
  );
}