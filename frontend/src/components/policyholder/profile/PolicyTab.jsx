import { useEffect, useState } from 'react';
import { toast } from "react-hot-toast";
import { Button, Table } from 'react-bootstrap';
import AddPolicyModal from "../../common/policy/AddPolicyModal.jsx"

const PolicyTab = ({ policyList }) => {
  const [policies, setPolicies] = useState([]);
  const [showModal, setShowModal] = useState(false);


  useEffect(() => {
    const fetchData = async () => {
      const res = await fetch('http://localhost:5000/allPolicies');
      const data = await res.json();
      const matched = data.filter(p => policyList.includes(p.policyNumber));
      setPolicies(matched);
    };
    fetchData();
  }, [policyList]);

  const handleAdd = (policy) => {
    const exists = policies.some(p => p.policyNumber === policy.policyNumber);
    if (exists) {
      toast.error("You already have this policy.");
    } else {
      setPolicies([...policies, policy]);
      toast.success(`${policy.policyName} added.`);
    }
  };

  const handleRemovePolicy = ( id ) =>{
    setPolicies(policies.filter(item => item.id !== id))
    toast.error("Policy removed.");
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h5 className="mb-0 text-primary">Active Policies</h5>
        <Button variant="success" size="sm" onClick={() => setShowModal(true)}>
          Add New Policy
        </Button>
      </div>

      {policies.length > 0 ? (
        <div className="table-responsive">
          <Table bordered hover size="sm" className="bg-white">
            <thead className="table-light">
              <tr>
                <th>Policy Name</th>
                <th>Policy Number</th>
                <th>Coverage Amount</th>
                <th>Premium</th>
                <th className="text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {policies.map((p) => (
                <tr key={p.id}>
                  <td>{p.policyName}</td>
                  <td>{p.policyNumber}</td>
                  <td>{p.coverageAmount}</td>
                  <td>{p.premium}</td>
                  <td className="text-center">
                    <Button variant="outline-danger" size="sm" onClick={ () => handleRemovePolicy(p.id)}>
                      Remove
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      ) : <p className="alert alert-info">No active policies found.</p>}

      {/* Segregated Modal */}
      <AddPolicyModal 
        show={showModal} 
        handleClose={() => setShowModal(false)} 
        onAdd={handleAdd} 
      />
    </>
  );
};

export default PolicyTab;