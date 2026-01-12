import React, { useMemo, useState, useEffect } from "react";
import { Row, Col, Form, Button, Spinner, Alert, Card, Table } from "react-bootstrap";
import { FaShieldAlt, FaDownload, FaFileDownload, FaEye } from "react-icons/fa";
import FraudPDFService from './FraudPDFService';

export default function FraudAlert() {
    const [allClaims, setAllClaims] = useState([]);
    const [allUsers, setAllUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selected, setSelected] = useState(null);
    const [sortBy, setSortBy] = useState('risk');
    const [statusFilter, setStatusFilter] = useState('all');

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const [claimsRes, usersRes] = await Promise.all([
                    fetch('http://localhost:5000/allClaims'),
                    fetch('http://localhost:5000/users')
                ]);
                const claimsData = await claimsRes.json();
                const usersData = await usersRes.json();
                setAllClaims(claimsData);
                setAllUsers(usersData);
                setLoading(false);
            } catch (err) {
                console.error('Error fetching fraud alerts:', err);
                setError('Failed to load fraud alerts');
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(amount);
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getRiskLevel = (claim) => {
        const amount = claim.billing?.claimedAmount || 0;
        if (amount > 200000 || claim.status === 'Pending') return 'High';
        if (amount > 100000) return 'Medium';
        return 'Low';
    };

    const getRiskBadge = (risk) => {
        const colors = {
            'High': '#d32f2f',
            'Medium': '#f57c00',
            'Low': '#666'
        };
        return (
            <span 
                style={{
                    backgroundColor: colors[risk] || '#666',
                    color: '#fff',
                    padding: '4px 12px',
                    borderRadius: '4px',
                    fontSize: '0.75rem',
                    fontWeight: '600',
                    display: 'inline-block',
                    minWidth: '80px',
                    textAlign: 'center'
                }}
            >
                {risk.toUpperCase()}
            </span>
        );
    };

    // Transform claims into alert format (always run this, even during loading)
    const claimsReport = useMemo(() => {
        return allClaims.map(claim => ({
            ClaimID: claim.claimId,
            PatientName: claim.patientName,
            Hospital: claim.hospitalDetails?.name || 'N/A',
            Risk: getRiskLevel(claim),
            Type: claim.treatmentDetails?.treatmentType || 'General',
            Diagnosis: claim.treatmentDetails?.diagnosis || 'N/A',
            Amount: claim.billing?.claimedAmount || 0,
            Status: claim.status,
            AdmissionDate: claim.hospitalDetails?.admissionDate,
            DischargeDate: claim.hospitalDetails?.dischargeDate,
            PolicyNumber: claim.policyNumber
        }));
    }, [allClaims]);

    // Apply filters and sorting
    const sortedAndFilteredClaims = useMemo(() => {
        let filtered = claimsReport;

        if (statusFilter !== 'all') {
            filtered = filtered.filter(c => c.Status.toLowerCase() === statusFilter.toLowerCase());
        }

        return [...filtered].sort((a, b) => {
            const riskOrder = { High: 0, Medium: 1, Low: 2 };

            switch (sortBy) {
                case 'risk':
                    return (riskOrder[a.Risk] || 99) - (riskOrder[b.Risk] || 99);
                case 'amount':
                    return b.Amount - a.Amount;
                case 'date':
                    return new Date(b.AdmissionDate) - new Date(a.AdmissionDate);
                default:
                    return 0;
            }
        });
    }, [claimsReport, sortBy, statusFilter]);

    // Calculate stats
    const stats = useMemo(() => {
        const totalFlagged = claimsReport.length;
        const highRiskAlerts = claimsReport.filter((c) => c.Risk === "High").length;
        const pendingClaims = claimsReport.filter((c) => c.Status === "Pending").length;
        const totalAmount = claimsReport.reduce((s, c) => s + (c.Amount || 0), 0);
        return {
            totalFlagged,
            highRiskAlerts,
            pendingClaims,
            totalAmount,
        };
    }, [claimsReport]);

    if (loading) {
        return (
            <div className="container py-5 text-center">
                <Spinner animation="border" variant="primary" />
                <p className="mt-3" style={{ color: '#666' }}>Loading fraud alerts...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="container py-5">
                <Alert variant="danger" style={{ border: '1px solid #f5c2c7', borderRadius: '8px' }}>
                    <Alert.Heading>Error</Alert.Heading>
                    <p>{error}</p>
                </Alert>
            </div>
        );
    }

    function handleInvestigate(claim) {
        setSelected(claim);
    }

    function closeModal() {
        setSelected(null);
    }

    function handleGenerateReport() {
        const csvContent = [
            ['Claim ID', 'Patient Name', 'Hospital', 'Risk Level', 'Treatment Type', 'Amount (INR)', 'Status', 'Admission Date'],
            ...sortedAndFilteredClaims.map(c => [
                c.ClaimID,
                c.PatientName,
                c.Hospital,
                c.Risk,
                c.Type,
                c.Amount,
                c.Status,
                formatDate(c.AdmissionDate)
            ])
        ].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');

        const link = document.createElement('a');
        link.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csvContent);
        link.download = `fraud-alerts-${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
    }

    return (
        <div className="container py-4" style={{ maxWidth: '1400px' }}>
            {/* Header */}
            <div className="mb-4">
                <h2 className="mb-0" style={{ color: '#111827', fontWeight: '700', fontSize: '1.5rem' }}>
                    Fraud Alerts & Investigation
                </h2>
                <p style={{ color: '#6b7280', fontSize: '0.85rem', marginTop: '4px' }}>
                    Comprehensive claims analytics and insights
                </p>
            </div>

            {/* Stats */}
            <Row className="mb-4 g-3">
                <Col md={3}>
                    <Card style={{ border: '1px solid #e0e0e0', borderRadius: '8px' }}>
                        <Card.Body className="text-center p-4">
                            <div style={{ fontSize: '0.8rem', color: '#666', textTransform: 'uppercase', marginBottom: '8px', fontWeight: '600' }}>
                                Total Claims
                            </div>
                            <h3 style={{ fontWeight: '600', color: '#1976d2', margin: 0 }}>{stats.totalFlagged}</h3>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card style={{ border: '1px solid #e0e0e0', borderRadius: '8px' }}>
                        <Card.Body className="text-center p-4">
                            <div style={{ fontSize: '0.8rem', color: '#666', textTransform: 'uppercase', marginBottom: '8px', fontWeight: '600' }}>
                                High Risk
                            </div>
                            <h3 style={{ fontWeight: '600', color: '#d32f2f', margin: 0 }}>{stats.highRiskAlerts}</h3>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card style={{ border: '1px solid #e0e0e0', borderRadius: '8px' }}>
                        <Card.Body className="text-center p-4">
                            <div style={{ fontSize: '0.8rem', color: '#666', textTransform: 'uppercase', marginBottom: '8px', fontWeight: '600' }}>
                                Pending Review
                            </div>
                            <h3 style={{ fontWeight: '600', color: '#f57c00', margin: 0 }}>{stats.pendingClaims}</h3>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card style={{ border: '1px solid #e0e0e0', borderRadius: '8px' }}>
                        <Card.Body className="text-center p-4">
                            <div style={{ fontSize: '0.8rem', color: '#666', textTransform: 'uppercase', marginBottom: '8px', fontWeight: '600' }}>
                                Total Amount
                            </div>
                            <h3 style={{ fontWeight: '600', color: '#2e7d32', margin: 0, fontSize: '1.5rem' }}>{formatCurrency(stats.totalAmount)}</h3>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            <Card style={{ border: '1px solid #e0e0e0', borderRadius: '8px' }}>
                <Card.Body className="p-4">
                    {/* Filters */}
                    <Row className="mb-4 g-3">
                        <Col md={3}>
                            <Form.Label style={{ fontSize: '0.85rem', fontWeight: '600', color: '#1a1a1a', marginBottom: '8px' }}>
                                Sort By
                            </Form.Label>
                            <Form.Select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                style={{ border: '1px solid #e0e0e0', borderRadius: '8px', fontSize: '0.9rem' }}
                            >
                                <option value="risk">Risk Level</option>
                                <option value="amount">Highest Amount</option>
                                <option value="date">Latest First</option>
                            </Form.Select>
                        </Col>
                        <Col md={3}>
                            <Form.Label style={{ fontSize: '0.85rem', fontWeight: '600', color: '#1a1a1a', marginBottom: '8px' }}>
                                Filter Status
                            </Form.Label>
                            <Form.Select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                style={{ border: '1px solid #e0e0e0', borderRadius: '8px', fontSize: '0.9rem' }}
                            >
                                <option value="all">All Claims</option>
                                <option value="success">Success</option>
                                <option value="pending">Pending</option>
                                <option value="rejected">Rejected</option>
                            </Form.Select>
                        </Col>
                        <Col md={6} className="d-flex align-items-end">
                            <Button
                                onClick={handleGenerateReport}
                                style={{
                                    backgroundColor: '#fff',
                                    color: '#1976d2',
                                    border: '1px solid #1976d2',
                                    borderRadius: '8px',
                                    fontWeight: '600',
                                    padding: '8px 20px'
                                }}
                            >
                                <FaDownload className="me-2" />
                                Export Report
                            </Button>
                        </Col>
                    </Row>

                    {/* Alerts Table */}
                    <Table hover responsive style={{ marginBottom: 0 }}>
                        <thead style={{ borderBottom: '2px solid #e0e0e0' }}>
                            <tr>
                                <th style={{ fontWeight: '600', fontSize: '0.85rem', color: '#666', padding: '12px' }}>Claim ID</th>
                                <th style={{ fontWeight: '600', fontSize: '0.85rem', color: '#666', padding: '12px' }}>Patient</th>
                                <th style={{ fontWeight: '600', fontSize: '0.85rem', color: '#666', padding: '12px' }}>Hospital</th>
                                <th style={{ fontWeight: '600', fontSize: '0.85rem', color: '#666', padding: '12px', textAlign: 'center' }}>Risk</th>
                                <th style={{ fontWeight: '600', fontSize: '0.85rem', color: '#666', padding: '12px' }}>Type</th>
                                <th style={{ fontWeight: '600', fontSize: '0.85rem', color: '#666', padding: '12px' }}>Amount</th>
                                <th style={{ fontWeight: '600', fontSize: '0.85rem', color: '#666', padding: '12px', textAlign: 'center' }}>Status</th>
                                <th style={{ fontWeight: '600', fontSize: '0.85rem', color: '#666', padding: '12px', textAlign: 'center' }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sortedAndFilteredClaims.length > 0 ? sortedAndFilteredClaims.map((c) => (
                                <tr key={c.ClaimID} style={{ borderBottom: '1px solid #f0f0f0' }}>
                                    <td style={{ fontWeight: '600', fontSize: '0.9rem', color: '#1a1a1a', padding: '12px' }}>
                                        {c.ClaimID}
                                    </td>
                                    <td style={{ fontSize: '0.9rem', color: '#1a1a1a', padding: '12px' }}>
                                        {c.PatientName}
                                    </td>
                                    <td style={{ fontSize: '0.9rem', color: '#666', padding: '12px' }}>
                                        {c.Hospital}
                                    </td>
                                    <td style={{ padding: '12px', textAlign: 'center' }}>
                                        {getRiskBadge(c.Risk)}
                                    </td>
                                    <td style={{ fontSize: '0.9rem', color: '#666', padding: '12px' }}>
                                        {c.Type}
                                    </td>
                                    <td style={{ fontWeight: '600', fontSize: '0.9rem', color: '#1a1a1a', padding: '12px' }}>
                                        {formatCurrency(c.Amount)}
                                    </td>
                                    <td style={{ fontSize: '0.85rem', color: '#666', padding: '12px', textAlign: 'center' }}>
                                        {c.Status}
                                    </td>
                                    <td style={{ padding: '12px', textAlign: 'center' }}>
                                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                                            <Button
                                                onClick={() => handleInvestigate(c)}
                                                size="sm"
                                                style={{
                                                    backgroundColor: '#fff',
                                                    color: '#1976d2',
                                                    border: '1px solid #1976d2',
                                                    borderRadius: '6px',
                                                    fontWeight: '600',
                                                    padding: '4px 12px'
                                                }}
                                            >
                                                <FaEye className="me-1" />
                                                View
                                            </Button>
                                            <FraudPDFService record={{
                                                ClaimID: c.ClaimID,
                                                PayoutID: c.PolicyNumber,
                                                Amount: c.Amount,
                                                RiskLevel: c.Risk,
                                                Action: c.Status,
                                                ActionBy: 'System',
                                                Timestamp: formatDate(c.AdmissionDate),
                                                Comments: `Patient: ${c.PatientName}, Hospital: ${c.Hospital}, Diagnosis: ${c.Diagnosis}`,
                                                ComplianceStatus: c.Status === 'Success' ? 'Passed' : c.Status === 'Pending' ? 'Under Review' : 'Failed'
                                            }}>
                                                <Button
                                                    size="sm"
                                                    style={{
                                                        backgroundColor: '#fff',
                                                        color: '#2e7d32',
                                                        border: '1px solid #2e7d32',
                                                        borderRadius: '6px',
                                                        fontWeight: '600',
                                                        padding: '4px 12px'
                                                    }}
                                                >
                                                    <FaFileDownload className="me-1" />
                                                    PDF
                                                </Button>
                                            </FraudPDFService>
                                        </div>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={8} style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
                                        No claims found
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </Table>
                </Card.Body>
            </Card>

            {/* Modal */}
            {selected && (
                <div 
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: 'rgba(0,0,0,0.5)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 1050
                    }}
                    onClick={closeModal}
                >
                    <Card 
                        onClick={(e) => e.stopPropagation()}
                        style={{
                            maxWidth: '600px',
                            width: '90%',
                            maxHeight: '80vh',
                            overflowY: 'auto',
                            border: '1px solid #e0e0e0',
                            borderRadius: '8px'
                        }}
                    >
                        <Card.Header style={{ backgroundColor: '#fff', borderBottom: '1px solid #e0e0e0', padding: '20px' }}>
                            <div className="d-flex justify-content-between align-items-center">
                                <h5 style={{ margin: 0, fontWeight: '600', color: '#1a1a1a' }}>
                                    Claim Details
                                </h5>
                                <button 
                                    onClick={closeModal}
                                    style={{
                                        background: 'none',
                                        border: 'none',
                                        fontSize: '1.5rem',
                                        cursor: 'pointer',
                                        color: '#666'
                                    }}
                                >
                                    ×
                                </button>
                            </div>
                        </Card.Header>
                        <Card.Body style={{ padding: '20px' }}>
                            <Row className="g-3">
                                <Col md={6}>
                                    <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '4px' }}>Claim ID</div>
                                    <div style={{ fontWeight: '600', color: '#1a1a1a' }}>{selected.ClaimID}</div>
                                </Col>
                                <Col md={6}>
                                    <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '4px' }}>Risk Level</div>
                                    <div>{getRiskBadge(selected.Risk)}</div>
                                </Col>
                                <Col md={6}>
                                    <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '4px' }}>Patient Name</div>
                                    <div style={{ fontWeight: '600', color: '#1a1a1a' }}>{selected.PatientName}</div>
                                </Col>
                                <Col md={6}>
                                    <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '4px' }}>Hospital</div>
                                    <div style={{ fontWeight: '600', color: '#1a1a1a' }}>{selected.Hospital}</div>
                                </Col>
                                <Col md={6}>
                                    <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '4px' }}>Treatment Type</div>
                                    <div style={{ fontWeight: '600', color: '#1a1a1a' }}>{selected.Type}</div>
                                </Col>
                                <Col md={6}>
                                    <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '4px' }}>Amount</div>
                                    <div style={{ fontWeight: '600', color: '#2e7d32' }}>{formatCurrency(selected.Amount)}</div>
                                </Col>
                                <Col md={12}>
                                    <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '4px' }}>Diagnosis</div>
                                    <div style={{ fontWeight: '600', color: '#1a1a1a' }}>{selected.Diagnosis}</div>
                                </Col>
                                <Col md={6}>
                                    <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '4px' }}>Admission Date</div>
                                    <div style={{ fontWeight: '600', color: '#1a1a1a' }}>{formatDate(selected.AdmissionDate)}</div>
                                </Col>
                                <Col md={6}>
                                    <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '4px' }}>Status</div>
                                    <div style={{ fontWeight: '600', color: '#1a1a1a' }}>{selected.Status}</div>
                                </Col>
                            </Row>
                        </Card.Body>
                    </Card>
                </div>
            )}
        </div>
    );
}