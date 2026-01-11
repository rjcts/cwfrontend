import React, { useState } from 'react';
import PolicyList from '../policy/PolicyList';
import ClaimsList from '../claims/ClaimsList';
import TransactionsList from '../transactions/TransactionsList';
import Hero from "./Hero";
import { useAuth } from "../../../contexts/AuthContext";
import { useSearchParams } from 'react-router-dom';



const Dashboard = () => {

  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeTab = searchParams.get('tab') || 'policies';

  const tabs = [
    { id: 1, path: 'policies', label: '🛡️ Active Policies' },
    { id: 2, path: 'claims', label: '📝 My Claims' },
    { id: 3, path: 'transactions', label: '📒 Transaction Logs' }
  ];

  const handleTabChange = (tabId) => {
    setSearchParams({ tab: tabId });
  };



  return (
    <main className="bg-light min-vh-100 w-100 p-4 py-5" >

      <Hero user={user} />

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
          >
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
        </div>
      </div>


      <div className="text-center mb-4 " style={{ marginTop: "20vh" }}>


        <h1 style={{ fontSize: '2.25rem', fontWeight: '400', color: '#1a1a1a', letterSpacing: '-0.02em', margin: 0}}>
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
          {activeTab === ( 'policies'|| '') && <PolicyList user={user} />}
          {activeTab === 'claims' && <ClaimsList userId={user.id} />}
          {activeTab === 'transactions' && <TransactionsList userId={user.id} />}
        </div>
      </div>
    </main>
  );
};

export default Dashboard;
