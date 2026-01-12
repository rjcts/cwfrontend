import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Form, Badge, Spinner, Alert } from 'react-bootstrap';
import { Pie, Bar } from 'react-chartjs-2';
import 'bootstrap/dist/css/bootstrap.min.css';
import {
    Chart as ChartJS,
    ArcElement,
    CategoryScale,
    LinearScale,
    BarElement,
    Tooltip,
    Legend,
} from 'chart.js';
import { FaChartLine } from 'react-icons/fa';

ChartJS.register(ArcElement, CategoryScale, LinearScale, BarElement, Tooltip, Legend);

function FraudAnalyticalDashboard() {
    const [allClaims, setAllClaims] = useState([]);
    const [allPolicies, setAllPolicies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filterType, setFilterType] = useState('all'); 
    const [filterAmount, setFilterAmount] = useState('all'); 
    const [filterMonth, setFilterMonth] = useState('all');

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const [claimsRes, policiesRes] = await Promise.all([
                    fetch('http://localhost:5000/allClaims'),
                    fetch('http://localhost:5000/allPolicies')
                ]);
                const claimsData = await claimsRes.json();
                const policiesData = await policiesRes.json();
                setAllClaims(claimsData);
                setAllPolicies(policiesData);
                setLoading(false);
            } catch (err) {
                console.error('Error fetching data:', err);
                setError('Failed to load analytics data');
                setLoading(false);
            }
        };
        fetchData();
    }, []); 

    // Calculate dynamic dashboard data from db.json
    const dashboardData = {
        totalPolicies: allPolicies.length,
        approvedClaims: allClaims.filter(c => c.status === 'Success').length,
        pendingClaims: allClaims.filter(c => c.status === 'Pending').length,
        rejectedClaims: allClaims.filter(c => c.status === 'Rejected').length,
    };

    // Group claims by policy type
    const getClaimsByPolicyType = () => {
        const typeCount = {};
        allClaims.forEach(claim => {
            const policy = allPolicies.find(p => p.policyNumber === claim.policyNumber);
            if (policy) {
                const type = policy.policyType || 'Unknown';
                typeCount[type] = (typeCount[type] || 0) + 1;
            }
        });
        return typeCount;
    };

    // Group claims by month
    const getClaimsByMonth = () => {
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const monthCount = {};
        allClaims.forEach(claim => {
            if (claim.hospitalDetails?.admissionDate) {
                const date = new Date(claim.hospitalDetails.admissionDate);
                const monthKey = monthNames[date.getMonth()];
                monthCount[monthKey] = (monthCount[monthKey] || 0) + 1;
            }
        });
        return monthCount;
    };

    // Group claims by amount range
    const getClaimsByAmount = () => {
        const ranges = {
            "<₹50K": 0,
            "₹50K–₹2L": 0,
            "₹2L–₹5L": 0,
            ">₹5L": 0
        };
        allClaims.forEach(claim => {
            const amount = claim.billing?.claimedAmount || 0;
            if (amount < 50000) ranges["<₹50K"]++;
            else if (amount < 200000) ranges["₹50K–₹2L"]++;
            else if (amount < 500000) ranges["₹2L–₹5L"]++;
            else ranges[">₹5L"]++;
        });
        return ranges;
    };

    // Get suspicious claims (pending or high-value)
    const getSuspiciousClaims = () => {
        return allClaims
            .filter(c => c.status === 'Pending' || (c.billing?.claimedAmount || 0) > 100000)
            .slice(0, 10)
            .map(c => ({
                ClaimID: c.claimId,
                Policyholder: c.patientName,
                Hospital: c.hospitalDetails?.name || 'N/A',
                Status: c.status
            }));
    };

    if (loading) {
        return (
            <Container className="py-5 text-center">
                <Spinner animation="border" variant="primary" />
                <p className="mt-3" style={{ color: '#666' }}>Loading analytics data...</p>
            </Container>
        );
    }

    if (error) {
        return (
            <Container className="py-5">
                <Alert variant="danger" style={{ border: '1px solid #f5c2c7', borderRadius: '8px' }}>
                    <Alert.Heading>Error</Alert.Heading>
                    <p>{error}</p>
                </Alert>
            </Container>
        );
    }

    const claimsByPolicyType = getClaimsByPolicyType();
    const claimsByMonth = getClaimsByMonth();
    const claimsByAmount = getClaimsByAmount();
    const suspiciousClaims = getSuspiciousClaims();

    // Apply filters
    const getFilteredByType = () => {
        if (filterType === 'all') return claimsByPolicyType;
        return { [filterType]: claimsByPolicyType[filterType] || 0 };
    };

    const getFilteredByAmount = () => {
        if (filterAmount === 'low') {
            return { '<₹50K': claimsByAmount['<₹50K'] };
        } else if (filterAmount === 'medium') {
            return { '₹50K–₹2L': claimsByAmount['₹50K–₹2L'], '₹2L–₹5L': claimsByAmount['₹2L–₹5L'] };
        } else if (filterAmount === 'high') {
            return { '>₹5L': claimsByAmount['>₹5L'] };
        }
        return claimsByAmount;
    };

    const getFilteredByMonth = () => {
        if (filterMonth === 'recent') {
            return Object.fromEntries(Object.entries(claimsByMonth).slice(-6));
        }
        return claimsByMonth;
    };

    const filteredByType = getFilteredByType();
    const filteredByAmount = getFilteredByAmount();
    const filteredByMonth = getFilteredByMonth();

    const policyTypeColors = {
        'Individual': '#1976d2',
        'Floater': '#2e7d32',
        'Family': '#f57c00',
        'Senior Citizen': '#d32f2f',
        'Critical Illness': '#7b1fa2',
    };

    const getColorsForTypes = (typeObj) => {
        return Object.keys(typeObj).map(type => policyTypeColors[type] || '#666');
    };

    const pieData = {
        labels: Object.keys(filteredByType),
        datasets: [{
            data: Object.values(filteredByType),
            backgroundColor: getColorsForTypes(filteredByType),
        }],
    };

    const barData = {
        labels: Object.keys(filteredByMonth),
        datasets: [{
            label: 'Claims',
            data: Object.values(filteredByMonth),
            backgroundColor: '#1976d2',
        }],
    };

    const amountData = {
        labels: Object.keys(filteredByAmount),
        datasets: [{
            label: 'Claims by Amount',
            data: Object.values(filteredByAmount),
            backgroundColor: '#2e7d32',
            barThickness: 40,
        }],
    };

    const amountOptions = {
        indexAxis: 'y',
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
            x: { beginAtZero: true, grid: { display: false } },
            y: { grid: { display: false } },
        },
    };

    const getStatusBadge = (status) => {
        const colors = {
            'Success': '#2e7d32',
            'Pending': '#f57c00',
            'Rejected': '#d32f2f'
        };
        return (
            <span 
                style={{
                    backgroundColor: colors[status] || '#666',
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
                {status.toUpperCase()}
            </span>
        );
    };

    return (
        <Container className="mt-4 mb-5" style={{ maxWidth: '1400px' }}>
            {/* Header */}
            <div className="mb-4">
                <h2 className="mb-0" style={{ color: '#111827', fontWeight: '700', fontSize: '1.5rem' }}>
                    Analytics Dashboard
                </h2>
                <p style={{ color: '#6b7280', fontSize: '0.85rem', marginTop: '4px' }}>
                    Comprehensive claims analytics and insights
                </p>
            </div>

            {/* Metric Cards */}
            <Row className="mb-4 g-3">
                {[
                    { label: 'Total Policies', value: dashboardData.totalPolicies, color: '#1976d2' },
                    { label: 'Approved Claims', value: dashboardData.approvedClaims, color: '#2e7d32' },
                    { label: 'Pending Claims', value: dashboardData.pendingClaims, color: '#f57c00' },
                    { label: 'Rejected Claims', value: dashboardData.rejectedClaims, color: '#d32f2f' },
                ].map((item, idx) => (
                    <Col key={idx} md={3}>
                        <Card style={{ border: '1px solid #e0e0e0', borderRadius: '8px' }}>
                            <Card.Body className="text-center p-4">
                                <div style={{ fontSize: '0.8rem', color: '#666', textTransform: 'uppercase', marginBottom: '8px', fontWeight: '600' }}>
                                    {item.label}
                                </div>
                                <h3 style={{ fontWeight: '600', color: item.color, margin: 0 }}>{item.value}</h3>
                            </Card.Body>
                        </Card>
                    </Col>
                ))}
            </Row>

            {/* Filters */}
            <Card className="mb-4" style={{ border: '1px solid #e0e0e0', borderRadius: '8px' }}>
                <Card.Body className="p-4">
                    <Row className="g-3">
                        <Col md={4}>
                            <Form.Label style={{ fontSize: '0.85rem', fontWeight: '600', color: '#1a1a1a', marginBottom: '8px' }}>
                                Policy Type
                            </Form.Label>
                            <Form.Select 
                                value={filterType} 
                                onChange={(e) => setFilterType(e.target.value)}
                                style={{ border: '1px solid #e0e0e0', borderRadius: '8px', fontSize: '0.9rem' }}
                            >
                                <option value="all">All Types</option>
                                <option value="Individual">Individual</option>
                                <option value="Floater">Floater</option>
                                <option value="Family">Family</option>
                            </Form.Select>
                        </Col>
                        <Col md={4}>
                            <Form.Label style={{ fontSize: '0.85rem', fontWeight: '600', color: '#1a1a1a', marginBottom: '8px' }}>
                                Amount Range
                            </Form.Label>
                            <Form.Select 
                                value={filterAmount} 
                                onChange={(e) => setFilterAmount(e.target.value)}
                                style={{ border: '1px solid #e0e0e0', borderRadius: '8px', fontSize: '0.9rem' }}
                            >
                                <option value="all">All Amounts</option>
                                <option value="low">Under ₹50K</option>
                                <option value="medium">₹50K - ₹5L</option>
                                <option value="high">Over ₹5L</option>
                            </Form.Select>
                        </Col>
                        <Col md={4}>
                            <Form.Label style={{ fontSize: '0.85rem', fontWeight: '600', color: '#1a1a1a', marginBottom: '8px' }}>
                                Time Period
                            </Form.Label>
                            <Form.Select 
                                value={filterMonth} 
                                onChange={(e) => setFilterMonth(e.target.value)}
                                style={{ border: '1px solid #e0e0e0', borderRadius: '8px', fontSize: '0.9rem' }}
                            >
                                <option value="all">All Time</option>
                                <option value="recent">Last 6 Months</option>
                            </Form.Select>
                        </Col>
                    </Row>
                </Card.Body>
            </Card>

            {/* Charts */}
            <Row className="mb-4 g-3">
                <Col md={6}>
                    <Card style={{ border: '1px solid #e0e0e0', borderRadius: '8px' }}>
                        <Card.Body className="p-4">
                            <h6 style={{ fontWeight: '600', color: '#1a1a1a', marginBottom: '20px' }}>
                                Claims by Policy Type
                            </h6>
                            <div style={{ height: '250px' }}>
                                <Pie data={pieData} options={{ maintainAspectRatio: false }} />
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={6}>
                    <Card style={{ border: '1px solid #e0e0e0', borderRadius: '8px' }}>
                        <Card.Body className="p-4">
                            <h6 style={{ fontWeight: '600', color: '#1a1a1a', marginBottom: '20px' }}>
                                Claims by Month
                            </h6>
                            <div style={{ height: '250px' }}>
                                <Bar data={barData} options={{ maintainAspectRatio: false }} />
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            <Row className="mb-4">
                <Col md={12}>
                    <Card style={{ border: '1px solid #e0e0e0', borderRadius: '8px' }}>
                        <Card.Body className="p-4">
                            <h6 style={{ fontWeight: '600', color: '#1a1a1a', marginBottom: '20px' }}>
                                Claims by Amount Range
                            </h6>
                            <div style={{ height: '250px' }}>
                                <Bar data={amountData} options={amountOptions} />
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            {/* Claims Table */}
            <Card style={{ border: '1px solid #e0e0e0', borderRadius: '8px' }}>
                <Card.Body className="p-4">
                    <h6 style={{ fontWeight: '600', color: '#1a1a1a', marginBottom: '20px' }}>
                        Recent Claims
                    </h6>
                    <Table hover responsive style={{ marginBottom: 0 }}>
                        <thead style={{ borderBottom: '2px solid #e0e0e0' }}>
                            <tr>
                                <th style={{ fontWeight: '600', fontSize: '0.85rem', color: '#666', padding: '12px' }}>Claim ID</th>
                                <th style={{ fontWeight: '600', fontSize: '0.85rem', color: '#666', padding: '12px' }}>Policyholder</th>
                                <th style={{ fontWeight: '600', fontSize: '0.85rem', color: '#666', padding: '12px' }}>Hospital</th>
                                <th style={{ fontWeight: '600', fontSize: '0.85rem', color: '#666', padding: '12px', textAlign: 'center' }}>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {suspiciousClaims.length > 0 ? suspiciousClaims.map((claim, idx) => (
                                <tr key={idx} style={{ borderBottom: '1px solid #f0f0f0' }}>
                                    <td style={{ fontWeight: '600', fontSize: '0.9rem', color: '#1a1a1a', padding: '12px' }}>
                                        {claim.ClaimID}
                                    </td>
                                    <td style={{ fontSize: '0.9rem', color: '#1a1a1a', padding: '12px' }}>
                                        {claim.Policyholder}
                                    </td>
                                    <td style={{ fontSize: '0.9rem', color: '#1a1a1a', padding: '12px' }}>
                                        {claim.Hospital}
                                    </td>
                                    <td style={{ padding: '12px', textAlign: 'center' }}>
                                        {getStatusBadge(claim.Status)}
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={4} style={{ textAlign: 'center', padding: '20px', color: '#666' }}>
                                        No claims found
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </Table>
                </Card.Body>
            </Card>
        </Container>
    );
}

export default FraudAnalyticalDashboard;