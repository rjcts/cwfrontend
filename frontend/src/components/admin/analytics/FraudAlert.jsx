import React, { useMemo, useState, useEffect } from "react";
import { Row, Col, Form, Button, Spinner, Alert, Card, Table } from "react-bootstrap";
import { FaShieldAlt, FaDownload, FaFileDownload, FaEye } from "react-icons/fa";
import FraudPDFService from './FraudPDFService';

export default function FraudAlert() {
    const [allFrauds, setAllFrauds] = useState([]);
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
                const [fraudsRes, usersRes] = await Promise.all([
                    fetch('http://localhost:5000/allFrauds'),
                    fetch('http://localhost:5000/users')
                ]);
                const fraudsData = await fraudsRes.json();
                const usersData = await usersRes.json();
                setAllFrauds(fraudsData);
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

    const getRiskLevel = (fraud) => {
        return fraud.fraudInfo?.riskLevel || 'Low';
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
                    minWidth: '90px',
                    textAlign: 'center'
                }}
            >
                {risk.toUpperCase()}
            </span>
        );
    };

    // Transform frauds into report format
    const fraudsReport = useMemo(() => {
        return allFrauds.map(fraud => ({
            FraudID: fraud.fraudId,
            ClaimID: fraud.claimId,
            PolicyholderName: fraud.policyholderName,
            PolicyholderID: fraud.policyholderId,
            PolicyNumber: fraud.policyNumber,
            Risk: getRiskLevel(fraud),
            FraudType: fraud.fraudInfo?.fraudType || 'N/A',
            Observations: fraud.fraudInfo?.observations || 'No observations',
            Status: fraud.status,
            InvestigationStatus: fraud.investigationStatus,
            CreatedAt: fraud.createdAt,
            LastUpdated: fraud.lastUpdated
        }));
    }, [allFrauds]);

    // Apply filters and sorting
    const sortedAndFilteredFrauds = useMemo(() => {
        let filtered = fraudsReport;

        if (statusFilter !== 'all') {
            filtered = filtered.filter(f => f.Status.toLowerCase().includes(statusFilter.toLowerCase()));
        }

        return [...filtered].sort((a, b) => {
            const riskOrder = { High: 0, Medium: 1, Low: 2 };

            switch (sortBy) {
                case 'risk':
                    return (riskOrder[a.Risk] || 99) - (riskOrder[b.Risk] || 99);
                case 'date':
                    return new Date(b.CreatedAt) - new Date(a.CreatedAt);
                case 'type':
                    return (a.FraudType || '').localeCompare(b.FraudType || '');
                default:
                    return 0;
            }
        });
    }, [fraudsReport, sortBy, statusFilter]);

    // Calculate stats
    const stats = useMemo(() => {
        const totalCases = fraudsReport.length;
        const highRisk = fraudsReport.filter((f) => f.Risk === "High").length;
        const mediumRisk = fraudsReport.filter((f) => f.Risk === "Medium").length;
        const underInvestigation = fraudsReport.filter((f) => f.Status === "Under Investigation").length;
        return {
            totalCases,
            highRisk,
            mediumRisk,
            underInvestigation,
        };
    }, [fraudsReport]);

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
            ['Fraud ID', 'Claim ID', 'Policyholder', 'Policy Number', 'Risk Level', 'Fraud Type', 'Status', 'Flagged Date'],
            ...sortedAndFilteredFrauds.map(f => [
                f.FraudID,
                f.ClaimID,
                f.PolicyholderName,
                f.PolicyNumber,
                f.Risk,
                f.FraudType,
                f.Status,
                formatDate(f.CreatedAt)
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
                    Fraud Alerts
                </h2>
                <p style={{ color: '#6b7280', fontSize: '0.85rem', marginTop: '4px' }}>
                    Real-time monitoring and analysis of flagged fraudulent activities
                </p>
            </div>

            {/* Stats */}
            <Row className="mb-4 g-3">
                <Col md={3}>
                    <Card style={{ border: '1px solid #e0e0e0', borderRadius: '8px' }}>
                        <Card.Body className="text-center p-4">
                            <div style={{ fontSize: '0.8rem', color: '#666', textTransform: 'uppercase', marginBottom: '8px', fontWeight: '600' }}>
                                Total Cases
                            </div>
                            <h3 style={{ fontWeight: '600', color: '#1976d2', margin: 0 }}>{stats.totalCases}</h3>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card style={{ border: '1px solid #e0e0e0', borderRadius: '8px' }}>
                        <Card.Body className="text-center p-4">
                            <div style={{ fontSize: '0.8rem', color: '#666', textTransform: 'uppercase', marginBottom: '8px', fontWeight: '600' }}>
                                High Risk
                            </div>
                            <h3 style={{ fontWeight: '600', color: '#d32f2f', margin: 0 }}>{stats.highRisk}</h3>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card style={{ border: '1px solid #e0e0e0', borderRadius: '8px' }}>
                        <Card.Body className="text-center p-4">
                            <div style={{ fontSize: '0.8rem', color: '#666', textTransform: 'uppercase', marginBottom: '8px', fontWeight: '600' }}>
                                Medium Risk
                            </div>
                            <h3 style={{ fontWeight: '600', color: '#f57c00', margin: 0 }}>{stats.mediumRisk}</h3>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card style={{ border: '1px solid #e0e0e0', borderRadius: '8px' }}>
                        <Card.Body className="text-center p-4">
                            <div style={{ fontSize: '0.8rem', color: '#666', textTransform: 'uppercase', marginBottom: '8px', fontWeight: '600' }}>
                                Under Investigation
                            </div>
                            <h3 style={{ fontWeight: '600', color: '#1976d2', margin: 0 }}>{stats.underInvestigation}</h3>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            <Card style={{ border: '1px solid #e0e0e0', borderRadius: '8px' }}>
                <Card.Body className="p-4">
                    {/* Filters */}
                    <Row className="mb-4 g-3">
                        <Col md={3}>
                            <Form.Select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                style={{ border: '1px solid #e0e0e0', borderRadius: '8px' }}
                            >
                                <option value="risk">Risk Level</option>
                                <option value="date">Latest First</option>
                                <option value="type">Fraud Type</option>
                            </Form.Select>
                        </Col>
                        <Col md={3}>
                            <Form.Select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                style={{ border: '1px solid #e0e0e0', borderRadius: '8px' }}
                            >
                                <option value="all">All Status</option>
                                <option value="investigation">Under Investigation</option>
                                <option value="confirmed">Confirmed Fraud</option>
                                <option value="cleared">Cleared</option>
                            </Form.Select>
                        </Col>
                        <Col md={6} className="text-end">
                            <Button
                                onClick={handleGenerateReport}
                                style={{
                                    backgroundColor: '#fff',
                                    color: '#1976d2',
                                    border: '1px solid #1976d2',
                                    borderRadius: '8px',
                                    fontWeight: '600'
                                }}
                            >
                                <FaDownload className="me-2" />
                                Export
                            </Button>
                        </Col>
                    </Row>

                    {/* Alerts Table */}
                    <Table hover responsive style={{ marginBottom: 0 }}>
                        <thead style={{ borderBottom: '2px solid #e0e0e0' }}>
                            <tr>
                                <th style={{ fontWeight: '600', fontSize: '0.85rem', color: '#666', padding: '12px' }}>Fraud ID</th>
                                <th style={{ fontWeight: '600', fontSize: '0.85rem', color: '#666', padding: '12px' }}>Claim ID</th>
                                <th style={{ fontWeight: '600', fontSize: '0.85rem', color: '#666', padding: '12px' }}>Policyholder</th>
                                <th style={{ fontWeight: '600', fontSize: '0.85rem', color: '#666', padding: '12px', textAlign: 'center' }}>Risk</th>
                                <th style={{ fontWeight: '600', fontSize: '0.85rem', color: '#666', padding: '12px' }}>Fraud Type</th>
                                <th style={{ fontWeight: '600', fontSize: '0.85rem', color: '#666', padding: '12px', textAlign: 'center' }}>Status</th>
                                <th style={{ fontWeight: '600', fontSize: '0.85rem', color: '#666', padding: '12px', textAlign: 'center' }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sortedAndFilteredFrauds.length > 0 ? sortedAndFilteredFrauds.map((f, index) => (
                                <tr key={f.FraudID} style={{ borderBottom: '1px solid #f0f0f0' }}>
                                    <td style={{ fontWeight: '600', fontSize: '0.9rem', color: '#1a1a1a', padding: '12px' }}>
                                        {f.FraudID}
                                    </td>
                                    <td style={{ fontSize: '0.9rem', color: '#1a1a1a', padding: '12px' }}>
                                        {f.ClaimID}
                                    </td>
                                    <td style={{ fontSize: '0.9rem', color: '#1a1a1a', padding: '12px' }}>
                                        <div style={{ fontWeight: '600' }}>{f.PolicyholderName}</div>
                                        <div style={{ fontSize: '0.75rem', color: '#666' }}>
                                            {f.PolicyNumber}
                                        </div>
                                    </td>
                                    <td style={{ padding: '12px', textAlign: 'center' }}>
                                        {getRiskBadge(f.Risk)}
                                    </td>
                                    <td style={{ fontSize: '0.9rem', color: '#666', padding: '12px' }}>
                                        <div>{f.FraudType}</div>
                                        <div style={{ fontSize: '0.75rem', color: '#999' }}>
                                            {formatDate(f.CreatedAt)}
                                        </div>
                                    </td>
                                    <td style={{ fontSize: '0.85rem', color: '#666', padding: '12px', textAlign: 'center' }}>
                                        <span style={{
                                            backgroundColor: f.Status === 'Under Investigation' ? '#fff3cd' : '#d1ecf1',
                                            color: f.Status === 'Under Investigation' ? '#856404' : '#0c5460',
                                            padding: '4px 12px',
                                            borderRadius: '4px',
                                            fontSize: '0.75rem',
                                            fontWeight: '600'
                                        }}>
                                            {f.Status}
                                        </span>
                                    </td>
                                    <td style={{ padding: '12px', textAlign: 'center' }}>
                                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                                            <Button
                                                onClick={() => handleInvestigate(f)}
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
                                                ClaimID: f.ClaimID,
                                                PayoutID: f.PolicyNumber,
                                                Amount: 0,
                                                RiskLevel: f.Risk,
                                                Action: f.Status,
                                                ActionBy: 'Admin',
                                                Timestamp: formatDate(f.CreatedAt),
                                                Comments: `Fraud Type: ${f.FraudType}, Observations: ${f.Observations}`,
                                                ComplianceStatus: f.InvestigationStatus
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
                                    <td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
                                        {sortedAndFilteredFrauds.length === 0 && allFrauds.length === 0 
                                            ? '🎉 No fraud cases detected - All claims are clean!'
                                            : 'No fraud cases match your filters'}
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
                                    🚨 Fraud Case Details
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
                                    <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '4px' }}>Fraud ID</div>
                                    <div style={{ fontWeight: '600', color: '#1a1a1a' }}>{selected.FraudID}</div>
                                </Col>
                                <Col md={6}>
                                    <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '4px' }}>Claim ID</div>
                                    <div style={{ fontWeight: '600', color: '#1a1a1a' }}>{selected.ClaimID}</div>
                                </Col>
                                <Col md={6}>
                                    <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '4px' }}>Policyholder</div>
                                    <div style={{ fontWeight: '600', color: '#1a1a1a' }}>{selected.PolicyholderName}</div>
                                    <div style={{ fontSize: '0.75rem', color: '#666' }}>ID: {selected.PolicyholderID}</div>
                                </Col>
                                <Col md={6}>
                                    <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '4px' }}>Policy Number</div>
                                    <div style={{ fontWeight: '600', color: '#1a1a1a' }}>{selected.PolicyNumber}</div>
                                </Col>
                                <Col md={6}>
                                    <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '4px' }}>Risk Level</div>
                                    <div>{getRiskBadge(selected.Risk)}</div>
                                </Col>
                                <Col md={6}>
                                    <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '4px' }}>Fraud Type</div>
                                    <div style={{ fontWeight: '600', color: '#d32f2f' }}>{selected.FraudType}</div>
                                </Col>
                                <Col md={12}>
                                    <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '4px' }}>Observations</div>
                                    <div style={{ 
                                        fontWeight: '500', 
                                        color: '#1a1a1a',
                                        backgroundColor: '#f9fafb',
                                        padding: '12px',
                                        borderRadius: '6px',
                                        border: '1px solid #e0e0e0'
                                    }}>
                                        {selected.Observations}
                                    </div>
                                </Col>
                                <Col md={6}>
                                    <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '4px' }}>Status</div>
                                    <div style={{ fontWeight: '600', color: '#1a1a1a' }}>{selected.Status}</div>
                                </Col>
                                <Col md={6}>
                                    <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '4px' }}>Investigation Status</div>
                                    <div style={{ fontWeight: '600', color: '#f57c00' }}>{selected.InvestigationStatus}</div>
                                </Col>
                                <Col md={6}>
                                    <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '4px' }}>Flagged Date</div>
                                    <div style={{ fontWeight: '600', color: '#1a1a1a' }}>{formatDate(selected.CreatedAt)}</div>
                                </Col>
                                <Col md={6}>
                                    <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '4px' }}>Last Updated</div>
                                    <div style={{ fontWeight: '600', color: '#1a1a1a' }}>{formatDate(selected.LastUpdated)}</div>
                                </Col>
                            </Row>
                        </Card.Body>
                    </Card>
                </div>
            )}
        </div>
    );
}