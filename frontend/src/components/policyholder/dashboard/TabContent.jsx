// ...existing code...
import React from 'react';

const TabContent = ({ activeTab }) => {
  return (
    <div className="card w-100">
      <div className="card-body">
        {activeTab === 'submission' && (
          <>
            <h2 className="h5 fw-bold mb-3">View your Active Policies</h2>
            <p className="text-muted mb-0">When you click this tab, you can see all your current policies along with your coverage details and benefits. You can also initiate a claim directly from here.</p>
          </>
        )}
        {activeTab === 'status' && (
          <>
            <h2 className="h5 fw-bold mb-3">Track Your Claims</h2>
            <p className="text-muted mb-0">This tab shows the status of all your submitted claims. You can view claim details, check approval stages, and monitor payout progress.</p>
          </>
        )}
        {activeTab === 'profile' && (
          <>
            <h2 className="h5 fw-bold mb-3">Review your Transaction history</h2>
            <p className="text-muted mb-0">Here you can access the complete record of your previous policies and all transactions - both past and current - for full transparency.</p>
          </>
        )}
      </div>
    </div>
  );
};

export default TabContent;
// ...existing code...