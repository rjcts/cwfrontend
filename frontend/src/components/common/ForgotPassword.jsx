import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Form, Button, Card, Container, Alert } from "react-bootstrap";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const navigate = useNavigate();

  const handleSendOtp = () => {
    if (!email) {
      setError("Email is required");
      setSuccess("");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Enter a valid email address");
      setSuccess("");
      return;
    }

    setError("");

    const otp = Math.floor(100000 + Math.random() * 900000);

    localStorage.setItem("otp", otp);
    localStorage.setItem("email", email);

    setSuccess(`OTP sent to ${email}`);

    setTimeout(() => navigate("/reset-password"), 1000);
  };

  return (
    <Container className="d-flex justify-content-center align-items-center vh-100">
      <Card style={{ width: "100%", maxWidth: "420px" }} className="p-4 shadow-lg">
        <h2 className="text-center mb-4">Forgot Password</h2>

        {error && <Alert variant="danger">{error}</Alert>}
        {success && <Alert variant="success">{success}</Alert>}

        <Form>
          <Form.Group className="mb-3">
            <Form.Label>Email</Form.Label>
            <Form.Control
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Form.Group>

          <Button
            variant="primary"
            className="w-100"
            onClick={handleSendOtp}
          >
            Send OTP
          </Button>
        </Form>
      </Card>
    </Container>
  );
}


