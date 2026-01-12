import React, { useState } from 'react';
import { Nav, Tab, Container } from 'react-bootstrap';
import { FaHistory, FaChartLine, FaShieldAlt } from 'react-icons/fa';

// Import the three analytics components
import AuditTrail from './AuditTrail';
import FraudAnalytics from './FraudAnalyticalDashboard';
import FraudAnalyticConsole from './FraudAlert';

const AnalyticsRouter = () => {
    const [activeTab, setActiveTab] = useState('fraud-analytics');

    return (
        <div style={{ backgroundColor: '#f9fafb', minHeight: '100vh', padding: '3rem 1rem' }}>
            <Container fluid style={{ maxWidth: '1400px' }}>
                {/* Page Header */}
                <div className="mb-4">
                    <h1 style={{ color: '#111827', fontWeight: '700', fontSize: '1.5rem', marginBottom: '4px' }}>
                        {/* <FaShieldAlt className="me-3" style={{ color: '#1976d2' }} /> */}
                        Analytics & Compliance Dashboard
                    </h1>
                    <p style={{ color: '#6b7280', fontSize: '0.85rem', margin: 0 }}>
                        Comprehensive fraud detection and approval workflows
                    </p>
                </div>

                {/* Tab Navigation */}
                <Tab.Container id="analytics-tabs" activeKey={activeTab} onSelect={(k) => setActiveTab(k)}>
                    <div className="mb-6 pb-4">
                        <Nav variant="pills" className="gap-2">
                            <Nav.Item>
                                <Nav.Link 
                                    eventKey="fraud-analytics"
                                    style={{
                                        padding: '10px 24px',
                                        borderRadius: '8px',
                                        fontWeight: '600',
                                        fontSize: '0.9rem',
                                        border: activeTab === 'fraud-analytics' ? 'none' : '1px solid #e5e7eb',
                                        backgroundColor: activeTab === 'fraud-analytics' ? '#4f46e5' : '#fff',
                                        color: activeTab === 'fraud-analytics' ? '#fff' : '#111827'
                                    }}
                                >
                                    {/* <FaChartLine className="me-2" /> */}
                                    Analytics
                                </Nav.Link>
                            </Nav.Item>
                            <Nav.Item>
                                <Nav.Link 
                                    eventKey="fraud-alerts"
                                    style={{
                                        padding: '10px 24px',
                                        borderRadius: '8px',
                                        fontWeight: '600',
                                        fontSize: '0.9rem',
                                        border: activeTab === 'fraud-alerts' ? 'none' : '1px solid #e5e7eb',
                                        backgroundColor: activeTab === 'fraud-alerts' ? '#4f46e5' : '#fff',
                                        color: activeTab === 'fraud-alerts' ? '#fff' : '#111827'
                                    }}
                                >
                                    {/* <FaShieldAlt className="me-2" /> */}
                                    Fraud Alerts
                                </Nav.Link>
                            </Nav.Item>
                            <Nav.Item>
                                <Nav.Link 
                                    eventKey="audit-trail"
                                    style={{
                                        padding: '10px 24px',
                                        borderRadius: '8px',
                                        fontWeight: '600',
                                        fontSize: '0.9rem',
                                        border: activeTab === 'audit-trail' ? 'none' : '1px solid #e5e7eb',
                                        backgroundColor: activeTab === 'audit-trail' ? '#4f46e5' : '#fff',
                                        color: activeTab === 'audit-trail' ? '#fff' : '#111827'
                                    }}
                                >
                                    {/* <FaHistory className="me-2" /> */}
                                    Audit Trail
                                </Nav.Link>
                            </Nav.Item>
                        </Nav>
                    </div>

                    {/* Tab Content */}
                    <Tab.Content>
                        <Tab.Pane eventKey="fraud-analytics">
                            <FraudAnalytics />
                        </Tab.Pane>
                        <Tab.Pane eventKey="fraud-alerts">
                            <FraudAnalyticConsole />
                        </Tab.Pane>
                        <Tab.Pane eventKey="audit-trail">
                            <AuditTrail />
                        </Tab.Pane>
                    </Tab.Content>
                </Tab.Container>

            </Container>
        </div>
    );
};

export default AnalyticsRouter;
