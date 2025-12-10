
import React from 'react';

const Tabs = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { id: 'submission', label: '🛡️ Active Policies' },
    { id: 'status', label: '📝 My Claims' },
    { id: 'profile', label: '📒 Transaction Logs' }
  ];

  return (
    <ul className="nav nav-tabs mb-4">
      {tabs.map(tab => (
        <li className="nav-item" key={tab.id}>
          <button
            type="button"
            className={`nav-link ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        </li>
      ))}
    </ul>
  );
};

export default Tabs;