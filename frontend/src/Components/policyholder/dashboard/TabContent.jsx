
import React from 'react';

const TabContent = ({ activeTab }) => {
  return (
    <div className="bg-white p-6 rounded shadow-md w-full">
      {activeTab === 'submission' && (
        <>
          <h2 className="text-xl font-bold mb-4">Claim Submission Form</h2>
          <p className="text-gray-600">Your Claim Submission Form component will be loaded here.</p>
        </>
      )}
      {activeTab === 'status' && (
        <>
          <h2 className="text-xl font-bold mb-4">Claim Status Tracker</h2>
          <p className="text-gray-600">Your Claim Status Tracking list/table will be loaded here.</p>
        </>
      )}
      {activeTab === 'profile' && (
        <>
          <h2 className="text-xl font-bold mb-4">Policy & Coverage Details</h2>
          <p className="text-gray-600">Policyholder Profile and Coverage limits will be displayed here.</p>
        </>
      )}
    </div>
  );
};

export default TabContent;
