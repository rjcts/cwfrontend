import { useState, useEffect } from 'react';
import axios from 'axios';
import PolicyList from '../policy/PolicyList';
import ClaimsList from '../claims/ClaimsList';
import TransactionsList from '../transactions/TransactionsList';
import Hero from "./Hero";
import { useAuth } from "../../../contexts/AuthContext";
import { useSearchParams } from 'react-router-dom';
import API_ENDPOINTS from '../../../config/apiConfig';



const Dashboard = () => {

  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [policyTypeFilter, setPolicyTypeFilter] = useState('all');

  const activeTab = searchParams.get('tab') || 'policies';
  const policyholderId = user?.userId;
  const userNumericId = user?.id;

  const [policyholderClaims, setPolicyholderClaims] = useState([]);
  const [policyholderTransactions, setPolicyholderTransactions] = useState([]);
  const [loadingClaims, setLoadingClaims] = useState(true);
  const [loadingTransactions, setLoadingTransactions] = useState(true);

  const tabs = [
    { id: 1, path: 'policies', label: '🛡️ Active Policies' },
    { id: 2, path: 'claims', label: '📝 My Claims' },
    { id: 3, path: 'transactions', label: '📒 Transaction Logs' }
  ];

  const scrollToDashboardTitle = () => {
    const element = document.getElementById('dashboard-title');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleTabChange = (tabId) => {
    setSearchParams({ tab: tabId });
    setTimeout(scrollToDashboardTitle, 100);
  };

  const handleScrollToClaimsTab = () => {
    // Switch to claims tab
    setSearchParams({ tab: 'claims' });
    
    // Scroll to dashboard title
    setTimeout(scrollToDashboardTitle, 100);
  };

  useEffect(() => {
    console.log("User data in Dashboard:", user);
  }, [user]);

  useEffect(() => {
    const loadClaims = async () => {
      setLoadingClaims(true);
      if (!policyholderId) {
        setPolicyholderClaims([]);
        setLoadingClaims(false);
        return;
      }

      try {
        const response = await axios.get(API_ENDPOINTS.CLAIMS.POLICYHOLDER(policyholderId));
        const claimData = response.data.data;
        setPolicyholderClaims(Array.isArray(claimData) ? claimData : []);
        // console.log("Claims API response:", claimData);
      } catch (error) {
        console.error('Error fetching claims by policyholder:', error);
        setPolicyholderClaims([]);
      } finally {
        setLoadingClaims(false);
      }
    };

    loadClaims();
  }, [policyholderId]);

  useEffect(() => {
    const loadTransactions = async () => {
      setLoadingTransactions(true);
      if (!userNumericId) {
        setPolicyholderTransactions([]);
        setLoadingTransactions(false);
        return;
      }

      try {
        const response = await axios.get(API_ENDPOINTS.TRANSACTIONS.POLICYHOLDER(userNumericId));
        const transactionData = response.data.data.content;
        setPolicyholderTransactions(Array.isArray(transactionData) ? transactionData : []);
        console.log("Transactions API response:", transactionData);
      } catch (error) {
        console.error('Error fetching transactions by policyholder:', error);
        setPolicyholderTransactions([]);
      } finally {
        setLoadingTransactions(false);
      }
    };

    loadTransactions();
  }, [userNumericId]);

  // console log policies, claims, transactions
  useEffect(() => {
    console.log( userNumericId, policyholderId );
  }, [userNumericId, policyholderId]);

  useEffect(() => {
    console.log("Policyholder Claims:", policyholderClaims);
  }, [policyholderClaims]);

  useEffect(() => {
    console.log("Policyholder Transactions:", policyholderTransactions);
  }, [policyholderTransactions]);



  return (
    <main className="bg-light min-vh-100 w-100 p-4 py-5" >

      <Hero user={user} onViewClaimsClick={handleScrollToClaimsTab} />

      <div className="text-center my-4">
        <p style={{
          fontSize: '0.6rem',
          fontWeight: '600',
          textTransform: 'uppercase',
          letterSpacing: '0.2em',
          color: '#000',
          margin: 0
        }}>
          Scroll to View Details
        </p>


        <div className="mt-2">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="green"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ cursor: 'pointer' }}
            onClick={handleScrollToClaimsTab}
          >
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
        </div>
      </div>


      <div className="text-center mb-4 " style={{ marginTop: "20vh" }}>


        <h1 id="dashboard-title" style={{ fontSize: '2.25rem', fontWeight: '400', color: '#1a1a1a', letterSpacing: '-0.02em', margin: 0}}>
          Policyholder <span style={{ fontWeight: '600' }}>Dashboard</span>
        </h1>
        <div style={{ width: '30px', height: '2px', backgroundColor: 'green', margin: '15px auto 0' }}></div>
      </div>

      {/* Tabs */}
      <ul className="nav nav-tabs mb-4 my-5">
        {tabs.map(tab => (
          <li className="nav-item" key={tab.id}>
            <button
              type="button"
              className={`nav-link ${activeTab === tab.path ? 'active' : ''}`}
              onClick={() => handleTabChange(tab.path)}
            >
              {tab.label}
            </button>
          </li>
        ))}
      </ul>

      {/* Tab Content */}
      <div className="card w-100">
        <div className="card-body">
          {activeTab === 'policies' && <PolicyList user={user} policyTypeFilter={policyTypeFilter} onPolicyTypeFilterChange={setPolicyTypeFilter} />}
          {activeTab === 'claims' && <ClaimsList claims={policyholderClaims} loading={loadingClaims} />}
          {activeTab === 'transactions' && <TransactionsList transactions={policyholderTransactions} loading={loadingTransactions} />}
        </div>
      </div>
    </main>
  );
};

export default Dashboard;
