// ...existing code...
import React from 'react';
import PolicyList from '../policy/PolicyList';
import ClaimsList from '../claims/ClaimsList';
import TransactionsList from '../transactions/TransactionsList';

const TabContent = ({ activeTab }) => {
  return (
    <div className="card w-100">
      <div className="card-body">


        {activeTab === 'submission' && <PolicyList />}
        {activeTab === 'status' && <ClaimsList />}
        {activeTab === 'profile' && <TransactionsList />}

      </div>
    </div>
  );
};

export default TabContent;
// ...existing code...