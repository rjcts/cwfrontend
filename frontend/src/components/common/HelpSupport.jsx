import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Form, Button, Accordion, Card } from 'react-bootstrap';
import { Headset, Send, QuestionCircle, CheckCircleFill } from 'react-bootstrap-icons';
import { useAuth } from '../../contexts/AuthContext';
// Import the support image from the project's src/assets folder
import supportVector from './../../../public/support_vector.jpg';

const HelpSupport = () => {
    const { user } = useAuth();
    const [selectedPolicy, setSelectedPolicy] = useState("");
    const [availableClaims, setAvailableClaims] = useState([]);
    const [isSubmitted, setIsSubmitted] = useState(false);

    const COLORS = {
        bg: '#f9fafb',
        border: '#e5e7eb',
        textMain: '#111827',
        textMuted: '#6b7280',
        primary: '#4f46e5',
        success: '#10b981',
    };

    // Filter claims based on the selected policy number dynamically
    useEffect(() => {
        if (selectedPolicy && user?.claims) {
            const filtered = user.claims.filter(c => c.policyNumber === selectedPolicy);
            setAvailableClaims(filtered);
        } else {
            setAvailableClaims([]);
        }
    }, [selectedPolicy, user]);

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, []);

    const handleSubmit = (e) => {
        e.preventDefault();
        setIsSubmitted(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const faqs = [
        { q: "How long does it take to process a claim?", a: "Most claims are reviewed within 48-72 hours. You can track the status in your 'My Claims' dashboard." },
        { q: "What documents are mandatory for hospitalization claims?", a: "Standard requirements include the Discharge Summary, Final Hospital Bill, and Payment Receipts." },
        { q: "How do I update my bank details?", a: "Navigate to your Profile page and select the 'Payout Information' tab to edit your bank account." },
        { q: "Can I add multiple policies to my account?", a: "Yes, you can manage multiple health, life, or motor policies under the 'Active Policies' section." },
    ];

    return (
        <div style={{ backgroundColor: COLORS.bg, minHeight: '100vh', padding: '3rem 1rem' }}>
            <Container style={{ maxWidth: '1000px' }}>

                {/* Header Section */}
                <div className="mb-5">
                    <h1 style={{ fontSize: '1.5rem', fontWeight: '700', color: COLORS.textMain, margin: 0 }}>
                        Help & Support
                    </h1>
                    <p style={{ color: COLORS.textMuted, fontSize: '0.85rem', marginTop: '4px' }}>
                        Have questions? We're here to help you 24/7
                    </p>
                </div>

                <Row className="g-4 align-items-stretch mb-5">
                    {/* LEFT SECTION: Contact Form / Success Message */}
                    <Col lg={6}>
                        <div style={{ backgroundColor: '#fff', border: `1px solid ${COLORS.border}`, borderRadius: '12px', padding: '2.5rem', height: '100%' }}>
                            {isSubmitted ? (
                                <div className="text-center d-flex flex-column justify-content-center h-100 py-5">
                                    <CheckCircleFill size={60} style={{ color: COLORS.success }} className="mb-4 mx-auto" />
                                    <h3 style={{ fontWeight: '700', color: COLORS.textMain, fontSize: '1.3rem', marginBottom: '1rem' }}>
                                        Request Submitted!
                                    </h3>
                                    <p style={{ color: COLORS.textMuted, fontSize: '0.9rem', padding: '0 1rem' }}>
                                        Your query has been successfully logged with our support team.
                                        An administrator will review your request and contact you shortly.
                                    </p>
                                    <div className="mt-4">
                                        <Button
                                            variant="link"
                                            style={{ color: COLORS.primary, textDecoration: 'none', fontWeight: '600', fontSize: '0.9rem' }}
                                            onClick={() => setIsSubmitted(false)}
                                        >
                                            Send Another Request
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <h4 style={{ 
                                        fontSize: '0.65rem', 
                                        fontWeight: '700', 
                                        color: COLORS.primary, 
                                        textTransform: 'uppercase', 
                                        letterSpacing: '0.08em',
                                        marginBottom: '1.5rem'
                                    }}>
                                        Contact Us
                                    </h4>
                                    <Form onSubmit={handleSubmit}>
                                        <Row>
                                            <Col md={6} className="mb-3">
                                                <Form.Label style={{ fontSize: '0.75rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                                    Full Name
                                                </Form.Label>
                                                <Form.Control 
                                                    type="text" 
                                                    placeholder="John Doe" 
                                                    defaultValue={user?.personal?.name?.firstName} 
                                                    style={{ fontSize: '0.9rem', padding: '10px', borderColor: COLORS.border }}
                                                    required 
                                                />
                                            </Col>
                                            <Col md={6} className="mb-3">
                                                <Form.Label style={{ fontSize: '0.75rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                                    Email Address
                                                </Form.Label>
                                                <Form.Control 
                                                    type="email" 
                                                    placeholder="john.doe@example.com" 
                                                    defaultValue={user?.account?.emailId} 
                                                    style={{ fontSize: '0.9rem', padding: '10px', borderColor: COLORS.border }}
                                                    required 
                                                />
                                            </Col>
                                        </Row>

                                        <Form.Group className="mb-3">
                                            <Form.Label style={{ fontSize: '0.75rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                                Related Policy
                                            </Form.Label>
                                            <Form.Select
                                                value={selectedPolicy}
                                                onChange={(e) => setSelectedPolicy(e.target.value)}
                                                style={{ fontSize: '0.9rem', padding: '10px', borderColor: COLORS.border }}
                                                required
                                            >
                                                <option value="">Select a Policy</option>
                                                {/* FIXED: Reference policy.policyNumber instead of rendering the whole object */}
                                                {user?.registeredPolicies?.map((policy, idx) => (
                                                    <option key={policy.policyNumber || idx} value={policy.policyNumber}>
                                                        {policy.policyNumber} {policy.policyName ? `- ${policy.policyName}` : ''}
                                                    </option>
                                                ))}
                                            </Form.Select>
                                        </Form.Group>

                                        <Form.Group className="mb-3">
                                            <Form.Label style={{ fontSize: '0.75rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                                Related Claim ID
                                            </Form.Label>
                                            <Form.Select 
                                                disabled={!selectedPolicy}
                                                style={{ fontSize: '0.9rem', padding: '10px', borderColor: COLORS.border }}
                                            >
                                                <option value="">
                                                    {selectedPolicy ? "Select Claim ID" : "Select a policy first"}
                                                </option>
                                                {/* FIXED: Reference claim.claimId string instead of object */}
                                                {availableClaims.map(claim => (
                                                    <option key={claim.claimId} value={claim.claimId}>
                                                        {claim.claimId} ({claim.status})
                                                    </option>
                                                ))}
                                                <option value="other">Not listed / General Query</option>
                                            </Form.Select>
                                        </Form.Group>

                                        <Form.Group className="mb-3">
                                            <Form.Label style={{ fontSize: '0.75rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                                Subject
                                            </Form.Label>
                                            <Form.Select 
                                                style={{ fontSize: '0.9rem', padding: '10px', borderColor: COLORS.border }}
                                                required
                                            >
                                                <option value="">Choose a subject...</option>
                                                <option value="status">Claim Status Update</option>
                                                <option value="docs">Document Re-upload</option>
                                                <option value="payout">Payment/Payout Issue</option>
                                                <option value="policy">Policy Coverage Query</option>
                                                <option value="other">Others (Describe below)</option>
                                            </Form.Select>
                                        </Form.Group>

                                        <Form.Group className="mb-4">
                                            <Form.Label style={{ fontSize: '0.75rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                                Describe your Query
                                            </Form.Label>
                                            <Form.Control 
                                                as="textarea" 
                                                rows={4} 
                                                placeholder="Tell us more about your issue..." 
                                                style={{ fontSize: '0.9rem', borderColor: COLORS.border }}
                                                required 
                                            />
                                        </Form.Group>

                                        <Button 
                                            type="submit" 
                                            style={{ 
                                                backgroundColor: COLORS.primary, 
                                                border: 'none', 
                                                padding: '12px 24px', 
                                                fontWeight: '600', 
                                                borderRadius: '8px',
                                                fontSize: '0.9rem',
                                                width: '100%'
                                            }}
                                        >
                                            Submit Request
                                        </Button>
                                    </Form>
                                </>
                            )}
                        </div>
                    </Col>

                    {/* RIGHT SECTION: Vector Image Section */}
                    <Col lg={6} className="d-flex align-items-center justify-content-center">
                        <div style={{ backgroundColor: '#fff', border: `1px solid ${COLORS.border}`, borderRadius: '12px', padding: '2rem', width: '100%' }}>
                            <img
                                src={supportVector}
                                alt="Support Team Vector"
                                className="img-fluid rounded-3"
                                style={{ maxHeight: '500px', width: '100%', objectFit: 'contain' }}
                            />
                        </div>
                    </Col>
                </Row>

                {/* FAQ SECTION */}
                <div className="pt-5 mt-5" style={{ borderTop: `1px solid ${COLORS.border}` }}>
                    <div className="mb-4">
                        <h3 style={{ 
                            textAlign: "center",
                            fontSize: '1.0rem', 
                            fontWeight: '700', 
                            color: COLORS.primary, 
                            textTransform: 'uppercase', 
                            letterSpacing: '0.08em',
                            marginBottom: '1.5rem'
                        }}>
                            Frequently Asked Questions
                        </h3>
                    </div>
                    <div className="mx-auto" style={{ maxWidth: '800px' }}>
                        <div style={{ backgroundColor: '#fff', border: `1px solid ${COLORS.border}`, borderRadius: '12px', overflow: 'hidden' }}>
                            <Accordion flush>
                                {faqs.map((faq, index) => (
                                    <Accordion.Item 
                                        eventKey={index.toString()} 
                                        key={index}
                                        style={{ borderBottom: index !== faqs.length - 1 ? `1px solid ${COLORS.border}` : 'none' }}
                                    >
                                        <Accordion.Header style={{ fontSize: '0.9rem', fontWeight: '600', color: COLORS.textMain }}>
                                            {faq.q}
                                        </Accordion.Header>
                                        <Accordion.Body style={{ fontSize: '0.9rem', color: COLORS.textMuted }}>
                                            {faq.a}
                                        </Accordion.Body>
                                    </Accordion.Item>
                                ))}
                            </Accordion>
                        </div>
                    </div>
                </div>
            </Container>
        </div>
    );
};

export default HelpSupport;