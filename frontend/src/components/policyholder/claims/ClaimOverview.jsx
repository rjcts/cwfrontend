import React from 'react'
import { useParams } from 'react-router-dom';

const ClaimOverview = () => {
  const { claimId } = useParams();
  return (
    <div>
      <div className="container py-4">
      <h1 className="h5">Claim Overview</h1>
      <p className="text-muted">Claim ID: {claimId}</p>
      {/* Fetch details by policyId and render */}
    </div>
    </div>
  )
}

export default ClaimOverview
