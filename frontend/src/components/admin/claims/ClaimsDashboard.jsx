import React, { useState, useEffect } from 'react';
import { Container, Table, Badge, Button, Form, Row, Col, Pagination } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

const ClaimsDashboard = () => {
  const navigate = useNavigate();
  const [claims, setClaims] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const itemsPerPage = 10;

  const COLORS = {
    bg: '#f9fafb',
    border: '#e5e7eb',
    textMain: '#111827',
    textMuted: '#6b7280',
    primary: '#4f46e5',
  };

  useEffect(() => {
    const fetchClaims = async () => {
      try {
        const response = await fetch('http://localhost:5000/allClaims');
        const data = await response.json();
        // Sort claims by submission date (most recent first)
        const sortedClaims = data.sort((a, b) => {
          const dateA = new Date(a.submittedAt || a.hospitalDetails?.admissionDate || 0);
          const dateB = new Date(b.submittedAt || b.hospitalDetails?.admissionDate || 0);
          return dateB - dateA; // Descending order (newest first)
        });
        setClaims(sortedClaims);
      } catch (error) {
        console.error('Error fetching claims:', error);
      }
    };

    fetchClaims();
  }, []);

  const getStatusStyle = (status) => {
    const styles = {
      Pending: { color: '#ffffff', bg: '#f59e0b' },
      'Transaction Pending': { color: '#ffffff', bg: '#3b82f6' },
      Success: { color: '#ffffff', bg: '#10b981' },
      Rejected: { color: '#ffffff', bg: '#ef4444' },
    };
    return styles[status] || { color: '#ffffff', bg: '#6b7280' };
  };

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { 
      day: '2-digit', 
      month: 'short', 
      year: 'numeric' 
    });
  };

  const filteredClaims = claims.filter(c =>
    (statusFilter === 'All' || c.status === statusFilter) &&
    (c.claimId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.patientName.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const totalPages = Math.ceil(filteredClaims.length / itemsPerPage);
  const currentItems = filteredClaims.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div style={{ backgroundColor: COLORS.bg, minHeight: '100vh', padding: '3rem 1rem' }}>
      <Container style={{ maxWidth: '1000px' }}>

        
        <div className="mb-5">
          <h1 style={{ fontSize: '1.5rem', fontWeight: '700', color: COLORS.textMain, letterSpacing: '-0.02em' }}>Claims Management</h1>
          <p style={{ color: COLORS.textMuted, fontSize: '0.85rem' }}>Overview of all active and historical claims</p>
        </div>

       
        <div className="d-flex justify-content-between align-items-center mb-4 pb-2" style={{ borderBottom: `1px solid ${COLORS.border}` }}>
          <div className="d-flex align-items-center flex-grow-1">
            <i className="fas fa-search text-muted me-2" style={{ fontSize: '0.9rem' }}></i>
            <Form.Control
              variant="flush"
              placeholder="Search by ID or Patient..."
              style={{
                border: 'none',
                backgroundColor: 'transparent',
                boxShadow: 'none',
                fontSize: '0.9rem',
                color: COLORS.textMain
              }}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            />
          </div>
          <div style={{ minWidth: '150px' }}>
            <Form.Select
              style={{
                border: 'none',
                backgroundColor: 'transparent',
                boxShadow: 'none',
                fontSize: '0.85rem',
                fontWeight: '600',
                color: COLORS.textMuted,
                cursor: 'pointer'
              }}
              onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Transaction Pending">Transaction Pending</option>
              <option value="Success">Success</option>
              <option value="Rejected">Rejected</option>
            </Form.Select>
          </div>
        </div>

        {/* Minimal Table */}
        <div style={{ backgroundColor: '#fff', borderRadius: '8px', border: `1px solid ${COLORS.border}` }}>
          <Table responsive hover className="mb-0">
            <thead>
              <tr style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                <th style={{ padding: '1rem', color: COLORS.textMuted, fontWeight: '600', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>ID</th>
                <th style={{ padding: '1rem', color: COLORS.textMuted, fontWeight: '600', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Policyholder</th>
                <th style={{ padding: '1rem', color: COLORS.textMuted, fontWeight: '600', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Amount</th>
                <th style={{ padding: '1rem', color: COLORS.textMuted, fontWeight: '600', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Status</th>
                <th style={{ padding: '1rem', textAlign: 'right' }}></th>
              </tr>
            </thead>
            <tbody style={{ borderTop: 'none' }}>
              {currentItems.length > 0 ? (
                currentItems.map((claim) => (
                  <tr key={claim.claimId} style={{ verticalAlign: 'middle', borderBottom: `1px solid #f9fafb` }}>
                    <td style={{ padding: '1rem', fontWeight: '600', color: COLORS.textMain, fontSize: '0.9rem' }}>{claim.claimId}</td>
                    <td style={{ padding: '1rem' }}>
                      <div style={{ color: COLORS.textMain, fontWeight: '500', fontSize: '0.85rem' }}>{claim.patientName}</div>
                      <div style={{ color: COLORS.textMuted, fontSize: '0.75rem' }}>{formatDate(claim.hospitalDetails?.admissionDate)}</div>
                    </td>
                    <td style={{ padding: '1rem', fontWeight: '600', color: COLORS.textMain, fontSize: '0.85rem' }}>
                      {formatCurrency(claim.billing?.totalBillAmount || 0)}
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{
                        backgroundColor: getStatusStyle(claim.status).bg,
                        color: getStatusStyle(claim.status).color,
                        padding: '0.4rem 0.6rem',
                        borderRadius: '4px',
                        fontSize: '0.65rem',
                        fontWeight: '700'
                      }}>
                        {claim.status}
                      </span>
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                      <div className="d-flex justify-content-end gap-3">
                        <button onClick={() => navigate(`/admin/claims/${claim.claimId}`)} style={{ background: 'none', border: 'none', color: COLORS.textMuted, fontSize: '0.8rem', fontWeight: '700', padding: 0 }}>VIEW</button>
                        {claim.status === 'Pending' && (
                          <button onClick={() => navigate(`/admin/claims/${claim.claimId}/approve`)} style={{ background: 'none', border: 'none', color: COLORS.primary, fontSize: '0.8rem', fontWeight: '700', padding: 0 }}>REVIEW</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" style={{ padding: '3rem', textAlign: 'center', color: COLORS.textMuted, fontSize: '0.9rem' }}>
                    No claims found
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
      </Container>
    </div>
  );
};

export default ClaimsDashboard; 