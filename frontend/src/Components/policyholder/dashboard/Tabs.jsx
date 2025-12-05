
import React from 'react';

const Tabs = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { id: 'submission', label: '🛡️ Active Policies' },
    { id: 'status', label: '📝 My Claims' },
    { id: 'profile', label: '📒 Transaction Logs' }
  ];

  return (
    <div className="flex border-b border-gray-300 mb-4">
      {tabs.map(tab => (
        <button
          key={tab.id} 
          className={`px-6 py-3 font-semibold ${
            activeTab === tab.id
              ? 'bg-white text-blue-600 border-t border-l border-r rounded-t'
              : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
          }`}
          onClick={() => setActiveTab(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
};

export default Tabs;
