import React from 'react'
import { useParams } from 'react-router-dom';

const TransactionOverview = () => {
  const { transactionId } = useParams();
  return (
    <div>
      <div className="container py-4">
      <h1 className="h5">Transaction Overview</h1>
      <p className="text-muted">Transaction ID: {transactionId}</p>
      {/* Fetch details by policyId and render */}
    </div>
    </div>
  )
}

export default TransactionOverview
