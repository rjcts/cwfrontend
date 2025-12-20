import React from 'react';

// Reusable component for displaying a detail item in a column
const DetailItem = ({ label, value, size = 6, boldLabel = false }) => (
  <div className={`col-md-${size} mb-2`}>
    <small className={`d-block ${boldLabel ? 'fw-semibold' : 'text-muted'}`}>{label}</small>
    <p className="mb-0">{value || '-'}</p>
  </div>
);

const NomineeBeneficiaryTab = ({ nomineeDetails, beneficiaryList, setShowNomineeModal, setShowAddBeneficiaryModal }) => (
  <>
    <div className="d-flex justify-content-between align-items-center mb-3">
      <h5 className="text-primary">Nominee Details</h5>
      <button className="btn btn-sm btn-outline-primary" onClick={() => setShowNomineeModal(true)}> Edit Nominee</button>
    </div>
    <div className=" p-3 mb-4">
      {nomineeDetails?.name ? (
        <div className=''>
          <div className='row d-flex'>
            <DetailItem label="Nominee Name" value={nomineeDetails.name} size={4} />
            <DetailItem label="Relationship" value={nomineeDetails.relation} size={4} />
            <DetailItem label="Contact No." value={nomineeDetails.contactNo} size={4} />
          </div>
          <div className='row d-flex'>
            <DetailItem label="Address" value={nomineeDetails.address} size={12} />
          </div>
        </div>
      ) : (<p className="text-muted mb-0">No primary nominee details provided.</p>)}
    </div>

    <div className="d-flex justify-content-between align-items-center mb-3 mt-4">
      <h5 className="mb-0 text-primary">Beneficiaries</h5>
      <button className="btn btn-sm btn-success" onClick={() => setShowAddBeneficiaryModal(true)}> Add Beneficiary</button>
    </div>

    {beneficiaryList.length > 0 ? (
      <div className="table-responsive">
        <table className="table table-sm table-hover table-bordered bg-white">
          <thead className="table-primary">
            <tr>
              <th>Name</th>
              <th>Relation</th>
              <th>DOB</th>
              <th>Address</th>
              <th className="text-center">Action</th>
            </tr>
          </thead>
          <tbody>
            {beneficiaryList.map((b, i) => (
              <tr key={i}>
                <td>{b.name || "-"}</td>
                <td>{b.relation || "-"}</td>
                <td>{b.dob || "-"}</td>
                <td style={{ maxWidth: "150px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={b.address}>
                  {b.address || "-"}
                </td>
                <td className="text-center"><button className="btn btn-sm btn-outline-primary">Edit</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ) : (<p className="alert alert-info p-3 mb-0">No beneficiaries added.</p>)}
  </>
);

export default NomineeBeneficiaryTab;
