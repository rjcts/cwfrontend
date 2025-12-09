
import { useParams } from "react-router-dom";

export default function PolicyOverview() {
  const { policyId } = useParams();
  return (
    <div className="container py-4">
      <h1 className="h5">Policy Overview</h1>
      <p className="text-muted">Policy ID: {policyId}</p>
      {/* Fetch details by policyId and render */}
    </div>
  );
}
