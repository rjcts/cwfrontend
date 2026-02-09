import React, { useState, useEffect } from 'react';
import { Container, Form, Row, Col, Table, Button, Pagination } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import API_ENDPOINTS from '../../../config/apiConfig';

const AdminPolicyholderList = () => {
  const navigate = useNavigate();
  const [policyholders, setPolicyholders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [policyFilter, setPolicyFilter] = useState('All Policies');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  
  const COLORS = {
    bg: '#f9fafb',
    border: '#e5e7eb',
    textMain: '#111827',
    textMuted: '#6b7280',
    primary: '#4f46e5',
    success: '#10b981',
  };

  useEffect(() => {
    const fetchPolicyholders = async () => {
      try {
        setLoading(true);
        const response = await fetch(API_ENDPOINTS.USERS.GET_ALL());
        const result = await response.json();
        
        // Extract data array from response
        let allUsers = [];
        if (result.data && Array.isArray(result.data)) {
          allUsers = result.data;
        } else if (Array.isArray(result)) {
          allUsers = result;
        } else {
          console.error('Unexpected API response format:', result);
          setLoading(false);
          return;
        }
        
        // Filter for policyholders only and enrich with policy details
        const usersWithPolicies = allUsers.map((user) => {
          let primaryPolicy = null;
          
          if (user.registeredPolicies && user.registeredPolicies.length > 0) {
            primaryPolicy = user.registeredPolicies[0];
          }
          
          return {
            ...user,
            primaryPolicy
          };
        });
        
        // Sort policyholders by creation date (most recent first)
        const sortedPolicyholders = usersWithPolicies.sort((a, b) => {
          const dateA = new Date(a.createdAt || 0);
          const dateB = new Date(b.createdAt || 0);
          return dateB - dateA; // Descending order (newest first)
        });
        
        setPolicyholders(sortedPolicyholders);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching policyholders:', error);
        setLoading(false);
      }
    };

    fetchPolicyholders();
  }, []);

  // Helper functions
  const getFullName = (personal) => {
    if (!personal) return 'N/A';
    const { firstName = '', middleName = '', lastName = '' } = personal;
    return `${firstName} ${middleName} ${lastName}`.trim();
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { 
      day: '2-digit', 
      month: 'short', 
      year: 'numeric' 
    });
  };

  const getPremiumStatus = (policies) => {
    if (!policies || policies.length === 0) return 'N/A';
    const activePolicy = policies.find(p => p.status === 'ACTIVE');
    if (!activePolicy) return 'Inactive';
    
    const endDate = new Date(activePolicy.endDate);
    const today = new Date();
    const daysRemaining = Math.floor((endDate - today) / (1000 * 60 * 60 * 24));
    
    if (daysRemaining < 0) return 'Expired';
    if (daysRemaining < 30) return 'Due Soon';
    return 'Paid';
  };

  // Filter policyholders
  const filteredPolicyholders = policyholders.filter(ph => {
    const fullName = getFullName(ph.personal);
    const email = ph.emailId || '';
    const matchesSearch = fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ph.userId.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesPolicy = policyFilter === 'All Policies' || 
                         ph.primaryPolicy?.policyName === policyFilter;
    
    const premiumStatus = getPremiumStatus(ph.registeredPolicies);
    const matchesStatus = statusFilter === 'All Status' || premiumStatus === statusFilter;
    
    return matchesSearch && matchesPolicy && matchesStatus;
  });

  // Pagination
  const totalPages = Math.ceil(filteredPolicyholders.length / itemsPerPage);
  const currentItems = filteredPolicyholders.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  // Get unique policy names for filter
  const uniquePolicies = [...new Set(policyholders
    .filter(ph => ph.primaryPolicy?.policyName)
    .map(ph => ph.primaryPolicy.policyName))];

  if (loading) {
    return (
      <div style={{ backgroundColor: COLORS.bg, minHeight: '100vh', padding: '3rem 1rem' }}>
        <Container style={{ maxWidth: '1100px' }}>
          <div className="text-center p-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3" style={{ color: COLORS.textMuted }}>Loading policyholders...</p>
          </div>
        </Container>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: COLORS.bg, minHeight: '100vh', padding: '3rem 1rem' }}>
      <Container style={{ maxWidth: '1100px' }}>
        
        {/* Header Section */}
        <div className="mb-4">
          <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: COLORS.textMain, margin: 0 }}>Registered Policyholders</h2>
          <p style={{ color: COLORS.textMuted, fontSize: '0.85rem', margin: '4px 0 0' }}>Manage member accounts and coverage status</p>
        </div>

        {/* Search and Filter Bar */}
        <div style={{ 
          backgroundColor: '#fff', 
          padding: '1.5rem', 
          borderRadius: '12px 12px 0 0', 
          border: `1px solid ${COLORS.border}`,
          borderBottom: 'none'
        }}>
          <Row className="g-3">
            <Col md={6}>
              <Form.Control 
                placeholder="Search by name, email or ID..." 
                style={{ fontSize: '0.9rem', padding: '10px', borderColor: COLORS.border }}
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              />
            </Col>
            <Col md={3}>
              <Form.Select 
                style={{ fontSize: '0.9rem', padding: '10px', borderColor: COLORS.border }}
                value={policyFilter}
                onChange={(e) => { setPolicyFilter(e.target.value); setCurrentPage(1); }}
              >
                <option>All Policies</option>
                {uniquePolicies.map((policy, index) => (
                  <option key={index}>{policy}</option>
                ))}
              </Form.Select>
            </Col>
            <Col md={3}>
              <Form.Select 
                style={{ fontSize: '0.9rem', padding: '10px', borderColor: COLORS.border }}
                value={statusFilter}
                onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
              >
                <option>All Status</option>
                <option>Paid</option>
                <option>Due Soon</option>
                <option>Expired</option>
              </Form.Select>
            </Col>
          </Row>
        </div>

        {/* Data Table */}
        <div style={{ 
          backgroundColor: '#fff', 
          borderRadius: '0 0 12px 12px', 
          border: `1px solid ${COLORS.border}`,
          overflow: 'hidden'
        }}>
          <Table hover responsive style={{ margin: 0, fontSize: '0.9rem' }}>
            <thead style={{ backgroundColor: '#fcfcfd' }}>
              <tr>
                <th style={{ padding: '16px', color: COLORS.textMuted, fontWeight: '600', borderBottom: `1px solid ${COLORS.border}` }}>ID</th>
                <th style={{ padding: '16px', color: COLORS.textMuted, fontWeight: '600', borderBottom: `1px solid ${COLORS.border}` }}>Member</th>
                <th style={{ padding: '16px', color: COLORS.textMuted, fontWeight: '600', borderBottom: `1px solid ${COLORS.border}` }}>Primary Policy</th>
                <th style={{ padding: '16px', color: COLORS.textMuted, fontWeight: '600', borderBottom: `1px solid ${COLORS.border}` }}>Premium</th>
                <th style={{ padding: '16px', color: COLORS.textMuted, fontWeight: '600', borderBottom: `1px solid ${COLORS.border}` }}>Joined</th>
                <th style={{ padding: '16px', borderBottom: `1px solid ${COLORS.border}` }}></th>
              </tr>
            </thead>
            <tbody>
              {currentItems.length > 0 ? (
                currentItems.map((ph) => {
                  const premiumStatus = getPremiumStatus(ph.registeredPolicies);
                  const joinedDate = (ph.registeredPolicies && ph.registeredPolicies.length > 0 && ph.registeredPolicies[0].startDate)
                    ? formatDate(ph.registeredPolicies[0].startDate)
                    : 'N/A';
                  
                  return (
                    <tr key={ph.id}>
                      <td style={{ padding: '16px', verticalAlign: 'middle', color: COLORS.textMuted }}>{ph.userId}</td>
                      <td style={{ padding: '16px', verticalAlign: 'middle' }}>
                        <div style={{ fontWeight: '600', color: COLORS.textMain }}>
                          {getFullName(ph.personal)}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: COLORS.textMuted }}>
                          {ph.emailId || 'N/A'}
                        </div>
                      </td>
                      <td style={{ padding: '16px', verticalAlign: 'middle', fontWeight: '500' }}>
                        {ph.primaryPolicy?.policyName || 'No Policy'}
                      </td>
                      <td style={{ padding: '16px', verticalAlign: 'middle' }}>
                        <span style={{ 
                          fontSize: '0.7rem', 
                          fontWeight: '700', 
                          padding: '4px 10px', 
                          borderRadius: '4px',
                          backgroundColor: premiumStatus === 'Paid' ? '#ecfdf5' : 
                                         premiumStatus === 'Due Soon' ? '#fef3c7' :
                                         premiumStatus === 'Expired' ? '#fee2e2' : '#f3f4f6',
                          color: premiumStatus === 'Paid' ? COLORS.success : 
                                premiumStatus === 'Due Soon' ? '#92400e' :
                                premiumStatus === 'Expired' ? '#991b1b' : COLORS.textMuted,
                          textTransform: 'uppercase'
                        }}>
                          {premiumStatus}
                        </span>
                      </td>
                      <td style={{ padding: '16px', verticalAlign: 'middle', color: COLORS.textMuted }}>
                        {joinedDate}
                      </td>
                      <td style={{ padding: '16px', verticalAlign: 'middle', textAlign: 'right' }}>
                        <Button 
                          variant="link" 
                          size="sm" 
                          onClick={() => navigate(`/admin/policyholders/${ph.userId}`)}
                          style={{ color: COLORS.primary, fontWeight: '600', textDecoration: 'none' }}
                        >
                          View Profile
                        </Button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="6" style={{ padding: '3rem', textAlign: 'center', color: COLORS.textMuted }}>
                    No policyholders found
                  </td>
                </tr>
              )}
            </tbody>
          </Table>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="d-flex justify-content-center py-3 border-top">
              <Pagination size="sm" className="mb-0">
                <Pagination.Prev disabled={currentPage === 1} onClick={() => setCurrentPage(prev => prev - 1)} />
                {[...Array(totalPages)].map((_, i) => (
                  <Pagination.Item key={i + 1} active={i + 1 === currentPage} onClick={() => setCurrentPage(i + 1)}>
                    {i + 1}
                  </Pagination.Item>
                ))}
                <Pagination.Next disabled={currentPage === totalPages} onClick={() => setCurrentPage(prev => prev + 1)} />
              </Pagination>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="d-flex justify-content-between align-items-center mt-3" style={{ fontSize: '0.8rem', color: COLORS.textMuted }}>
          <div>Showing {currentItems.length} of {filteredPolicyholders.length} policyholders</div>
        </div>
      </Container>
    </div>
  );
};

export default AdminPolicyholderList;