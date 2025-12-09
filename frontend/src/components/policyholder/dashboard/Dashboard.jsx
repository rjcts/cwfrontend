
// Dashboard.jsx
import React, { useState } from 'react';
import Tabs from './Tabs';
import TabContent from './TabContent';

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('submission');

  return (
    <main className="bg-light min-vh-100 w-100 p-4">
      <h1 className="text-center text-primary fs-3 fw-bold mb-4">
        Policyholder Dashboard
      </h1>

      {/* Full width tabs and content */}
      <div className="w-100">
        <Tabs activeTab={activeTab} setActiveTab={setActiveTab} />
        <TabContent activeTab={activeTab} />
      </div>
    </main>
  );
};

export default Dashboard;

// Here I changed the code
