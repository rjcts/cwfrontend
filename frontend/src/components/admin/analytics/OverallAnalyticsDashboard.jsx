import React, { useState, useEffect, useMemo } from 'react';
import { Container, Row, Col, Card, Table, Form, Spinner, Alert } from 'react-bootstrap';
import { Pie, Bar, Line, Doughnut } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    ArcElement,
    CategoryScale,
    LinearScale,
    BarElement,
    LineElement,
    PointElement,
    Tooltip,
    Legend,
} from 'chart.js';
import API_ENDPOINTS from '../../../config/apiConfig';
import { formatCurrency } from '../../../utils/formatters';

ChartJS.register(
    ArcElement,
    CategoryScale,
    LinearScale,
    BarElement,
    LineElement,
    PointElement,
    Tooltip,
    Legend
);

function OverallAnalyticsDashboard() {
    const [allClaims, setAllClaims] = useState([]);
    const [allTransactions, setAllTransactions] = useState([]);
    const [allUsers, setAllUsers] = useState([]);
    const [allPolicies, setAllPolicies] = useState([]);
    const [allFrauds, setAllFrauds] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchAllData = async () => {
            try {
                setLoading(true);
                setError(null);

                const claimsRes = await fetch(API_ENDPOINTS.CLAIMS.GET_ALL());
                const claimsData = await claimsRes.json();
                const claimsArray = Array.isArray(claimsData.data) ? claimsData.data : [];
                setAllClaims(claimsArray);

                const transRes = await fetch(API_ENDPOINTS.TRANSACTIONS.GET_ALL());
                const transData = await transRes.json();
                const transactionsArray = Array.isArray(transData.data?.content)
                    ? transData.data.content
                    : Array.isArray(transData.data)
                    ? transData.data
                    : [];
                setAllTransactions(transactionsArray);

                const usersRes = await fetch(API_ENDPOINTS.USERS.GET_ALL());
                const usersData = await usersRes.json();
                const usersArray = Array.isArray(usersData.data) ? usersData.data : [];
                setAllUsers(usersArray);

                const policiesRes = await fetch(API_ENDPOINTS.POLICIES.GET_ALL());
                const policiesData = await policiesRes.json();
                const policiesArray = Array.isArray(policiesData.data) ? policiesData.data : [];
                setAllPolicies(policiesArray);

                const fraudsRes = await fetch(API_ENDPOINTS.FRAUDS.GET_ALL());
                const fraudsData = await fraudsRes.json();
                const fraudsArray = fraudsData.success && fraudsData.data && fraudsData.data.alerts 
                    ? fraudsData.data.alerts 
                    : [];
                setAllFrauds(fraudsArray);

                setLoading(false);
            } catch (err) {
                console.error('Error fetching analytics data:', err);
                setError('Failed to load analytics data');
                setLoading(false);
            }
        };

        fetchAllData();
    }, []);

    // ============ DATA SCIENCE ANALYTICS ============

    // Users registered by policy type
    const usersByPolicyType = useMemo(() => {
        const policyMap = {};
        allUsers.forEach(user => {
            if (user.registeredPolicies && Array.isArray(user.registeredPolicies)) {
                user.registeredPolicies.forEach(regPolicy => {
                    const matchedPolicy = allPolicies.find(p => p.policyNumber === regPolicy.policyNumber);
                    const policyType = matchedPolicy?.policyType || 'Unknown';
                    policyMap[policyType] = (policyMap[policyType] || 0) + 1;
                });
            }
        });
        return policyMap;
    }, [allUsers, allPolicies]);

    // Claims by status breakdown
    const claimsStats = {
        total: allClaims.length,
        approved: allClaims.filter(c => c.status?.toUpperCase() === 'APPROVED').length,
        rejected: allClaims.filter(c => c.status?.toUpperCase() === 'REJECTED').length,
        pending: allClaims.filter(c => c.status?.toUpperCase() === 'PENDING').length,
        totalAmount: allClaims.reduce((sum, c) => sum + (parseFloat(c.billing?.totalBillAmount) || 0), 0),
        averageAmount: allClaims.length > 0 ? allClaims.reduce((sum, c) => sum + (parseFloat(c.billing?.totalBillAmount) || 0), 0) / allClaims.length : 0,
    };

    // Transactions statistics
    const transStats = {
        total: allTransactions.length,
        successful: allTransactions.filter(t => t.status?.toUpperCase() === 'SUCCESS').length,
        pending: allTransactions.filter(t => t.status?.toUpperCase() === 'PENDING').length,
        failed: allTransactions.filter(t => t.status?.toUpperCase() === 'FAILED').length,
        totalAmount: allTransactions.reduce((sum, t) => sum + (parseFloat(t.approvedAmount || t.claimedAmount) || 0), 0),
        successRate: allTransactions.length > 0 
            ? ((allTransactions.filter(t => t.status?.toUpperCase() === 'SUCCESS').length / allTransactions.length) * 100).toFixed(1)
            : 0,
    };

    // Users statistics with role breakdown
    const usersStats = {
        total: allUsers.length,
        admins: allUsers.filter(u => u.role?.toUpperCase() === 'ADMIN').length,
        policyholders: allUsers.filter(u => u.role?.toUpperCase() === 'POLICYHOLDER').length,
        active: allUsers.filter(u => u.status?.toUpperCase() === 'ACTIVE').length,
    };

    // Policies statistics
    const policiesStats = {
        total: allPolicies.length,
        active: allPolicies.filter(p => p.status?.toUpperCase() === 'ACTIVE').length,
        inactive: allPolicies.filter(p => p.status?.toUpperCase() === 'INACTIVE').length,
        expired: allPolicies.filter(p => p.status?.toUpperCase() === 'EXPIRED').length,
        totalPremium: allPolicies.reduce((sum, p) => sum + (parseFloat(p.premiumAmount) || 0), 0),
    };

    // Fraud statistics
    const fraudStats = {
        total: allFrauds.length,
        highRisk: allFrauds.filter(f => f.riskLevel?.toUpperCase() === 'HIGH').length,
        mediumRisk: allFrauds.filter(f => f.riskLevel?.toUpperCase() === 'MEDIUM').length,
        lowRisk: allFrauds.filter(f => f.riskLevel?.toUpperCase() === 'LOW').length,
    };

    // ============ CHART DATA ============

    const usersByPolicyTypeData = {
        labels: Object.keys(usersByPolicyType),
        datasets: [{
            data: Object.values(usersByPolicyType),
            backgroundColor: ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#6366f1'],
            borderColor: '#fff',
            borderWidth: 2,
        }],
    };

    const claimsByStatusData = {
        labels: ['Approved', 'Rejected', 'Pending'],
        datasets: [{
            data: [claimsStats.approved, claimsStats.rejected, claimsStats.pending],
            backgroundColor: ['#10b981', '#ef4444', '#f59e0b'],
            borderColor: '#fff',
            borderWidth: 2,
        }],
    };

    const transactionsByStatusData = {
        labels: ['Successful', 'Pending', 'Failed'],
        datasets: [{
            data: [transStats.successful, transStats.pending, transStats.failed],
            backgroundColor: ['#10b981', '#3b82f6', '#ef4444'],
            borderColor: '#fff',
            borderWidth: 2,
        }],
    };

    const usersByRoleData = {
        labels: ['High Risk', 'Medium Risk', 'Low Risk'],
        datasets: [{
            data: [fraudStats.highRisk, fraudStats.mediumRisk, fraudStats.lowRisk],
            backgroundColor: ['#d32f2f', '#f57c00', '#666'],
            borderColor: '#fff',
            borderWidth: 2,
        }],
    };

    // Claims by month
    const getClaimsByMonth = () => {
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const monthCount = {};
        allClaims.forEach(claim => {
            if (claim.createdAt) {
                const date = new Date(claim.createdAt);
                const monthKey = monthNames[date.getMonth()];
                monthCount[monthKey] = (monthCount[monthKey] || 0) + 1;
            }
        });
        return monthCount;
    };

    const claimsByMonthData = {
        labels: Object.keys(getClaimsByMonth()),
        datasets: [{
            label: 'Claims',
            data: Object.values(getClaimsByMonth()),
            borderColor: '#3b82f6',
            backgroundColor: 'rgba(59, 130, 246, 0.08)',
            borderWidth: 2,
            fill: true,
            tension: 0.4,
        }],
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'bottom',
                labels: { padding: 15, font: { size: 12 } }
            },
        },
    };

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f9fafb' }}>
                <Spinner animation="border" style={{ color: '#3b82f6' }} />
            </div>
        );
    }

    if (error) {
        return (
            <Container className="py-5">
                <Alert variant="danger">{error}</Alert>
            </Container>
        );
    }

    return (
        <div style={{ background: '#f9fafb', minHeight: '100vh', paddingTop: '24px', paddingBottom: '24px' }}>
            <Container style={{ maxWidth: '1400px' }}>
                {/* Header */}
                <div className="mb-4">
                    <h2 style={{ color: '#111827', fontWeight: '700', fontSize: '1.5rem', margin: 0 }}>
                        Analytics Dashboard
                    </h2>
                    <p style={{ color: '#6b7280', fontSize: '0.85rem', marginTop: '4px', margin: 0 }}>
                        System-wide insights across claims, transactions, users, and policies
                    </p>
                </div>

                {/* KEY METRICS */}
                <Row className="mb-4 g-3">
                    {/* Claims Metric */}
                    <Col md={3}>
                        <Card style={{ border: '1px solid #e5e7eb', borderRadius: '8px', background: '#fff' }}>
                            <Card.Body style={{ padding: '20px' }}>
                                <div style={{ fontSize: '0.8rem', color: '#666', textTransform: 'uppercase', marginBottom: '8px', fontWeight: '600' }}>
                                    Total Claims
                                </div>
                                <div style={{ fontSize: '2rem', fontWeight: '700', color: '#111827', marginBottom: '12px' }}>
                                    {claimsStats.total}
                                </div>
                                <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>
                                    <div>Approved: <span style={{ fontWeight: '600', color: '#10b981' }}>{claimsStats.approved}</span></div>
                                    <div>Rejected: <span style={{ fontWeight: '600', color: '#ef4444' }}>{claimsStats.rejected}</span></div>
                                    {/* <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px solid #f3f4f6', wordWrap: 'break-word', overflow: 'hidden' }}>
                                        Avg: <span style={{ fontWeight: '600', color: '#111827', display: 'block', marginTop: '4px' }}>{formatCurrency(claimsStats.averageAmount)}</span>
                                    </div> */}
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>

                    {/* Transactions Metric */}
                    <Col md={3}>
                        <Card style={{ border: '1px solid #e5e7eb', borderRadius: '8px', background: '#fff' }}>
                            <Card.Body style={{ padding: '20px' }}>
                                <div style={{ fontSize: '0.8rem', color: '#666', textTransform: 'uppercase', marginBottom: '8px', fontWeight: '600' }}>
                                    Total Transactions
                                </div>
                                <div style={{ fontSize: '2rem', fontWeight: '700', color: '#111827', marginBottom: '12px' }}>
                                    {transStats.total}
                                </div>
                                <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>
                                    <div>Success Rate: <span style={{ fontWeight: '600', color: '#10b981' }}>{transStats.successRate}%</span></div>
                                    <div>Failed: <span style={{ fontWeight: '600', color: '#ef4444' }}>{transStats.failed}</span></div>
                                    {/* <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px solid #f3f4f6', wordWrap: 'break-word', overflow: 'hidden' }}>
                                        Total: <span style={{ fontWeight: '600', color: '#111827', display: 'block', marginTop: '4px' }}>{formatCurrency(transStats.totalAmount)}</span>
                                    </div> */}
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>

                    {/* Users Metric */}
                    <Col md={3}>
                        <Card style={{ border: '1px solid #e5e7eb', borderRadius: '8px', background: '#fff' }}>
                            <Card.Body style={{ padding: '20px' }}>
                                <div style={{ fontSize: '0.8rem', color: '#666', textTransform: 'uppercase', marginBottom: '8px', fontWeight: '600' }}>
                                    Total Users
                                </div>
                                {/* <div style={{ fontSize: '2rem', fontWeight: '700', color: '#111827', marginBottom: '12px' }}>
                                    {usersStats.total}
                                </div> */}
                                <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>
                                    <div>Admins: <span style={{ fontWeight: '600', color: '#6366f1' }}>{usersStats.admins}</span></div>
                                    <div>Policyholders: <span style={{ fontWeight: '600', color: '#8b5cf6' }}>{usersStats.policyholders}</span></div>
                                    <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px solid #f3f4f6' }}>
                                        Active: {usersStats.active}
                                    </div>
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>

                    {/* Policies Metric */}
                    <Col md={3}>
                        <Card style={{ border: '1px solid #e5e7eb', borderRadius: '8px', background: '#fff' }}>
                            <Card.Body style={{ padding: '20px' }}>
                                <div style={{ fontSize: '0.8rem', color: '#666', textTransform: 'uppercase', marginBottom: '8px', fontWeight: '600' }}>
                                    Total Policies
                                </div>
                                <div style={{ fontSize: '2rem', fontWeight: '700', color: '#111827', marginBottom: '12px' }}>
                                    {policiesStats.total}
                                </div>
                                <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>
                                    <div>Active: <span style={{ fontWeight: '600', color: '#10b981' }}>{policiesStats.active}</span></div>
                                    <div>Expired: <span style={{ fontWeight: '600', color: '#ef4444' }}>{policiesStats.expired}</span></div>
                                    {/* <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px solid #f3f4f6', wordWrap: 'break-word', overflow: 'hidden' }}>
                                        Premium: <span style={{ fontWeight: '600', color: '#111827', display: 'block', marginTop: '4px' }}>{formatCurrency(policiesStats.totalPremium)}</span>
                                    </div> */}
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>

                {/* CHARTS */}
                <Row className="mb-4 g-3">
                    {/* Users by Policy Type */}
                    <Col lg={6}>
                        <Card style={{ border: '1px solid #e5e7eb', borderRadius: '8px', background: '#fff' }}>
                            <Card.Body style={{ padding: '20px' }}>
                                <h6 style={{ fontSize: '0.9rem', fontWeight: '600', color: '#111827', marginBottom: '16px' }}>
                                    Users Registered by Policy Type
                                </h6>
                                <div style={{ height: '300px' }}>
                                    <Pie data={usersByPolicyTypeData} options={chartOptions} />
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>

                    {/* Claims by Status */}
                    <Col lg={6}>
                        <Card style={{ border: '1px solid #e5e7eb', borderRadius: '8px', background: '#fff' }}>
                            <Card.Body style={{ padding: '20px' }}>
                                <h6 style={{ fontSize: '0.9rem', fontWeight: '600', color: '#111827', marginBottom: '16px' }}>
                                    Claims by Status
                                </h6>
                                <div style={{ height: '300px' }}>
                                    <Pie data={claimsByStatusData} options={chartOptions} />
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>

                <Row className="mb-4 g-3">
                    {/* Transactions by Status */}
                    <Col lg={6}>
                        <Card style={{ border: '1px solid #e5e7eb', borderRadius: '8px', background: '#fff' }}>
                            <Card.Body style={{ padding: '20px' }}>
                                <h6 style={{ fontSize: '0.9rem', fontWeight: '600', color: '#111827', marginBottom: '16px' }}>
                                    Transactions by Status
                                </h6>
                                <div style={{ height: '300px' }}>
                                    <Doughnut data={transactionsByStatusData} options={chartOptions} />
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>

                    {/* Fraud Overview - Risk Levels */}
                    <Col lg={6}>
                        <Card style={{ border: '1px solid #e5e7eb', borderRadius: '8px', background: '#fff' }}>
                            <Card.Body style={{ padding: '20px' }}>
                                <h6 style={{ fontSize: '0.9rem', fontWeight: '600', color: '#111827', marginBottom: '16px' }}>
                                    Fraud Cases by Risk Level
                                </h6>
                                <div style={{ height: '300px' }}>
                                    <Doughnut data={usersByRoleData} options={chartOptions} />
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>

                {/* DATA TABLES */}
                <Row className="mb-4 g-3">
                    {/* Claims Table */}
                    <Col lg={6}>
                        <Card style={{ border: '1px solid #e5e7eb', borderRadius: '8px', background: '#fff' }}>
                            <Card.Body style={{ padding: '20px' }}>
                                <h6 style={{ fontSize: '0.9rem', fontWeight: '600', color: '#111827', marginBottom: '16px' }}>
                                    Recent Claims
                                </h6>
                                <Table size="sm" responsive style={{ fontSize: '0.85rem', marginBottom: 0 }}>
                                    <thead>
                                        <tr style={{ borderBottom: '1px solid #e5e7eb' }}>
                                            <th style={{ color: '#6b7280', fontWeight: '600' }}>Claim ID</th>
                                            <th style={{ color: '#6b7280', fontWeight: '600' }}>Amount</th>
                                            <th style={{ color: '#6b7280', fontWeight: '600' }}>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {allClaims.slice(0, 5).map((claim) => (
                                            <tr key={claim.claimId} style={{ borderBottom: '1px solid #f3f4f6' }}>
                                                <td style={{ color: '#111827', fontWeight: '500' }}>{claim.claimId}</td>
                                                <td style={{ color: '#6b7280' }}>{formatCurrency(claim.billing?.totalBillAmount || 0)}</td>
                                                <td>
                                                    <span style={{
                                                        padding: '4px 8px',
                                                        borderRadius: '4px',
                                                        fontSize: '0.75rem',
                                                        fontWeight: '600',
                                                        backgroundColor: claim.status?.toUpperCase() === 'APPROVED' ? '#dcfce7' : claim.status?.toUpperCase() === 'REJECTED' ? '#fee2e2' : '#fef3c7',
                                                        color: claim.status?.toUpperCase() === 'APPROVED' ? '#166534' : claim.status?.toUpperCase() === 'REJECTED' ? '#991b1b' : '#92400e'
                                                    }}>
                                                        {claim.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </Table>
                            </Card.Body>
                        </Card>
                    </Col>

                    {/* Transactions Table */}
                    <Col lg={6}>
                        <Card style={{ border: '1px solid #e5e7eb', borderRadius: '8px', background: '#fff' }}>
                            <Card.Body style={{ padding: '20px' }}>
                                <h6 style={{ fontSize: '0.9rem', fontWeight: '600', color: '#111827', marginBottom: '16px' }}>
                                    Recent Transactions
                                </h6>
                                <Table size="sm" responsive style={{ fontSize: '0.85rem', marginBottom: 0 }}>
                                    <thead>
                                        <tr style={{ borderBottom: '1px solid #e5e7eb' }}>
                                            <th style={{ color: '#6b7280', fontWeight: '600' }}>Transaction ID</th>
                                            <th style={{ color: '#6b7280', fontWeight: '600' }}>Amount</th>
                                            <th style={{ color: '#6b7280', fontWeight: '600' }}>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {allTransactions.slice(0, 5).map((trans) => (
                                            <tr key={trans.transactionId} style={{ borderBottom: '1px solid #f3f4f6' }}>
                                                <td style={{ color: '#111827', fontWeight: '500' }}>{trans.transactionId}</td>
                                                <td style={{ color: '#6b7280' }}>{formatCurrency(trans.approvedAmount || trans.claimedAmount || 0)}</td>
                                                <td>
                                                    <span style={{
                                                        padding: '4px 8px',
                                                        borderRadius: '4px',
                                                        fontSize: '0.75rem',
                                                        fontWeight: '600',
                                                        backgroundColor: trans.status?.toUpperCase() === 'SUCCESS' ? '#dcfce7' : trans.status?.toUpperCase() === 'FAILED' ? '#fee2e2' : '#bfdbfe',
                                                        color: trans.status?.toUpperCase() === 'SUCCESS' ? '#166534' : trans.status?.toUpperCase() === 'FAILED' ? '#991b1b' : '#1e40af'
                                                    }}>
                                                        {trans.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </Table>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>

                {/* POLICY TYPE BREAKDOWN */}
                <Row className="mb-4 g-3">
                    <Col lg={12}>
                        <Card style={{ border: '1px solid #e5e7eb', borderRadius: '8px', background: '#fff' }}>
                            <Card.Body style={{ padding: '20px' }}>
                                <h6 style={{ fontSize: '0.9rem', fontWeight: '600', color: '#111827', marginBottom: '16px' }}>
                                    Policy Type Distribution
                                </h6>
                                <Row className="g-3">
                                    {Object.entries(usersByPolicyType).map(([policyType, count], index) => (
                                        <Col md={3} key={index}>
                                            <div style={{ padding: '12px', background: '#f9fafb', borderRadius: '6px', border: '1px solid #e5e7eb' }}>
                                                <div style={{ fontSize: '0.8rem', color: '#6b7280', fontWeight: '500', marginBottom: '4px' }}>
                                                    {policyType}
                                                </div>
                                                <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#111827' }}>
                                                    {count}
                                                </div>
                                                <div style={{ fontSize: '0.75rem', color: '#9ca3af', marginTop: '4px' }}>
                                                    Users registered
                                                </div>
                                            </div>
                                        </Col>
                                    ))}
                                </Row>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>
            </Container>
        </div>
    );
}

export default OverallAnalyticsDashboard;
