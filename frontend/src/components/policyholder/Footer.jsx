import React from "react";
import { Link } from "react-router-dom";
import { Container, Row, Col } from "react-bootstrap";

const COLORS = {
    footerBg: "#f5f5f5",
    footerBorder: "#e0e0e0",
    textMain: "#1a1a1a",
    textMuted: "#666666",
    primary: "#4f46e5",
    accent: "#6366f1",
};

const Footer = () => {
    const currentYear = new Date().getFullYear();

    const scrollToDashboardTitle = () => {
        const element = document.getElementById('dashboard-title');
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    const footerStyles = {
        backgroundColor: COLORS.footerBg,
        padding: "3rem 0 2rem",
        marginTop: "auto",
    };

    const headingStyles = {
        fontSize: "0.8rem",
        fontWeight: "700",
        textTransform: "uppercase",
        letterSpacing: "0.1em",
        color: COLORS.textMain,
        marginBottom: "1.25rem",
        position: "relative",
        paddingBottom: "0.5rem",
    };

    const headingAfterStyles = {
        content: '""',
        position: "absolute",
        bottom: 0,
        left: 0,
        width: "2rem",
        height: "2px",
        background: `linear-gradient(90deg, ${COLORS.primary} 0%, ${COLORS.accent} 100%)`,
    };

    const linkStyles = {
        fontSize: "0.9rem",
        color: COLORS.textMuted,
        textDecoration: "none",
        display: "block",
        marginBottom: "0.75rem",
        transition: "all 0.3s ease",
        position: "relative",
        paddingLeft: "0",
    };

    const linkHoverStyles = {
        color: COLORS.primary,
        paddingLeft: "0.5rem",
    };

    const dividerStyles = {
        border: "none",
        borderTop: `1px solid ${COLORS.footerBorder}`,
        margin: "2rem 0 1.5rem",
        opacity: 0.5,
    };

    const copyrightStyles = {
        fontSize: "0.8rem",
        color: COLORS.textMuted,
        letterSpacing: "0.02em",
    };

    return (
        <footer role="contentinfo" aria-label="Site footer" style={footerStyles}>
            <Container>
                <Row>
                    <Col xs={12} md={4} className="mb-4 mb-md-0">
                        <nav aria-label="Quick links">
                            <h5 style={headingStyles}>
                                Quick Links
                                <span style={headingAfterStyles}></span>
                            </h5>
                            <ul className="list-unstyled mb-0">
                                <li>
                                    <Link
                                        to="/policyholder?tab=policies"
                                        style={linkStyles}
                                        onMouseEnter={(e) => {
                                            e.target.style.color = linkHoverStyles.color;
                                            e.target.style.paddingLeft = linkHoverStyles.paddingLeft;
                                        }}
                                        onMouseLeave={(e) => {
                                            e.target.style.color = linkStyles.color;
                                            e.target.style.paddingLeft = linkStyles.paddingLeft;
                                        }}
                                    >
                                        Home
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        to="/policyholder?tab=claims"
                                        style={linkStyles}
                                        onMouseEnter={(e) => {
                                            e.target.style.color = linkHoverStyles.color;
                                            e.target.style.paddingLeft = linkHoverStyles.paddingLeft;
                                        }}
                                        onMouseLeave={(e) => {
                                            e.target.style.color = linkStyles.color;
                                            e.target.style.paddingLeft = linkStyles.paddingLeft;
                                        }}
                                    >
                                        Claims
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        to="/policyholder?tab=transactions"
                                        style={linkStyles}
                                        onMouseEnter={(e) => {
                                            e.target.style.color = linkHoverStyles.color;
                                            e.target.style.paddingLeft = linkHoverStyles.paddingLeft;
                                        }}
                                        onMouseLeave={(e) => {
                                            e.target.style.color = linkStyles.color;
                                            e.target.style.paddingLeft = linkStyles.paddingLeft;
                                        }}
                                    >
                                        Transactions
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        to="/policyholder/profile"
                                        style={linkStyles}
                                        onMouseEnter={(e) => {
                                            e.target.style.color = linkHoverStyles.color;
                                            e.target.style.paddingLeft = linkHoverStyles.paddingLeft;
                                        }}
                                        onMouseLeave={(e) => {
                                            e.target.style.color = linkStyles.color;
                                            e.target.style.paddingLeft = linkStyles.paddingLeft;
                                        }}
                                    >
                                        Profile
                                    </Link>
                                </li>
                            </ul>
                        </nav>
                    </Col>

                    <Col xs={12} md={4} className="mb-4 mb-md-0">
                        <section aria-label="Help and Contact">
                            <h5 style={headingStyles}>
                                Help &amp; Contact
                                <span style={headingAfterStyles}></span>
                            </h5>
                            <ul className="list-unstyled mb-0">
                                <li>
                                    <Link
                                        to="/policyholder/help"
                                        style={linkStyles}
                                        onMouseEnter={(e) => (e.target.style.color = linkHoverStyles.color)}
                                        onMouseLeave={(e) => (e.target.style.color = linkStyles.color)}
                                    >
                                        Help Center
                                    </Link>
                                </li>
                                <li>
                                    <a
                                        href="mailto:support@claimwise.in"
                                        style={linkStyles}
                                        onMouseEnter={(e) => (e.target.style.color = linkHoverStyles.color)}
                                        onMouseLeave={(e) => (e.target.style.color = linkStyles.color)}
                                    >
                                        support@claimwise.in
                                    </a>
                                </li>
                                <li>
                                    <a
                                        href="tel:+912267895432"
                                        style={linkStyles}
                                        onMouseEnter={(e) => (e.target.style.color = linkHoverStyles.color)}
                                        onMouseLeave={(e) => (e.target.style.color = linkStyles.color)}
                                    >
                                        +91 22 6789 5432
                                    </a>
                                </li>
                            </ul>
                        </section>
                    </Col>

                    <Col xs={12} md={4} className="mb-4 mb-md-0">
                        <section aria-label="Legal">
                            <h5 style={headingStyles}>
                                Legal
                                <span style={headingAfterStyles}></span>
                            </h5>
                            <ul className="list-unstyled mb-0">
                                <li>
                                    <Link
                                        to="/policyholder/legal?t=privacy-policy"
                                        style={linkStyles}
                                        onMouseEnter={(e) => (e.target.style.color = linkHoverStyles.color)}
                                        onMouseLeave={(e) => (e.target.style.color = linkStyles.color)}
                                    >
                                        Privacy Policy
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        to="/policyholder/legal?t=terms-of-use"
                                        style={linkStyles}
                                        onMouseEnter={(e) => (e.target.style.color = linkHoverStyles.color)}
                                        onMouseLeave={(e) => (e.target.style.color = linkStyles.color)}
                                    >
                                        Terms of Use
                                    </Link>
                                </li>
                            </ul>
                        </section>
                    </Col>
                </Row>

                <hr style={dividerStyles} />

                <Row className="align-items-center">
                    <Col xs={12} md={6} className="mb-2 mb-md-0">
                        <p style={copyrightStyles} className="mb-0">
                            © {currentYear} ClaimWise Insurance Ltd. All rights reserved.
                        </p>
                    </Col>
                    <Col xs={12} md={6} className="text-md-end">
                        <p style={copyrightStyles} className="mb-0">
                            IRDAI License: 142/2010 | CIN: U66010MH2010PLC198765
                        </p>
                    </Col>
                </Row>
            </Container>
        </footer>
    );
};

export default Footer;
