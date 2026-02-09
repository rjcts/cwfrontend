import React from "react";
import { Link } from "react-router-dom";
import { Container, Row, Col, Nav } from "react-bootstrap";

const Footer = () => {
    const currentYear = new Date().getFullYear();

    const scrollToTop = () => {
        window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    };

    // Defined styles for a clean, balanced look
    const styles = {
        footer: {
            backgroundColor: "#2E4A70",
            color: "#fff",
            borderTop: "1px solid rgba(255,255,255,0.1)",
            padding: "30px 0" // Increased vertical padding for better height
        },
        brand: {
            fontSize: "1.1rem",
            fontWeight: "600",
            letterSpacing: "0.05em",
            marginBottom: "5px"
        },
        navLink: {
            fontSize: "0.9rem",
            color: "rgba(255,255,255,0.8)",
            textDecoration: "none",
            marginRight: "25px",
            transition: "color 0.2s"
        },
        metaText: {
            fontSize: "0.8rem",
            color: "rgba(255,255,255,0.4)",
            letterSpacing: "0.02em"
        }
    };

    return (
        <footer style={styles.footer} role="contentinfo">
            <Container fluid className="px-5">
                <Row className="align-items-center">
                    {/* Left: Branding */}
                    <Col md={4} xs={12} className="mb-3 mb-md-0">
                        <div style={styles.brand}>ClaimWise <span style={{ fontWeight: "300", opacity: 0.7 }}>Admin</span></div>
                        <div style={styles.metaText}>Secure Management Portal</div>
                    </Col>

                    {/* Center/Right: Essential Navigation */}
                    <Col md={8} xs={12} className="text-md-end">
                        <nav className="mb-2">
                            <Link to="/admin" onClick={scrollToTop} style={styles.navLink}>Dashboard</Link>
                            <Link to="/admin/claims" onClick={scrollToTop} style={styles.navLink}>Claims</Link>
                            <Link to="/admin/policyholders" onClick={scrollToTop} style={styles.navLink}>Users</Link>
                            <Link to="/admin/payouts" onClick={scrollToTop} style={styles.navLink}>Payouts</Link>
                            <Link to="/admin/analytics" onClick={scrollToTop} style={styles.navLink}>Analytics</Link>
                        </nav>
                        
                        <div style={styles.metaText} className="mt-3">
                            © {currentYear} — Build {import.meta?.env?.VITE_APP_VERSION || "v1.0.4"}
                        </div>
                    </Col>
                </Row>
            </Container>
        </footer>
    );
};

export default Footer;