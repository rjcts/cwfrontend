import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Button, ProgressBar } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { formatCurrency } from '../../../utils/formatters';
import API_ENDPOINTS from '../../../config/apiConfig';

const Hero = ({ user, onViewClaimsClick = () => {} }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [claimsData, setClaimsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Fetch all claims data for the user
  useEffect(() => {
    const fetchClaimsData = async () => {
      if (!user?.userId) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const response = await fetch(API_ENDPOINTS.CLAIMS.POLICYHOLDER(user.userId));
        if (!response.ok) {
          console.warn(`Claims fetch returned status ${response.status}`);
          setLoading(false);
          return;
        }
        
        const data = await response.json().catch(error => {
          console.warn('Unable to parse claims response:', error);
          return { data: [] };
        });
        
        if (!data) {
          setLoading(false);
          return;
        }
        
        const claims = Array.isArray(data.data) ? data.data : (Array.isArray(data) ? data : []);
        setClaimsData(claims);
      } catch (error) {
        console.error('Error fetching claims:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchClaimsData();
  }, [user?.userId]);

  // Data Extraction
  const firstName = user?.personal?.firstName || "Member";
  const policyCount = user?.registeredPolicies?.length || 0;
  const lastName = user?.personal?.lastName || "";
  const statusLabel = user?.personal?.martialStatus || "Status Unknown";
  const email = user?.account?.emailId;
  const profilePhoto = user?.personal?.photo;
  
  // Calculate total coverage from all policies
  const totalCoverage = user?.registeredPolicies?.reduce((sum, policy) => 
    sum + (policy?.totalSumInsured || 0), 0) || 500000;
  
  // Calculate used amount from Approved claims (case-insensitive)
  const usedAmount = claimsData
    .filter(claim => (claim?.status || '').toLowerCase() === 'success')
    .reduce((sum, claim) => sum + (claim?.billing?.approvedAmount || 0), 0);
  
  // Get recent approved claim (case-insensitive)
  const recentApprovedClaim = claimsData.find(claim => (claim?.status || '').toLowerCase() === 'success');
  
  // Get most recent claim (any status)
  const mostRecentClaim = claimsData[0];
  
  // Pending claims count (case-insensitive)
  const pendingClaimsCount = claimsData.filter(claim => 
    (claim?.status || '').toLowerCase() === 'pending').length;

  const styles = {
    heroSection: {
      backgroundColor: "#ffffff",
      padding: "60px 0",
      color: "#333",
      borderBottom: "1px solid #f0f0f0"
    },
    greeting: {
      fontSize: "0.8rem",
      fontWeight: "700",
      textTransform: "uppercase",
      letterSpacing: "0.15em",
      color: "green",
      marginBottom: "10px"
    },
    title: {
      fontSize: "2.2rem",
      fontWeight: "600",
      color: "#1a1a1a",
      lineHeight: "1.2"
    },
    subtitle: {
      fontSize: "1.05rem",
      color: "#5f6368",
      fontWeight: "400",
      maxWidth: "500px",
      marginTop: "15px"
    },
    infoCard: {
      backgroundColor: "#f8f9fa",
      padding: "24px",
      borderRadius: "16px",
      border: "1px solid #eee",
      boxShadow: "0 4px 12px rgba(0,0,0,0.03)"
    },
    statusBadge: {
      fontSize: "0.7rem",
      padding: "4px 10px",
      borderRadius: "12px",
      backgroundColor: "#e8f5e9",
      color: "#2e7d32",
      fontWeight: "700",
      textTransform: "uppercase"
    },
    avatar: {
      width: '64px',
      height: '64px',
      borderRadius: '50%',
      objectFit: 'cover',
      border: '3px solid #ffffff',
      boxShadow: '0 4px 18px rgba(0,0,0,0.2)'
    },
    statusTag: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
      padding: '4px 10px',
      borderRadius: '999px',
      backgroundColor: '#e3f2fd',
      color: '#0d47a1',
      fontWeight: 700,
      fontSize: '0.75rem',
      letterSpacing: '0.08em',
      textTransform: 'uppercase'
    },
    emailHint: {
      fontSize: '0.85rem',
      color: '#5b5f77',
      marginTop: '4px'
    },
    primaryBtn: {
      backgroundColor: "darkgreen",
      border: "none",
      padding: "10px 24px",
      borderRadius: "8px",
      fontSize: "0.9rem",
      fontWeight: "600"
    },
    secondaryBtn: {
      color: isHovered ? "white" : "#2E4A70",
      backgroundColor: isHovered ? "green" : "transparent",
      borderColor: isHovered ? "green" : "rgba(46, 74, 112, 0.2)",
      padding: "10px 24px",
      borderRadius: "8px",
      fontSize: "0.9rem",
      fontWeight: "600",
      transition: "all 0.3s ease"
    },
    insightLabel: {
      fontSize: "0.7rem",
      color: "#888",
      fontWeight: "600",
      textTransform: "uppercase",
      marginBottom: "4px"
    }
  };

  return (
    <div style={styles.heroSection}>
      <Container>
        <Row className="align-items-center">
          <Col lg={7}>
            <div style={styles.greeting}>Policyholder Portal</div>
            <h1 style={styles.title}>
              Namaste,
            </h1>
            <h1 style={{ color: "#2E4A70" }}>{firstName} {lastName}</h1>
            <p style={styles.subtitle}>
              You have <strong>{policyCount} active {policyCount === 1 ? 'policy' : 'policies'}</strong> protecting you. 
              {mostRecentClaim ? (
                <> Your recent claim for {mostRecentClaim?.treatmentDetails?.diagnosis || "treatment"} is {mostRecentClaim?.status?.toLowerCase() || 'pending'}.</>
              ) : (
                <> Start your first claim request to avail your health benefits.</>
              )}
            </p>
            <div className="d-flex gap-3 mt-4">
              <Button 
                style={styles.primaryBtn}
                onClick={onViewClaimsClick}
              >
                <i className="bi bi-file-earmark-medical me-2"></i>
                View My Claims
              </Button>
              <Button 
                variant="outline-primary" 
                style={styles.secondaryBtn}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                onClick={() => navigate('/policyholder/profile')}
              >
                <i className="bi bi-person-circle me-2"></i>
                My Profile
              </Button>
            </div>
          </Col>
          
         <Col lg={5} className="d-none d-lg-block ms-auto">
  <div style={{
    padding: '24px', 
    backgroundColor: '#ffffff', 
    borderRadius: '8px',
    boxShadow: '0 10px 10px rgba(0,0,0,0.1)',
    maxWidth: '420px',
    border: '1px solid #f8f8f8'
  }}>
    
    {/* TOP SECTION: BIG NUMBERS */}
    <Row className="g-0 mb-4">
      <Col xs={6} className="border-end border-light pe-3">
        <div style={{fontSize: '0.65rem', fontWeight: '700', color: 'green', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px'}}>
          Active Policies
        </div>
        <div style={{fontSize: '2.2rem', fontWeight: '700', color: "#000" , lineHeight: '1'}}>
          {policyCount}
        </div>
      </Col>
      
      <Col xs={6} className="ps-4">
        <div style={{fontSize: '0.65rem', fontWeight: '700', color: "#000", textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px'}}>
          Pending Claims
        </div>
        <div style={{
          fontSize: '2.2rem', 
          fontWeight: '700', 
          lineHeight: '1',
          color: pendingClaimsCount > 0 ? "green" : '#000'
        }}>
          {loading ? '...' : pendingClaimsCount}
        </div>
      </Col>
    </Row>

    {/* MIDDLE SECTION: COVERAGE UTILIZATION */}
    <div className="py-3 border-top border-bottom border-light mb-3">
      <div style={{fontSize: '0.65rem', fontWeight: '700', color: '#999', textTransform: 'uppercase', marginBottom: '8px'}}>
        Coverage Utilization
      </div>
      <div className="d-flex justify-content-between align-items-baseline">
        <div style={{fontSize: '1.4rem', fontWeight: '700', color: "#2E4A70"}}>
          {formatCurrency(usedAmount)} 
          <span style={{fontSize: '0.85rem', color: '#999', fontWeight: '400', marginLeft: '4px'}}>used</span>
        </div>
        <div style={{fontSize: '0.9rem', fontWeight: '600', color: 'green'}}>
          {formatCurrency(totalCoverage)} <span style={{fontSize: '0.7rem', color: '#999', fontWeight: '400'}}>limit</span>
        </div>
      </div>
      <ProgressBar 
        now={(usedAmount / totalCoverage) * 100} 
        style={{height: '6px', marginTop: '10px', borderRadius: '3px'}}
        variant="success"
      />
    </div>

    {/* BOTTOM SECTION: TRANSACTION & BANK */}
    <div className="d-flex justify-content-between align-items-center">
      {loading ? (
        <div className="w-100 text-center py-2">
          <div style={{fontSize: '0.8rem', color: '#999'}}>Loading claim data...</div>
        </div>
      ) : recentApprovedClaim ? (
        <>
          <div>
            <div style={{fontSize: '0.6rem', fontWeight: '700', color: '#999', textTransform: 'uppercase'}}>
              Recent Settlement
            </div>
            <div style={{fontSize: '1.2rem', fontWeight: '700', color: '#000'}}>
              {user?.payoutDetails?.bankName || 'Bank Account'}
            </div>
            <div style={{fontSize: '0.8rem', color: '#999', fontFamily: 'monospace'}}>
              Ref: {recentApprovedClaim?.claimId || 'N/A'}
            </div>
          </div>
          
          <div className="text-end">
            <div style={{
              fontSize: '0.65rem', 
              fontWeight: '700', 
              color: 'green', 
              backgroundColor: '#f0fdf4', 
              padding: '4px 10px', 
              borderRadius: '4px',
              display: 'inline-block',
              marginBottom: '6px'
            }}>
              {recentApprovedClaim?.status?.toUpperCase()}
            </div>
            <div style={{fontSize: '1rem', fontWeight: '600', color: '#000'}}>
              {formatCurrency(recentApprovedClaim?.billing?.approvedAmount || 0)}
            </div>
            {user?.payoutDetails?.accountNumber && (
              <div style={{fontSize: '0.75rem', color: '#999', fontFamily: 'monospace'}}>
                ****{user?.payoutDetails?.accountNumber?.slice(-4)}
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="w-100 text-center py-2">
          <div style={{fontSize: '0.8rem', color: '#999', fontStyle: 'italic'}}>
            No settlements yet
          </div>
        </div>
      )}
    </div>

  </div>
</Col>


        </Row>

      </Container>
    </div>
  );
};

export default Hero;