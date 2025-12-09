
import React, { useState } from 'react';
import Tabs from './Tabs';
import TabContent from './TabContent';

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('submission');

  return (
    <main className="bg-gray-100 min-h-screen p-6 w-full">
      <h1 className="text-center text-blue-600 text-3xl font-bold mb-6">Policyholder Dashboard</h1>
      <Tabs activeTab={activeTab} setActiveTab={setActiveTab} />
      <TabContent activeTab={activeTab} />
    </main>
  );
};

export default Dashboard;
