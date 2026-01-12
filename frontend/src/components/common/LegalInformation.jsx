import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
    ShieldCheck, 
    FileText, 
    ArrowLeft, 
    InfoCircle,
    Lock,
    Eye,
    Database,
    Globe,
    CheckCircle
} from 'react-bootstrap-icons';

/**
 * LegalInformation Component
 * Merged Version: Full Compliance Content + Premium UI Overlap Design
 */
const LegalInformation = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [activeSection, setActiveSection] = useState('privacy');

    // Sync active section with URL query parameter or path
    useEffect(() => {
        const searchParams = new URLSearchParams(location.search);
        const typeParam = searchParams.get('t');
        
        if (typeParam === 'privacy-policy') {
            setActiveSection('privacy');
        } else if (typeParam === 'terms-of-use') {
            setActiveSection('terms');
        } else {
            // Fallback to path-based detection
            const path = location.pathname;
            if (path.includes('terms')) {
                setActiveSection('terms');
            } else if (path.includes('privacy')) {
                setActiveSection('privacy');
            }
        }
    }, [location]);

    // Ensure user starts at the top of the document when switching tabs
    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, [activeSection]);

    const handleNavigation = (section) => {
        setActiveSection(section);
        const baseRoute = location.pathname.includes('admin') ? 'admin' : 'policyholder';
        const queryParam = section === 'privacy' ? 'privacy-policy' : 'terms-of-use';
        navigate(`/${baseRoute}/legal?t=${queryParam}`, { replace: true });
    };

    const handleBackNavigation = () => {
        // Navigate to appropriate dashboard based on current route
        const baseRoute = location.pathname.includes('admin') ? '/admin' : '/policyholder';
        navigate(baseRoute);
    };

    const styles = {
        container: {
            backgroundColor: '#F4F7F9',
            minHeight: '100vh',
            paddingBottom: '5rem'
        },
        // Premium Overlapping Header
        header: {
            background: 'linear-gradient(135deg, #1A2E44 0%, #2E4A70 100%)',
            color: 'white',
            padding: '5rem 0 8rem 0', // Large bottom padding for the overlap effect
            position: 'relative',
            borderBottom: '1px solid rgba(255,255,255,0.1)',
            zIndex: 1
        },
        // Container for buttons to sit exactly on the seam between header and card
        navContainer: {
            marginTop: '2.0rem', 
            marginBottom: '2rem',
            position: 'relative',
            zIndex: 10
        },
        contentCard: {
            backgroundColor: 'white',
            borderRadius: '1.5rem',
            boxShadow: '0 10px 40px rgba(0,0,0,0.05)',
            border: '1px solid #E1E8ED',
            padding: '4rem',
            position: 'relative',
            zIndex: 2
        },
        // Back Button: Overlaps header color and matches premium typography
        backButton: {
            color: 'white',
            textDecoration: 'none',
            textTransform: 'uppercase',
            fontWeight: '700',
            letterSpacing: '1px',
            fontSize: '0.85rem',
            border: '1px solid rgba(255,255,255,0.3)',
            borderRadius: '50px',
            padding: '0.5rem 1.5rem',
            transition: 'all 0.3s ease',
            backgroundColor: 'transparent'
        },
        navButton: {
            borderRadius: '15px',
            padding: '0.8rem 2.5rem',
            fontWeight: '700',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            fontSize: '0.85rem',
            transition: 'all 0.3s ease',
            boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
        },
        sectionTitle: {
            color: '#1A2E44',
            fontWeight: '800',
            marginBottom: '1.5rem',
            marginTop: '3rem',
            fontSize: '1.75rem',
            display: 'flex',
            alignItems: 'center',
            borderLeft: '5px solid #3d5a80',
            paddingLeft: '1.5rem'
        },
        subsectionTitle: {
            color: '#3d5a80',
            fontWeight: '700',
            marginTop: '2.5rem',
            marginBottom: '1.2rem',
            fontSize: '1.25rem'
        },
        contentText: {
            color: '#4A5568',
            lineHeight: '1.8',
            fontSize: '1.05rem',
            marginBottom: '1.5rem',
            textAlign: 'justify'
        },
        // Box Model for Contact Info sections
        descriptionBox: {
            backgroundColor: '#f8f9fa',
            borderLeft: '4px solid #3d5a80',
            padding: '1.5rem 2rem',
            borderRadius: '0.5rem',
            marginBottom: '1.5rem'
        },
        // Yellow highlight bar for Last Updated
        highlightBar: {
            backgroundColor: '#fff3cd',
            padding: '0.75rem 2rem',
            borderRadius: '0.25rem',
            borderLeft: '4px solid #ffc107',
            marginTop: '2rem',
            marginBottom: '2rem'
        },
        listItem: {
            marginBottom: '0.8rem',
            color: '#4A5568',
            lineHeight: '1.7'
        }
    };

    const PrivacyPolicyContent = () => (
        <div className="animate__animated animate__fadeIn">
            {/* Notice Section */}
            <div style={{ backgroundColor: '#F0F7FF', borderLeft: '4px solid #0D6EFD', padding: '2rem', borderRadius: '1rem', marginBottom: '3rem' }}>
                        <h5 className="fw-bold text-primary mb-2">Important Notice</h5>
                        <p className="mb-0" style={styles.contentText}>
                            This Privacy Policy is effective as of January 8, 2026. By using ClaimWise platform, 
                            you consent to the practices described in this policy. Please review this document carefully.
                        </p>
                    </div>
        
            <h3 style={styles.sectionTitle}>
                1. Introduction and Scope
            </h3>
            <p style={styles.contentText}>
                Welcome to ClaimWise, an automated health insurance claims processing platform designed to streamline 
                claim submission, eligibility validation, multi-level approvals, fraud detection, and secure payouts. 
                ClaimWise is committed to protecting the privacy and security of your personal and health information 
                in accordance with applicable data protection laws, including but not limited to the Insurance Regulatory 
                and Development Authority of India (IRDAI) guidelines and the Health Insurance Portability and 
                Accountability Act (HIPAA) standards where applicable.
            </p>
            <p style={styles.contentText}>
                This Privacy Policy explains how we collect, use, store, share, and protect your personal information 
                when you access or use our platform. This policy applies to all users of ClaimWise, including 
                policyholders, dependents, healthcare providers, administrators, and any other parties interacting 
                with our services.
            </p>

            <h3 style={styles.sectionTitle}>
                2. Information We Collect
            </h3>
            
            <h4 style={styles.subsectionTitle}>2.1 Policyholder Profile Information</h4>
            <p style={styles.contentText}>
                When you register with ClaimWise or manage your policyholder profile, we collect the following information:
            </p>
            <ul style={styles.contentText}>
                <li style={styles.listItem}><strong>Personal Identifiers:</strong> Full name, date of birth, gender, contact details (email address, phone number, residential address)</li>
                <li style={styles.listItem}><strong>Policyholder ID:</strong> Unique identifier assigned to your account for tracking purposes</li>
                <li style={styles.listItem}><strong>Policy Details:</strong> Policy type, policy number, coverage limits, sum assured, premium information, policy start and end dates</li>
                <li style={styles.listItem}><strong>Dependent Information:</strong> Names, dates of birth, relationships, and coverage details of registered dependents</li>
                <li style={styles.listItem}><strong>Identity Documents:</strong> Government-issued ID proofs (Aadhaar, PAN, Passport, Driver's License) for verification purposes</li>
            </ul>

            <h4 style={styles.subsectionTitle}>2.2 Claim Submission and Medical Information</h4>
            <p style={styles.contentText}>
                When you submit a claim through our platform, we collect:
            </p>
            <ul style={styles.contentText}>
                <li style={styles.listItem}><strong>Claim Details:</strong> Claim ID, date of submission, hospital name, treatment type, diagnosis, date of admission and discharge</li>
                <li style={styles.listItem}><strong>Medical Documents:</strong> Hospital bills, discharge summaries, diagnostic reports, prescriptions, medical certificates, and other supporting documents uploaded via our secure document upload interface</li>
                <li style={styles.listItem}><strong>Treatment Information:</strong> Details about hospitalization, procedures performed, medications prescribed, and healthcare provider information</li>
                <li style={styles.listItem}><strong>Financial Information:</strong> Total claim amount, itemized bills, payment receipts, and reimbursement details</li>
            </ul>

            <h4 style={styles.subsectionTitle}>2.3 Banking and Payout Information</h4>
            <p style={styles.contentText}>
                To process claim payouts and reimbursements, we collect:
            </p>
            <ul style={styles.contentText}>
                <li style={styles.listItem}><strong>Bank Account Details:</strong> Bank name, account number, IFSC code, account holder name</li>
                <li style={styles.listItem}><strong>Payment Method:</strong> Preferred mode of payout (direct bank transfer, cheque, digital wallet)</li>
                <li style={styles.listItem}><strong>Transaction Records:</strong> Payment IDs, transfer dates, payout amounts, approval status, and transaction history</li>
            </ul>

            <h4 style={styles.subsectionTitle}>2.4 Technical and Usage Information</h4>
            <p style={styles.contentText}>
                We automatically collect certain technical information when you use ClaimWise:
            </p>
            <ul style={styles.contentText}>
                <li style={styles.listItem}><strong>Device Information:</strong> IP address, browser type and version, operating system, device identifiers</li>
                <li style={styles.listItem}><strong>Usage Data:</strong> Pages visited, time spent on platform, navigation paths, feature usage patterns</li>
                <li style={styles.listItem}><strong>Cookies and Tracking:</strong> Session cookies, authentication tokens, preference settings</li>
                <li style={styles.listItem}><strong>Log Files:</strong> Access logs, error logs, security logs for audit and compliance purposes</li>
            </ul>

            <h3 style={styles.sectionTitle}>
                3. How We Use Your Information
            </h3>
            <p style={styles.contentText}>
                ClaimWise uses your personal and medical information for the following purposes:
            </p>

            <h4 style={styles.subsectionTitle}>3.1 Claims Processing and Eligibility Validation</h4>
            <ul style={styles.contentText}>
                <li style={styles.listItem}>Evaluate and process your health insurance claims</li>
                <li style={styles.listItem}>Verify policy coverage, eligibility, and claim validity using our automated Rule Engine</li>
                <li style={styles.listItem}>Apply policy terms, exclusions, waiting periods, and coverage limits</li>
                <li style={styles.listItem}>Perform medical necessity reviews and treatment validation</li>
            </ul>

            <h4 style={styles.subsectionTitle}>3.2 Approval Workflow and Authorization</h4>
            <ul style={styles.contentText}>
                <li style={styles.listItem}>Route claims through multi-level approval workflows based on claim amount and complexity</li>
                <li style={styles.listItem}>Facilitate review by claims adjusters, medical reviewers, and senior approvers</li>
                <li style={styles.listItem}>Maintain audit trails of approval decisions and processing timelines</li>
            </ul>

            <h4 style={styles.subsectionTitle}>3.3 Fraud Detection and Risk Management</h4>
            <ul style={styles.contentText}>
                <li style={styles.listItem}>Detect anomalies and suspicious patterns in claim submissions using advanced analytics</li>
                <li style={styles.listItem}>Identify duplicate claims, inflated bills, and unauthorized treatments</li>
                <li style={styles.listItem}>Generate fraud alerts and risk scores for high-risk claims</li>
                <li style={styles.listItem}>Conduct investigations in collaboration with law enforcement if fraudulent activity is suspected</li>
            </ul>

            <h4 style={styles.subsectionTitle}>3.4 Payment Processing and Reimbursement</h4>
            <ul style={styles.contentText}>
                <li style={styles.listItem}>Process approved claim payouts via secure bank transfers</li>
                <li style={styles.listItem}>Reconcile payment records and generate payment confirmations</li>
                <li style={styles.listItem}>Maintain transaction history for auditing and tax purposes</li>
            </ul>

            <h4 style={styles.subsectionTitle}>3.5 Communication and Customer Support</h4>
            <ul style={styles.contentText}>
                <li style={styles.listItem}>Send claim status updates, approval notifications, and payout confirmations</li>
                <li style={styles.listItem}>Respond to customer inquiries and provide technical support</li>
                <li style={styles.listItem}>Notify policyholders of policy renewals, coverage changes, and important updates</li>
            </ul>

            <h4 style={styles.subsectionTitle}>3.6 Regulatory Compliance and Reporting</h4>
            <ul style={styles.contentText}>
                <li style={styles.listItem}>Generate claims reports, audit logs, and compliance documentation as required by IRDAI and HIPAA</li>
                <li style={styles.listItem}>Maintain records for regulatory inspections and legal proceedings</li>
                <li style={styles.listItem}>Ensure adherence to data protection and privacy standards</li>
            </ul>

            <h3 style={styles.sectionTitle}>
                4. Information Sharing and Disclosure
            </h3>
            <p style={styles.contentText}>
                ClaimWise does not sell or rent your personal information to third parties. However, we may share your 
                information in the following circumstances:
            </p>

            <h4 style={styles.subsectionTitle}>4.1 Healthcare Providers and Hospitals</h4>
            <p style={styles.contentText}>
                We may share claim-related information with hospitals, clinics, and healthcare providers to verify 
                treatment details, validate medical bills, and facilitate cashless claim settlements.
            </p>

            <h4 style={styles.subsectionTitle}>4.2 Insurance Partners and Underwriters</h4>
            <p style={styles.contentText}>
                We work with insurance companies and underwriters to process claims, assess coverage, and manage policy 
                administration. Your information is shared only to the extent necessary for these purposes.
            </p>

            <h4 style={styles.subsectionTitle}>4.3 Third-Party Service Providers</h4>
            <p style={styles.contentText}>
                We engage trusted third-party vendors for document storage, payment processing, fraud analytics, and 
                IT infrastructure management. These providers are contractually obligated to protect your data and use 
                it only for authorized purposes.
            </p>

            <h4 style={styles.subsectionTitle}>4.4 Legal and Regulatory Authorities</h4>
            <p style={styles.contentText}>
                We may disclose your information to government agencies, regulatory bodies, or law enforcement when 
                required by law, court order, or regulatory mandate, or to protect our legal rights and prevent fraud.
            </p>

            <h4 style={styles.subsectionTitle}>4.5 Business Transfers</h4>
            <p style={styles.contentText}>
                In the event of a merger, acquisition, or sale of assets, your information may be transferred to the 
                acquiring entity, subject to the same privacy protections outlined in this policy.
            </p>

            <h3 style={styles.sectionTitle}>
                5. Data Security and Protection
            </h3>
            <p style={styles.contentText}>
                ClaimWise implements industry-leading security measures to protect your personal and medical information:
            </p>
            <ul style={styles.contentText}>
                <li style={styles.listItem}><strong>Encryption:</strong> All data transmitted over the internet is encrypted using TLS/SSL protocols. Medical documents and sensitive information are encrypted at rest using AES-256 encryption.</li>
                <li style={styles.listItem}><strong>Access Controls:</strong> Role-based access controls (RBAC) ensure that only authorized personnel can access your information based on their job responsibilities.</li>
                <li style={styles.listItem}><strong>Secure Authentication:</strong> Multi-factor authentication (MFA) and secure access tokens protect user accounts from unauthorized access.</li>
                <li style={styles.listItem}><strong>Audit Logging:</strong> All access to and modifications of personal data are logged and monitored for security compliance.</li>
                <li style={styles.listItem}><strong>Data Minimization:</strong> We collect and retain only the information necessary to fulfill our services and comply with legal obligations.</li>
                <li style={styles.listItem}><strong>Regular Security Audits:</strong> Our systems undergo periodic security assessments, vulnerability testing, and compliance audits.</li>
            </ul>

            <h3 style={styles.sectionTitle}>
                6. Data Retention and Deletion
            </h3>
            <p style={styles.contentText}>
                We retain your personal and medical information for as long as necessary to provide our services and 
                comply with legal and regulatory requirements:
            </p>
            <ul style={styles.contentText}>
                <li style={styles.listItem}><strong>Active Policies:</strong> Information is retained throughout the policy term and renewal periods.</li>
                <li style={styles.listItem}><strong>Claim Records:</strong> Claim data is retained for a minimum of 7 years as required by IRDAI regulations and tax laws.</li>
                <li style={styles.listItem}><strong>Audit and Compliance:</strong> Audit logs and compliance records are retained for regulatory inspection periods.</li>
                <li style={styles.listItem}><strong>Account Deletion:</strong> Upon request, we will delete your account and personal information, subject to legal retention requirements. Certain information may be anonymized for statistical and analytical purposes.</li>
            </ul>

            <h3 style={styles.sectionTitle}>7. Your Rights and Choices</h3>
            <p style={styles.contentText}>
                As a ClaimWise user, you have the following rights regarding your personal information:
            </p>
            <ul style={styles.contentText}>
                <li style={styles.listItem}><strong>Access:</strong> You can request a copy of your personal and medical information stored on our platform.</li>
                <li style={styles.listItem}><strong>Correction:</strong> You can update or correct inaccurate information through your profile settings.</li>
                <li style={styles.listItem}><strong>Deletion:</strong> You can request deletion of your account and associated data, subject to legal retention requirements.</li>
                <li style={styles.listItem}><strong>Objection:</strong> You can object to certain processing activities, such as marketing communications.</li>
                <li style={styles.listItem}><strong>Portability:</strong> You can request your data in a machine-readable format for transfer to another service provider.</li>
                <li style={styles.listItem}><strong>Withdraw Consent:</strong> You can withdraw consent for optional data processing activities at any time.</li>
            </ul>
            <p style={styles.contentText}>
                To exercise these rights, please contact our Data Protection Officer at <strong>privacy@claimwise.com</strong> 
                or call our support line at <strong>+91-90000-00000</strong>.
            </p>

            <h3 style={styles.sectionTitle}>8. Cookies and Tracking Technologies</h3>
            <p style={styles.contentText}>
                ClaimWise uses cookies and similar technologies to enhance user experience and platform functionality:
            </p>
            <ul style={styles.contentText}>
                <li style={styles.listItem}><strong>Essential Cookies:</strong> Required for authentication, session management, and security.</li>
                <li style={styles.listItem}><strong>Functional Cookies:</strong> Remember user preferences and settings.</li>
                <li style={styles.listItem}><strong>Analytics Cookies:</strong> Collect anonymized usage data to improve platform performance.</li>
            </ul>
            <p style={styles.contentText}>
                You can manage cookie preferences through your browser settings, but disabling certain cookies may affect 
                platform functionality.
            </p>

            <h3 style={styles.sectionTitle}>9. Third-Party Links and Services</h3>
            <p style={styles.contentText}>
                ClaimWise may contain links to third-party websites or services (e.g., hospital portals, payment gateways). 
                We are not responsible for the privacy practices of these external sites. We encourage you to review their 
                privacy policies before providing any personal information.
            </p>

            <h3 style={styles.sectionTitle}>10. Children's Privacy</h3>
            <p style={styles.contentText}>
                ClaimWise does not knowingly collect personal information from individuals under the age of 18 without 
                parental or guardian consent. If we become aware that we have inadvertently collected information from 
                a minor, we will take steps to delete it promptly.
            </p>

            <h3 style={styles.sectionTitle}>11. International Data Transfers</h3>
            <p style={styles.contentText}>
                While ClaimWise primarily operates within India, we may transfer data to cloud service providers and 
                vendors located in other countries. In such cases, we ensure that appropriate safeguards are in place 
                to protect your information in accordance with applicable data protection laws.
            </p>

            <h3 style={styles.sectionTitle}>12. Changes to This Privacy Policy</h3>
            <p style={styles.contentText}>
                We may update this Privacy Policy from time to time to reflect changes in our practices, legal requirements, 
                or platform features. We will notify you of significant changes via email or prominent notice on our platform. 
                Your continued use of ClaimWise after such changes constitutes acceptance of the updated policy.
            </p>

            <h3 style={styles.sectionTitle}>13. Contact Information</h3>
            <p style={styles.contentText}>
                If you have questions, concerns, or requests regarding this Privacy Policy or our data practices, please contact us:
            </p>
            {/* Box Model Model Styling */}
            <div style={styles.descriptionBox}>
                <p className="mb-2"><strong>ClaimWise Data Protection Office</strong></p>
                <p className="mb-2">Email: privacy@claimwise.com</p>
                <p className="mb-2">Phone: +91-90000-00000</p>
                <p className="mb-2">Address: ClaimWise Corporate Office, Insurance Plaza, Mumbai, India</p>
                <p className="mb-0">Business Hours: Monday - Saturday, 9:00 AM - 6:00 PM IST</p>
            </div>

            {/* Highlighting bar with spacing */}
            <div style={styles.highlightBar}>
                <p className="mb-0 fw-bold text-dark">
                    Last Updated: January 8, 2026 | Version 1.0
                </p>
            </div>
        </div>
    );


    const TermsOfUseContent = () => (
        <div className="animate__animated animate__fadeIn">
            {/* Agreement Section */}
            <div style={{ backgroundColor: '#FFF9EB', borderLeft: '4px solid #F59E0B', padding: '2rem', borderRadius: '1rem', marginBottom: '3rem' }}>
                        <h5 className="fw-bold text-primary mb-2">Agreement to Terms</h5>
                        <p className="mb-0" style={styles.contentText}>
                            By accessing or using ClaimWise platform, you agree to be bound by these Terms of Use. 
                            If you do not agree with any part of these terms, you must discontinue use of the platform immediately.
                        </p>
                    </div>

            <h3 style={styles.sectionTitle}>
                1. Acceptance of Terms
            </h3>
            <p style={styles.contentText}>
                These Terms of Use ("Terms") constitute a legally binding agreement between you ("User", "Policyholder", 
                "you", or "your") and ClaimWise ("ClaimWise", "we", "us", or "our"), governing your access to and use of 
                the ClaimWise automated claims processing platform, including all associated services, features, content, 
                and functionality (collectively, the "Platform").
            </p>
            <p style={styles.contentText}>
                By registering an account, submitting claims, uploading documents, or otherwise using the Platform, you 
                acknowledge that you have read, understood, and agree to be bound by these Terms, as well as our Privacy 
                Policy and any additional guidelines, rules, or policies referenced herein.
            </p>
            <p style={styles.contentText}>
                If you are using the Platform on behalf of an organization or as an authorized representative of a 
                policyholder, you represent and warrant that you have the authority to bind that entity to these Terms.
            </p>

            <h3 style={styles.sectionTitle}>2. Platform Description and Services</h3>
            <p style={styles.contentText}>
                ClaimWise is an automated health insurance claims processing system designed to streamline and expedite 
                the claim submission, validation, approval, and payout process. The Platform provides the following services:
            </p>

            <h4 style={styles.subsectionTitle}>2.1 Policyholder Services</h4>
            <ul style={styles.contentText}>
                <li style={styles.listItem}><strong>Profile Management:</strong> View and update policyholder details, coverage limits, and dependent information</li>
                <li style={styles.listItem}><strong>Policy Tracking:</strong> Monitor active policies, coverage benefits, and policy renewal dates</li>
                <li style={styles.listItem}><strong>Claim Submission:</strong> Submit health insurance claims digitally with hospital bills and medical documents</li>
                <li style={styles.listItem}><strong>Document Upload:</strong> Upload discharge summaries, diagnostic reports, and supporting documents via secure interface</li>
                <li style={styles.listItem}><strong>Claim Tracking:</strong> Monitor real-time claim status, approval workflow, and processing timelines</li>
                <li style={styles.listItem}><strong>Payout Management:</strong> Track approved payouts, bank transfer status, and transaction history</li>
            </ul>

            <h4 style={styles.subsectionTitle}>2.2 Administrative Services</h4>
            <ul style={styles.contentText}>
                <li style={styles.listItem}><strong>Eligibility Validation:</strong> Automated rule engine evaluates policy terms, exclusions, and waiting periods</li>
                <li style={styles.listItem}><strong>Approval Workflows:</strong> Multi-level claim approval based on amount, complexity, and risk assessment</li>
                <li style={styles.listItem}><strong>Fraud Detection:</strong> Advanced analytics identify suspicious patterns, duplicate claims, and anomalies</li>
                <li style={styles.listItem}><strong>Claims Analytics:</strong> Generate reports on claim volume, turnaround time, and audit compliance</li>
                <li style={styles.listItem}><strong>Audit Trail:</strong> Comprehensive logging of all actions for regulatory compliance and review</li>
            </ul>

            <h3 style={styles.sectionTitle}>3. User Registration and Account Security</h3>
            
            <h4 style={styles.subsectionTitle}>3.1 Account Creation</h4>
            <p style={styles.contentText}>
                To use ClaimWise services, you must register for an account by providing accurate, complete, and current 
                information. You agree to:
            </p>
            <ul style={styles.contentText}>
                <li style={styles.listItem}>Provide truthful and accurate personal, policy, and contact information</li>
                <li style={styles.listItem}>Maintain and promptly update your account information to ensure accuracy</li>
                <li style={styles.listItem}>Accept responsibility for all activities conducted under your account</li>
                <li style={styles.listItem}>Notify us immediately of any unauthorized access or security breaches</li>
            </ul>

            <h4 style={styles.subsectionTitle}>3.2 Account Credentials and Security</h4>
            <p style={styles.contentText}>
                You are solely responsible for maintaining the confidentiality of your login credentials, including your 
                username and password. You agree to:
            </p>
            <ul style={styles.contentText}>
                <li style={styles.listItem}>Create a strong password and enable multi-factor authentication (MFA) where available</li>
                <li style={styles.listItem}>Not share your account credentials with any third party</li>
                <li style={styles.listItem}>Log out of your account after each session, especially on shared devices</li>
                <li style={styles.listItem}>Report any suspected unauthorized use of your account to ClaimWise immediately</li>
            </ul>

            <h4 style={styles.subsectionTitle}>3.3 Account Termination</h4>
            <p style={styles.contentText}>
                ClaimWise reserves the right to suspend or terminate your account at any time, with or without notice, for:
            </p>
            <ul style={styles.contentText}>
                <li style={styles.listItem}>Violation of these Terms of Use or our policies</li>
                <li style={styles.listItem}>Submission of fraudulent claims or false information</li>
                <li style={styles.listItem}>Engaging in abusive, threatening, or illegal conduct</li>
                <li style={styles.listItem}>Prolonged account inactivity or non-renewal of insurance policies</li>
            </ul>

            <h3 style={styles.sectionTitle}>4. Claim Submission and Processing</h3>

            <h4 style={styles.subsectionTitle}>4.1 Claim Submission Requirements</h4>
            <p style={styles.contentText}>
                When submitting a claim through ClaimWise, you agree to:
            </p>
            <ul style={styles.contentText}>
                <li style={styles.listItem}>Provide complete, accurate, and truthful information about the treatment, hospitalization, and expenses</li>
                <li style={styles.listItem}>Upload genuine, unaltered medical documents, including hospital bills, discharge summaries, and prescriptions</li>
                <li style={styles.listItem}>Submit claims within the timeframe specified in your insurance policy (typically 30-90 days from discharge)</li>
                <li style={styles.listItem}>Cooperate with any additional verification or documentation requests from ClaimWise or insurance providers</li>
            </ul>

            <h4 style={styles.subsectionTitle}>4.2 Document Upload Standards</h4>
            <p style={styles.contentText}>
                All documents uploaded to ClaimWise must:
            </p>
            <ul style={styles.contentText}>
                <li style={styles.listItem}>Be in acceptable file formats (PDF, JPEG, PNG) and within size limits (maximum 10MB per file)</li>
                <li style={styles.listItem}>Be legible, complete, and contain all required information (hospital letterhead, stamps, signatures)</li>
                <li style={styles.listItem}>Not contain viruses, malware, or malicious code</li>
                <li style={styles.listItem}>Comply with applicable privacy laws and not include unnecessary personal information of third parties</li>
            </ul>

            <h4 style={styles.subsectionTitle}>4.3 Claim Evaluation and Decision</h4>
            <p style={styles.contentText}>
                ClaimWise uses an automated Rule Engine to evaluate claims based on policy terms, coverage limits, exclusions, 
                and waiting periods. You acknowledge that:
            </p>
            <ul style={styles.contentText}>
                <li style={styles.listItem}>Claim approval or rejection is subject to policy terms and conditions set by your insurance provider</li>
                <li style={styles.listItem}>Claims may be subject to medical review, investigation, or additional verification</li>
                <li style={styles.listItem}>Processing timelines may vary based on claim complexity, amount, and documentation completeness</li>
                <li style={styles.listItem}>ClaimWise acts as a processing platform and does not make final underwriting decisions</li>
            </ul>

            <h3 style={styles.sectionTitle}>5. Prohibited Conduct and Activities</h3>
            <p style={styles.contentText}>
                You agree not to engage in any of the following prohibited activities:
            </p>
            <ul style={styles.contentText}>
                <li style={styles.listItem}><strong>Fraudulent Claims:</strong> Submitting false, exaggerated, or duplicate claims for financial gain</li>
                <li style={styles.listItem}><strong>Document Forgery:</strong> Uploading altered, fabricated, or counterfeit medical documents</li>
                <li style={styles.listItem}><strong>Identity Theft:</strong> Impersonating another person or using someone else's policy information</li>
                <li style={styles.listItem}><strong>System Abuse:</strong> Attempting to hack, disrupt, or compromise the security of the Platform</li>
                <li style={styles.listItem}><strong>Data Scraping:</strong> Using automated tools to extract data from ClaimWise without authorization</li>
                <li style={styles.listItem}><strong>Unlawful Activity:</strong> Using the Platform for any illegal purpose or in violation of applicable laws</li>
                <li style={styles.listItem}><strong>Harassment:</strong> Engaging in abusive, threatening, or offensive behavior toward ClaimWise staff or other users</li>
            </ul>
            <p style={styles.contentText}>
                Violation of these prohibitions may result in account termination, legal action, and reporting to law 
                enforcement and regulatory authorities.
            </p>

            <h3 style={styles.sectionTitle}>6. Intellectual Property Rights</h3>

            <h4 style={styles.subsectionTitle}>6.1 ClaimWise Intellectual Property</h4>
            <p style={styles.contentText}>
                All content, features, functionality, and technology of the ClaimWise Platform, including but not limited to:
            </p>
            <ul style={styles.contentText}>
                <li style={styles.listItem}>Software code, algorithms, and rule engines</li>
                <li style={styles.listItem}>User interface design, graphics, logos, and branding</li>
                <li style={styles.listItem}>Text, images, videos, and other multimedia content</li>
                <li style={styles.listItem}>Databases, data structures, and analytics models</li>
            </ul>
            <p style={styles.contentText}>
                ...are the exclusive property of ClaimWise or its licensors and are protected by copyright, trademark, patent, 
                and other intellectual property laws. You are granted a limited, non-exclusive, non-transferable license to 
                access and use the Platform solely for your personal, non-commercial purposes.
            </p>

            <h4 style={styles.subsectionTitle}>6.2 User-Generated Content</h4>
            <p style={styles.contentText}>
                By uploading documents, submitting claims, or providing any content to ClaimWise, you grant us a worldwide, 
                royalty-free, non-exclusive license to use, store, process, and transmit such content solely for the purposes 
                of providing our services, complying with legal obligations, and improving our Platform.
            </p>

            <h3 style={styles.sectionTitle}>7. Privacy and Data Protection</h3>
            <p style={styles.contentText}>
                Your use of ClaimWise is governed by our Privacy Policy, which explains how we collect, use, store, and 
                protect your personal and medical information. By using the Platform, you consent to our data practices as 
                described in the Privacy Policy. We are committed to complying with IRDAI guidelines, HIPAA standards, and 
                applicable data protection laws.
            </p>

            <h3 style={styles.sectionTitle}>8. Disclaimers and Limitations of Liability</h3>

            <h4 style={styles.subsectionTitle}>8.1 Platform Availability</h4>
            <p style={styles.contentText}>
                ClaimWise strives to provide reliable and uninterrupted service, but we do not guarantee that the Platform 
                will be available at all times. The Platform may be subject to downtime for maintenance, upgrades, or 
                unforeseen technical issues. We are not liable for any loss or inconvenience resulting from service interruptions.
            </p>

            <h4 style={styles.subsectionTitle}>8.2 No Warranty</h4>
            <p style={styles.contentText}>
                The platform is provided on an "as is" and "as available" basis without warranties of any kind, 
                express or implied. ClaimWise disclaims all warranties, including but not limited to merchantability, 
                fitness for a particular purpose, and non-infringement.
            </p>

            <h4 style={styles.subsectionTitle}>8.3 Limitation of Liability</h4>
            <p style={styles.contentText}>
                To the maximum extent permitted by law, ClaimWise shall not be liable for any indirect, incidental, 
                special, consequential, or punitive damages arising out of or related to your use of the platform. 
                This includes, but is not limited to, claim rejection, delayed payouts, data loss, or security breaches.
            </p>

            <h3 style={styles.sectionTitle}>9. Indemnification</h3>
            <p style={styles.contentText}>
                You agree to indemnify, defend, and hold harmless ClaimWise, its affiliates, officers, employees, agents, and 
                partners from and against any claims, liabilities, damages, losses, costs, and expenses (including reasonable 
                attorney fees) arising out of or related to:
            </p>
            <ul style={styles.contentText}>
                <li style={styles.listItem}>Your violation of these Terms of Use</li>
                <li style={styles.listItem}>Your submission of fraudulent or false claims</li>
                <li style={styles.listItem}>Your violation of any third-party rights, including intellectual property or privacy rights</li>
                <li style={styles.listItem}>Your misuse of the Platform or engagement in prohibited conduct</li>
            </ul>

            <h3 style={styles.sectionTitle}>10. Third-Party Services and Links</h3>
            <p style={styles.contentText}>
                ClaimWise may integrate with or provide links to third-party services, including hospital portals, payment 
                gateways, and insurance provider systems. We are not responsible for the availability, accuracy, or content of 
                these third-party services. Your use of third-party services is subject to their respective terms and privacy 
                policies. We encourage you to review those policies before providing any information.
            </p>

            <h3 style={styles.sectionTitle}>11. Governing Law and Dispute Resolution</h3>

            <h4 style={styles.subsectionTitle}>11.1 Governing Law</h4>
            <p style={styles.contentText}>
                These Terms of Use shall be governed by and construed in accordance with the laws of India, without regard to 
                conflict of law principles. Any disputes arising out of or related to these Terms or the Platform shall be 
                subject to the exclusive jurisdiction of the courts located in Mumbai, India.
            </p>

            <h4 style={styles.subsectionTitle}>11.2 Dispute Resolution</h4>
            <p style={styles.contentText}>
                In the event of a dispute, you agree to first attempt to resolve the matter informally by contacting ClaimWise 
                support at <strong>support@claimwise.com</strong>. If the dispute cannot be resolved within 30 days, either 
                party may pursue formal legal remedies, including arbitration or litigation as permitted by law.
            </p>

            <h3 style={styles.sectionTitle}>12. Modifications to Terms</h3>
            <p style={styles.contentText}>
                ClaimWise reserves the right to modify, update, or revise these Terms of Use at any time. We will notify you 
                of significant changes via email or prominent notice on the Platform. Your continued use of the Platform after 
                such changes constitutes your acceptance of the updated Terms. If you do not agree with the modified Terms, 
                you must discontinue use of the Platform.
            </p>

            <h3 style={styles.sectionTitle}>13. Severability</h3>
            <p style={styles.contentText}>
                If any provision of these Terms is found to be invalid, illegal, or unenforceable, the remaining provisions 
                shall continue in full force and effect. The invalid provision shall be modified to the extent necessary to 
                make it valid and enforceable while preserving its intent.
            </p>

            <h3 style={styles.sectionTitle}>14. Entire Agreement</h3>
            <p style={styles.contentText}>
                These Terms of Use, together with our Privacy Policy and any additional guidelines or policies referenced 
                herein, constitute the entire agreement between you and ClaimWise regarding your use of the Platform and 
                supersede all prior agreements, understandings, and communications, whether written or oral.
            </p>

            <h3 style={styles.sectionTitle}>15. Contact Information</h3>
            <p style={styles.contentText}>
                If you have questions, concerns, or feedback regarding these Terms of Use, please contact us:
            </p>
            {/* Box Model Model Styling */}
            <div style={styles.descriptionBox}>
                <p className="mb-2"><strong>ClaimWise Legal Department</strong></p>
                <p className="mb-2">Email: legal@claimwise.com</p>
                <p className="mb-2">Support: support@claimwise.com</p>
                <p className="mb-2">Phone: +91-90000-00000</p>
                <p className="mb-0">Address: ClaimWise Corporate Office, Insurance Plaza, Mumbai, India</p>
                <p className="mb-0">Business Hours: Monday - Saturday, 9:00 AM - 6:00 PM IST</p>
            </div>

            {/* Highlight bar with required spacing */}
            <div style={styles.highlightBar}>
                <p className="mb-0 fw-bold text-dark">
                    Last Updated: January 8, 2026 | Version 1.0
                </p>
            </div>

            {/* Acknowledgment box with spacing */}
            <div style={{ ...styles.descriptionBox, backgroundColor: '#d1ecf1', borderLeftColor: '#0dcaf0' }}>
                <p className="mb-2 fw-bold text-dark">Acknowledgment</p>
                <p className="mb-0" style={styles.contentText}>
                    By using ClaimWise, you acknowledge that you have read, understood, and agree to be bound by these Terms of Use. If you have any questions or do not agree with these terms, please contact us or discontinue use of the Platform.
                </p>
            </div>
        </div>
    );

    return (
        <div style={styles.container}>
            {/* Header Section */}
            <div style={styles.header}>
                <Container>
                    <Button 
                        variant="outline-light" 
                        style={styles.backButton}
                        className="mb-4 d-flex align-items-center"
                        onClick={handleBackNavigation}
                    >
                        <ArrowLeft className="me-2" /> Back to Dashboard
                    </Button>
                    <h1 className="display-3 fw-bolder mb-3 letter-spacing-tight">
                        LEGAL INFORMATION
                    </h1>
                    <p className="lead opacity-75 fw-medium mb-0" style={{ maxWidth: '600px' }}>
                        Understanding your rights and responsibilities when using ClaimWise
                    </p>
                </Container>
            </div>

            <Container className="mb-4">
                {/* Navigation Buttons Aligned In-Between Header and Card */}
                <div style={styles.navContainer} className="d-flex justify-content-center gap-4">
                    <Button
                        variant={activeSection === 'privacy' ? 'primary' : 'light'}
                        style={styles.navButton}
                        onClick={() => handleNavigation('privacy')}
                    >
                        Privacy Policy
                    </Button>
                    <Button
                        variant={activeSection === 'terms' ? 'primary' : 'light'}
                        style={styles.navButton}
                        onClick={() => handleNavigation('terms')}
                    >
                        Terms of Use
                    </Button>
                </div>
            </Container>    
                {/* Content Card with Elevation */}
                <Container className="mb-5">
                <Card style={styles.contentCard} className="border-0 shadow-lg">
                    {activeSection === 'privacy' ? <PrivacyPolicyContent /> : <TermsOfUseContent />}
                    
                    <div className="mt-5 pt-5 border-top text-center">
                        <p className="text-muted small mb-0 text-uppercase letter-spacing-1">
                            © 2026 ClaimWise Analytics • Version 1.0 • Confidential 
                        </p>
                    </div>
                </Card>
            </Container>
        </div>
    );
};

export default LegalInformation;