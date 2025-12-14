
import React from "react";
import { Link } from "react-router-dom";
import { Container, Row, Col, Nav } from "react-bootstrap";

const Footer = () => {
    const currentYear = new Date().getFullYear();

    return (
        <footer
            role="contentinfo"
            aria-label="Admin Site footer"
            style={{ backgroundColor: "#2E4A70", color: "#fff", borderTop: "1px solid rgba(255,255,255,0.2)" }}
        >
            <Container fluid className="py-4">
                {/* 3-column grid on md+, single column on mobile */}
                <Row>
                    <Col xs={12} md={4} className="mb-3">
                        <nav aria-label="Admin Quick links">
                            <h5 className="fw-bold mb-2 text-white">Admin Quick Links</h5>
                            <ul className="list-unstyled mb-0">
                                <li className="mb-1">
                                    <Nav.Link as={Link} to="/admin" className="p-0 text-white">
                                        Home
                                    </Nav.Link>
                                </li>
                                <li className="mb-1">
                                    <Nav.Link as={Link} to="/admin/claims" className="p-0 text-white">
                                        Claims
                                    </Nav.Link>
                                </li>
                                <li className="mb-1">
                                    <Nav.Link as={Link} to="/admin/policyholder" className="p-0 text-white">
                                        Policyholders
                                    </Nav.Link>
                                </li>
                                <li className="mb-1">
                                    <Nav.Link as={Link} to="/admin/policy" className="p-0 text-white">
                                        Policies
                                    </Nav.Link>
                                </li>
                                <li className="mb-1">
                                    <Nav.Link as={Link} to="/admin/payouts" className="p-0 text-white">
                                        Payouts
                                    </Nav.Link>
                                </li>
                            </ul>
                        </nav>
                    </Col>

                    <Col xs={12} md={4} className="mb-3">
                        <section aria-label="Admin Help and Contact">
                            <h5 className="fw-bold mb-2 text-white">Admin Support</h5>
                            <ul className="list-unstyled mb-0">
                                <li className="mb-1">
                                    <Nav.Link as={Link} to="/admin/help" className="p-0 text-white">
                                        Admin Help Center
                                    </Nav.Link>
                                </li>
                                <li className="mb-1">
                                    <a href="mailto:admin@claimwise.com" className="text-white">
                                        admin@claimwise.com
                                    </a>
                                </li>
                                <li className="mb-1">
                                    <a href="tel:+91-80000-00000" className="text-white">
                                        +91-80000-00000
                                    </a>
                                </li>
                                <li className="mb-1">
                                    <strong className="text-white">Admin ID: ADM-001</strong>
                                </li>
                                <li className="mb-1">
                                    <strong className="text-white">Name: Admin User</strong>
                                </li>
                            </ul>
                        </section>
                    </Col>

                    <Col xs={12} md={4} className="mb-3">
                        <section aria-label="Admin Legal">
                            <h5 className="fw-bold mb-2 text-white">Admin Legal</h5>
                            <ul className="list-unstyled mb-0">
                                <li className="mb-1">
                                    <Nav.Link as={Link} to="/admin/privacy" className="p-0 text-white">
                                        Admin Privacy Policy
                                    </Nav.Link>
                                </li>
                                <li className="mb-1">
                                    <Nav.Link as={Link} to="/admin/terms" className="p-0 text-white">
                                        Admin Terms of Use
                                    </Nav.Link>
                                </li>
                                <li className="mb-1">
                                    <Nav.Link as={Link} to="/admin/logs" className="p-0 text-white">
                                        System Logs
                                    </Nav.Link>
                                </li>
                            </ul>
                        </section>
                    </Col>
                </Row>

                {/* Divider */}
                <hr style={{ borderColor: "rgba(255,255,255,0.2)" }} />

                {/* Meta row */}
                <Row className="align-items-center text-white-50 small">
                    <Col xs={12} md={6} className="mb-2 mb-md-0">
                        © {currentYear} ClaimWise Admin Panel. All rights reserved.
                    </Col>
                    <Col xs={12} md={6} className="text-md-end">
                        Build: {import.meta?.env?.VITE_APP_VERSION || "v0.1.0"} | Admin Version
                    </Col>
                </Row>
            </Container>
        </footer>
    );
};

export default Footer;
