import React, { useState, useEffect } from 'react';
import { Table, Card, Form, FormControl, Button, Row, Col, InputGroup, Spinner, Alert } from 'react-bootstrap';
import { FaSearch, FaHistory, FaDownload } from 'react-icons/fa';

const AuditTrail = () => {
    const [allTransactions, setAllTransactions] = useState([]);
    const [allClaims, setAllClaims] = useState([]);
    const [allUsers, setAllUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortBy, setSortBy] = useState('date');
    const [filterStatus, setFilterStatus] = useState('all');

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const [transactionsRes, claimsRes, usersRes] = await Promise.all([
                    fetch('http://localhost:5000/allTransactions'),
                    fetch('http://localhost:5000/allClaims'),
                    fetch('http://localhost:5000/users')
                ]);
                const transactionsData = await transactionsRes.json();
                const claimsData = await claimsRes.json();
                const usersData = await usersRes.json();
                setAllTransactions(transactionsData);
                setAllClaims(claimsData);
                setAllUsers(usersData);
                setLoading(false);
            } catch (err) {
                console.error('Error fetching audit data:', err);
                setError('Failed to load audit trail data');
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
            year: 'numeric'
        });
    };

    const getFullName = (nameObj) => {
        if (!nameObj) return 'System';
        if (typeof nameObj === 'string') return nameObj;
        const { firstName, middleName, lastName } = nameObj;
        return `${firstName || ''} ${middleName || ''} ${lastName || ''}`.trim();
    };

    if (loading) {
        return (
            <div className="container py-5 text-center">
                <Spinner animation="border" variant="primary" />
                <p className="mt-3" style={{ color: '#666' }}>Loading audit trail...</p>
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

    // Transform transactions into audit trail format
    const auditData = allTransactions.map(txn => {
        const claim = allClaims.find(c => c.claimId === txn.claimId);
        const user = allUsers.find(u => u.id === txn.policyholderId);
        
        return {
            TransactionID: txn.transactionId,
            ClaimID: txn.claimId,
            Amount: txn.amount,
            ActionBy: user ? getFullName(user.personal?.name) : 'System',
            Status: txn.status,
            ProcessedDate: formatDate(txn.paymentDetails?.processedDate),
            PaymentMethod: txn.paymentDetails?.method || 'N/A',
            UTR: txn.paymentDetails?.utrNumber || 'Pending',
            FailureReason: txn.failureReason || 'N/A',
            Hospital: claim?.hospitalDetails?.name || 'N/A'
        };
    });

    // Apply filters
    let filteredData = auditData.filter(item => {
        const matchesSearch = item.ClaimID.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.ActionBy.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.TransactionID.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = filterStatus === 'all' || item.Status.toLowerCase() === filterStatus.toLowerCase();
        return matchesSearch && matchesStatus;
    });

    // Apply sorting
    filteredData = [...filteredData].sort((a, b) => {
        switch (sortBy) {
            case 'amount':
                return b.Amount - a.Amount;
            case 'status':
                return a.Status.localeCompare(b.Status);
            case 'date':
            default:
                return new Date(b.ProcessedDate) - new Date(a.ProcessedDate);
        }
    });

    // Calculate metrics
    const totalTransactions = allTransactions.length;
    const successCount = allTransactions.filter(t => t.status === 'success').length;
    const pendingCount = allTransactions.filter(t => t.status === 'pending').length;
    const rejectedCount = allTransactions.filter(t => t.status === 'rejected').length;
    const totalPayout = allTransactions
        .filter(t => t.status === 'success')
        .reduce((sum, t) => sum + (t.amount || 0), 0);

    const getStatusBadge = (status) => {
        const colors = {
            'success': '#2e7d32',
            'pending': '#f57c00',
            'rejected': '#d32f2f'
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

    const handleExportAuditLogs = () => {
        const csvContent = [
            ['Transaction ID', 'Claim ID', 'Amount (₹)', 'Status', 'Processed Date', 'Payment Method', 'UTR', 'Hospital', 'Action By'],
            ...filteredData.map(d => [
                d.TransactionID, d.ClaimID, d.Amount, d.Status,
                d.ProcessedDate, d.PaymentMethod, d.UTR, d.Hospital, d.ActionBy
            ])
        ].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');

        const link = document.createElement('a');
        link.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csvContent);
        link.download = `audit-trail-${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
    };

    return (
        <div className="container py-4" style={{ maxWidth: '1400px' }}>
            {/* Header */}
            <div className="mb-4">
                <h2 className="mb-0" style={{ color: '#111827', fontWeight: '700', fontSize: '1.5rem' }}>
                    Audit Trail
                </h2>
                <p style={{ color: '#6b7280', fontSize: '0.85rem', marginTop: '4px' }}>
                    Comprehensive claims analytics and insights
                </p>
            </div>

            {/* Metrics */}
            <Row className="mb-4 g-3">
                <Col md={3}>
                    <Card style={{ border: '1px solid #e0e0e0', borderRadius: '8px' }}>
                        <Card.Body className="text-center p-4">
                            <div style={{ fontSize: '0.8rem', color: '#666', textTransform: 'uppercase', marginBottom: '8px', fontWeight: '600' }}>
                                Total Transactions
                            </div>
                            <h3 style={{ fontWeight: '600', color: '#1976d2', margin: 0 }}>{totalTransactions}</h3>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card style={{ border: '1px solid #e0e0e0', borderRadius: '8px' }}>
                        <Card.Body className="text-center p-4">
                            <div style={{ fontSize: '0.8rem', color: '#666', textTransform: 'uppercase', marginBottom: '8px', fontWeight: '600' }}>
                                Successful
                            </div>
                            <h3 style={{ fontWeight: '600', color: '#2e7d32', margin: 0 }}>{successCount}</h3>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card style={{ border: '1px solid #e0e0e0', borderRadius: '8px' }}>
                        <Card.Body className="text-center p-4">
                            <div style={{ fontSize: '0.8rem', color: '#666', textTransform: 'uppercase', marginBottom: '8px', fontWeight: '600' }}>
                                Pending
                            </div>
                            <h3 style={{ fontWeight: '600', color: '#f57c00', margin: 0 }}>{pendingCount}</h3>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card style={{ border: '1px solid #e0e0e0', borderRadius: '8px' }}>
                        <Card.Body className="text-center p-4">
                            <div style={{ fontSize: '0.8rem', color: '#666', textTransform: 'uppercase', marginBottom: '8px', fontWeight: '600' }}>
                                Total Payout
                            </div>
                            <h3 style={{ fontWeight: '600', color: '#1976d2', margin: 0 }}>{formatCurrency(totalPayout)}</h3>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            <Card style={{ border: '1px solid #e0e0e0', borderRadius: '8px' }}>
                <Card.Body className="p-4">
                    {/* Filters and Search */}
                    <Row className="mb-4 g-3">
                        <Col md={5}>
                            <InputGroup>
                                <InputGroup.Text style={{ backgroundColor: '#fff', border: '1px solid #e0e0e0', borderRight: 'none' }}>
                                    <FaSearch style={{ color: '#666' }} />
                                </InputGroup.Text>
                                <FormControl
                                    placeholder="Search by Transaction ID, Claim ID, or Name..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    style={{ border: '1px solid #e0e0e0', borderLeft: 'none' }}
                                />
                            </InputGroup>
                        </Col>
                        <Col md={3}>
                            <Form.Select
                                value={filterStatus}
                                onChange={(e) => setFilterStatus(e.target.value)}
                                style={{ border: '1px solid #e0e0e0', borderRadius: '8px' }}
                            >
                                <option value="all">All Status</option>
                                <option value="success">Success</option>
                                <option value="pending">Pending</option>
                                <option value="rejected">Rejected</option>
                            </Form.Select>
                        </Col>
                        <Col md={2}>
                            <Form.Select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                style={{ border: '1px solid #e0e0e0', borderRadius: '8px' }}
                            >
                                <option value="date">Latest First</option>
                                <option value="amount">Highest Amount</option>
                                <option value="status">By Status</option>
                            </Form.Select>
                        </Col>
                        <Col md={2}>
                            <Button
                                onClick={handleExportAuditLogs}
                                style={{
                                    backgroundColor: '#fff',
                                    color: '#1976d2',
                                    border: '1px solid #1976d2',
                                    borderRadius: '8px',
                                    fontWeight: '600',
                                    width: '100%'
                                }}
                            >
                                <FaDownload className="me-2" />
                                Export
                            </Button>
                        </Col>
                    </Row>

                    {/* Audit Table */}
                    <Table hover responsive style={{ marginBottom: 0 }}>
                        <thead style={{ borderBottom: '2px solid #e0e0e0' }}>
                            <tr>
                                <th style={{ fontWeight: '600', fontSize: '0.85rem', color: '#666', padding: '12px' }}>Transaction ID</th>
                                <th style={{ fontWeight: '600', fontSize: '0.85rem', color: '#666', padding: '12px' }}>Claim ID</th>
                                <th style={{ fontWeight: '600', fontSize: '0.85rem', color: '#666', padding: '12px' }}>Amount</th>
                                <th style={{ fontWeight: '600', fontSize: '0.85rem', color: '#666', padding: '12px' }}>Hospital</th>
                                <th style={{ fontWeight: '600', fontSize: '0.85rem', color: '#666', padding: '12px' }}>Processed By</th>
                                <th style={{ fontWeight: '600', fontSize: '0.85rem', color: '#666', padding: '12px' }}>Date</th>
                                <th style={{ fontWeight: '600', fontSize: '0.85rem', color: '#666', padding: '12px', textAlign: 'center' }}>Status</th>
                                <th style={{ fontWeight: '600', fontSize: '0.85rem', color: '#666', padding: '12px' }}>UTR</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredData.length > 0 ? filteredData.map((record, index) => (
                                <tr key={index} style={{ borderBottom: '1px solid #f0f0f0' }}>
                                    <td style={{ fontWeight: '600', fontSize: '0.9rem', color: '#1a1a1a', padding: '12px' }}>
                                        {record.TransactionID}
                                    </td>
                                    <td style={{ fontSize: '0.9rem', color: '#1a1a1a', padding: '12px' }}>
                                        {record.ClaimID}
                                    </td>
                                    <td style={{ fontWeight: '600', fontSize: '0.9rem', color: '#1a1a1a', padding: '12px' }}>
                                        {formatCurrency(record.Amount)}
                                    </td>
                                    <td style={{ fontSize: '0.9rem', color: '#666', padding: '12px' }}>
                                        {record.Hospital}
                                    </td>
                                    <td style={{ fontSize: '0.9rem', color: '#666', padding: '12px' }}>
                                        {record.ActionBy}
                                    </td>
                                    <td style={{ fontSize: '0.9rem', color: '#666', padding: '12px' }}>
                                        {record.ProcessedDate}
                                    </td>
                                    <td style={{ padding: '12px', textAlign: 'center' }}>
                                        {getStatusBadge(record.Status)}
                                    </td>
                                    <td style={{ fontSize: '0.85rem', color: '#666', padding: '12px' }}>
                                        {record.UTR}
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={8} style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
                                        No transactions found
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </Table>

                    {/* Footer */}
                    <div className="mt-3 pt-3" style={{ borderTop: '1px solid #e0e0e0', fontSize: '0.85rem', color: '#666' }}>
                        Showing {filteredData.length} of {auditData.length} transactions
                    </div>
                </Card.Body>
            </Card>
        </div>
    );
};

export default AuditTrail;