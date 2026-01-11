
import { useParams } from "react-router-dom";

export default function PolicyOverview() {
  const { policyNumber } = useParams();
  return (
    <div className="container py-4">
      <h1 className="h5">Policy Overview</h1>
      <p className="text-muted">Policy Number: {policyNumber}</p>
      {/* Fetch details by policyId and render */}
    </div>
  );
}
