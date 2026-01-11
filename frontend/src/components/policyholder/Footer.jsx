
import React from "react";
import { Link } from "react-router-dom";
import { Container, Row, Col, Nav } from "react-bootstrap";

const Footer = () => {
    const currentYear = new Date().getFullYear();

    return (
        <footer
            role="contentinfo"
            aria-label="Site footer"
            style={{ backgroundColor: "#2E4A70", color: "#fff", borderTop: "1px solid rgba(255,255,255,0.2)" }}
        >
            <Container fluid className="py-4">
                {/* 3-column grid on md+, single column on mobile */}
                <Row>
                    <Col xs={12} md={4} className="mb-3">
                        <nav aria-label="Quick links">
                            <h5 className="fw-bold mb-2 text-white">Quick Links</h5>
                            <ul className="list-unstyled mb-0">
                                <li className="mb-1">
                                    <Nav.Link as={Link} to="/policyholder?tab=policies" className="p-0 text-white">
                                        Home
                                    </Nav.Link>
                                </li>
                                <li className="mb-1">
                                    <Nav.Link as={Link} to="/policyholder?tab=claims" className="p-0 text-white">
                                        Claims
                                    </Nav.Link>
                                </li>
                                <li className="mb-1">
                                    <Nav.Link as={Link} to="/policyholder?tab=transactions" className="p-0 text-white">
                                        Transactions
                                    </Nav.Link>
                                </li>
                                <li className="mb-1">
                                    <Nav.Link as={Link} to="/policyholder/profile" className="p-0 text-white">
                                        Profile
                                    </Nav.Link>
                                </li>
                            </ul>
                        </nav>
                    </Col>

                    <Col xs={12} md={4} className="mb-3">
                        <section aria-label="Help and Contact">
                            <h5 className="fw-bold mb-2 text-white">Help &amp; Contact</h5>
                            <ul className="list-unstyled mb-0">
                                <li className="mb-1">
                                    <Nav.Link as={Link} to="/help" className="p-0 text-white">
                                        Help Center
                                    </Nav.Link>
                                </li>
                                <li className="mb-1">
                                    <a href="mailto:support@claimwise.com" className="text-white">
                                        support@claimwise.com
                                    </a>
                                </li>
                                <li className="mb-1">
                                    <a href="tel:+91-90000-00000" className="text-white">
                                        +91-90000-00000
                                    </a>
                                </li>
                            </ul>
                        </section>
                    </Col>

                    <Col xs={12} md={4} className="mb-3">
                        <section aria-label="Legal">
                            <h5 className="fw-bold mb-2 text-white">Legal</h5>
                            <ul className="list-unstyled mb-0">
                                <li className="mb-1">
                                    <Nav.Link as={Link} to="/privacy" className="p-0 text-white">
                                        Privacy Policy
                                    </Nav.Link>
                                </li>
                                <li className="mb-1">
                                    <Nav.Link as={Link} to="/terms" className="p-0 text-white">
                                        Terms of Use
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
                        © {currentYear} ClaimWise. All rights reserved.
                    </Col>
                    <Col xs={12} md={6} className="text-md-end">
                        Build: {import.meta?.env?.VITE_APP_VERSION || "v0.1.0"}
                    </Col>
                </Row>
            </Container>
        </footer>
    );
};

export default Footer;
