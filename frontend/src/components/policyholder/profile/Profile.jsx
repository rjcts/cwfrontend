import React, { useState } from 'react';
import { Modal, Button, Form } from 'react-bootstrap';
import { useForm } from 'react-hook-form';

// --- PLACEHOLDER DATA (MOCK FETCHED DATA) ---
const mockProfileData = {
  account: { emailId: "john.doe@example.com" },
  personal: {
    name: { firstName: "John", middleName: "A.", lastName: "Doe" },
    dateOfBirth: "1985-06-15", gender: "Male", maritalStatus: "Married",
    mobileNo: "+1-555-1234567", altMobileNo: "+1-555-9876543",
    address: { roomNo: "Apt 4B", street: "123 Main St", city: "Anytown", state: "CA", zipCode: "90210" },
    kyc: { idType: "Passport", idNumber: "P987654321", fullNameAsPerId: "John Adrian Doe" },
  },
  nominee: {
    name: "Jane Doe", relation: "Spouse", gender: "Female", dob: "1988-03-20",
    maritalStatus: "Married", contactNo: "+1-555-2223333", address: "Apt 4B, 123 Main St, Anytown, CA, 90210",
  },
  beneficiaries: [
    { name: "Billy Doe", relation: "Son", contactNo: "+1-555-4445555", dob: "2010-11-01", gender: "Male", address: "Same as Primary" },
    { name: "Sarah Doe", relation: "Daughter", contactNo: "+1-555-6667777", dob: "2012-07-25", gender: "Female", address: "Same as Primary" },
  ],
  policy: [
    { policyNumber: "POL1001", policyType: "Term Life", coverageAmount: "500,000 USD", waitingPeriod: "15 Days", premium: "50 USD/Month", startDate: "2023-01-01", endDate: "2043-01-01" },
    { policyNumber: "POL1002", policyType: "Health", coverageAmount: "100,000 USD", waitingPeriod: "0 Days", premium: "120 USD/Month", startDate: "2024-06-01", endDate: "2025-05-31" },
  ],
  payout: {
    accountHolderName: "John A. Doe", bankName: "First National Bank", accountNumber: "9876543210",
    ifscCode: "FNBK0001234", branchName: "Anytown Branch",
  },
  profileImageUrl: 'https://tse4.mm.bing.net/th/id/OIP.Kk4i-k-7bOfsgPv0SJtj5AHaHa?w=185&h=185&c=7&r=0&o=7&cb=ucfimg2&dpr=1.5&pid=1.7&rm=3&ucfimg=1'
};

// Reusable component for displaying a detail item in a column
const DetailItem = ({ label, value, size = 6, boldLabel = false }) => (
  <div className={`col-md-${size} mb-2`}>
    <small className={`d-block ${boldLabel ? 'fw-semibold' : 'text-muted'}`}>{label}</small>
    <p className="mb-0">{value || '-'}</p>
  </div>
);

// Helper function to safely join name parts
const getFullName = (name) => {
  return [name?.firstName, name?.middleName, name?.lastName]
    .filter(Boolean)
    .join(" ") || "-";
};

// --- TAB CONTENT COMPONENTS (Improved Clarity) ---

const PolicyTab = ({ policyList }) => (
  <>
    <div className="d-flex justify-content-between align-items-center mb-3">
      <h5 className="mb-0 text-primary">Active Policies</h5>
      <button className="btn btn-sm btn-success"> Add New Policy</button>
    </div>

    {policyList.length > 0 ? (
      <div className="table-responsive">
        <table className="table table-sm table-striped table-hover table-bordered bg-white">
          <thead className="table-primary">
            <tr>
              <th>Policy #</th>
              <th>Type</th>
              <th>Coverage</th>
              <th>Premium</th>
              <th>Dates</th>
              <th className="text-center">Action</th>
            </tr>
          </thead>
          <tbody>
            {policyList.map((p, i) => (
              <tr key={i}>
                <td>{p.policyNumber || "-"}</td>
                <td>{p.policyType || "-"}</td>
                <td>{p.coverageAmount || "-"}</td>
                <td>{p.premium || "-"}</td>
                <td>{p.startDate || "-"} to {p.endDate || "-"}</td>
                <td className="text-center"><button className="btn btn-sm btn-outline-primary">Edit</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ) : (<p className="alert alert-info p-3 mb-0">No policy details found.</p>)}
  </>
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
        <table className="table table-sm table-striped table-hover table-bordered bg-white">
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

const PayoutTab = ({ payoutDetails, setShowPayoutModal }) => (
  <>
    <div className="d-flex justify-content-between align-items-center mb-3">
      <h5 className="mb-0 text-primary">Bank &amp; Payout Information</h5>
      <button className="btn btn-sm btn-outline-primary" onClick={() => setShowPayoutModal(true)}>Edit Payout</button>
    </div>

    <div className="  p-3 ">
      <div className="row">
        <DetailItem label="Account Holder Name" value={payoutDetails.accountHolderName} boldLabel={true} />
        <DetailItem label="Bank Name" value={payoutDetails.bankName} />
        <DetailItem label="Account Number" value={payoutDetails.accountNumber} />
        <DetailItem label="IFSC Code" value={payoutDetails.ifscCode} />
        <DetailItem label="Branch Name" value={payoutDetails.branchName} size={12} />
      </div>
    </div>
  </>
);

// --- MAIN PROFILE PAGE COMPONENT (Concised Personal Section) ---

const ProfilePage = ({ userData = mockProfileData }) => {
  const [activeTab, setActiveTab] = useState('policy');
  const [profileData, setProfileData] = useState(userData);
  const [showModal, setShowModal] = useState(false);
  const [showNomineeModal, setShowNomineeModal] = useState(false);
  const [showAddBeneficiaryModal, setShowAddBeneficiaryModal] = useState(false);
  const [showPayoutModal, setShowPayoutModal] = useState(false);

  // Forms using react-hook-form
  const coreForm = useForm({
    defaultValues: {
      fullName: getFullName(userData.personal.name),
      dateOfBirth: userData.personal.dateOfBirth,
      mobileNo: userData.personal.mobileNo,
      altMobileNo: userData.personal.altMobileNo,
      maritalStatus: userData.personal.maritalStatus,
      roomNo: userData.personal.address?.roomNo || '',
      street: userData.personal.address?.street || '',
      city: userData.personal.address?.city || '',
      state: userData.personal.address?.state || '',
      zipCode: userData.personal.address?.zipCode || '',
      idType: userData.personal.kyc?.idType || '',
      idNumber: userData.personal.kyc?.idNumber || '',
      fullNameAsPerId: userData.personal.kyc?.fullNameAsPerId || '',
    }
  });

  const nomineeForm = useForm({
    defaultValues: userData.nominee || {}
  });

  const beneficiaryForm = useForm({
    defaultValues: { name: '', relation: '', contactNo: '', dob: '', gender: '', address: '' }
  });

  const payoutForm = useForm({
    defaultValues: userData.payout || {}
  });

  const { personal, account, nominee, payout, policy, beneficiaries } = profileData;
  const fullName = getFullName(personal.name);

  // on submit handlers
  const onCoreSubmit = (data) => {
    const nameParts = data.fullName.trim().split(' ');
    const firstName = nameParts[0] || '';
    const middleName = nameParts.slice(1, -1).join(' ') || '';
    const lastName = nameParts[nameParts.length - 1] || '';

    setProfileData(prev => ({
      ...prev,
      personal: {
        ...prev.personal,
        name: { firstName, middleName, lastName },
        dateOfBirth: data.dateOfBirth,
        mobileNo: data.mobileNo,
        altMobileNo: data.altMobileNo,
        maritalStatus: data.maritalStatus,
        address: {
          roomNo: data.roomNo,
          street: data.street,
          city: data.city,
          state: data.state,
          zipCode: data.zipCode,
        },
        kyc: {
          idType: data.idType,
          idNumber: data.idNumber,
          fullNameAsPerId: data.fullNameAsPerId,
        },
      },
    }));
    setShowModal(false);
  };

  const onNomineeSubmit = (data) => {
    setProfileData(prev => ({ ...prev, nominee: data }));
    setShowNomineeModal(false);
  };

  const onBeneficiarySubmit = (data) => {
    setProfileData(prev => ({
      ...prev,
      beneficiaries: [...(prev.beneficiaries || []), data],
    }));
    beneficiaryForm.reset();
    setShowAddBeneficiaryModal(false);
  };

  const onPayoutSubmit = (data) => {
    setProfileData(prev => ({ ...prev, payout: data }));
    setShowPayoutModal(false);
  };

  // cancel modal handlers
  const handleCancelModal = () => {
    coreForm.reset();
    setShowModal(false);
  };

  const handleCancelNomineeModal = () => {
    nomineeForm.reset();
    setShowNomineeModal(false);
  };

  const handleCancelAddBeneficiaryModal = () => {
    beneficiaryForm.reset();
    setShowAddBeneficiaryModal(false);
  };

  const handleCancelPayoutModal = () => {
    payoutForm.reset();
    setShowPayoutModal(false);
  };

  const tabs = [
    { id: 'policy', label: 'Policy Details', component: <PolicyTab policyList={policy || []} /> },
    { id: 'nominee', label: 'Nominee / Beneficiary', component: <NomineeBeneficiaryTab nomineeDetails={nominee} beneficiaryList={beneficiaries || []} setShowNomineeModal={setShowNomineeModal} setShowAddBeneficiaryModal={setShowAddBeneficiaryModal} /> },
    { id: 'payout', label: 'Payout Information', component: <PayoutTab payoutDetails={payout || {}} setShowPayoutModal={setShowPayoutModal} /> },
  ];

  const address = personal.address || {};
  const kyc = personal.kyc || {};

  return (
    <div className="container py-5">
      <h1 className="h4 mb-4 fw-semibold text-center text-secondary">User Account Profile</h1>

      {/* Top Section: Concise Personal Details (1/2 page) */}
      <div className="row mb-4">
        {/* Left 1/3rd: Image & Core Contact - MINIMALIST VERSION */}
        <div className="col-md-4">
          <div className="card shadow h-100">
            <div className="card-body text-center d-flex flex-column align-items-center">
              <img
                src={profileData.profileImageUrl}
                alt="Profile Avatar"
                className="rounded-circle mx-auto mb-3 border "
                style={{ width: '120px', height: '120px', objectFit: 'cover' }}
              />

              {/* Name and Email */}
              <h2 className="h5 mb-1 fw-bold text-dark">
                {fullName}
              </h2>
              <p className="text-muted small mb-4">{account.emailId}</p>

              {/* Core Details List */}
              <div className="text-start w-100 px-3 border-top pt-3">
                <div className="d-flex justify-content-between mb-1 small">
                  <strong className="text-muted">Contact No:</strong>
                  <span className="text-dark">{personal.mobileNo || '-'}</span>
                </div>
                <div className="d-flex justify-content-between mb-1 small">
                  <strong className="text-muted">Alt Contact No:</strong>
                  <span className="text-dark">{personal.altMobileNo || '-'}</span>
                </div>
                <div className="d-flex justify-content-between mb-1 small">
                  <strong className="text-muted">DOB:</strong>
                  <span className="text-dark">{personal.dateOfBirth || '-'}</span>
                </div>
                <div className="d-flex justify-content-between mb-0 small">
                  <strong className="text-muted">Status:</strong>
                  <span className="text-dark">{personal.maritalStatus || '-'}</span>
                </div>
              </div>

              {/* Edit Button */}
              <button className="btn btn-sm btn-outline-primary mt-4" onClick={() => setShowModal(true)}>Edit Core Info</button>
            </div>
          </div>
        </div>

        {/* Right 2/3rd: Address & KYC Details */}
        <div className="col-md-8">
          <div className="card shadow shadow h-100 p-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="mb-0 text-primary">Address &amp; KYC Information</h5>
              <button className="btn btn-sm btn-outline-secondary" onClick={() => setShowModal(true)}>Edit</button>
            </div>

            {/* Address */}
            <h6 className="mt-2 mb-2 fw-semibold border-bottom pb-1">Current Address</h6>
            <div className="row">
              <DetailItem label="Flat/Room No" value={address.roomNo} />
              <DetailItem label="Street/Locality" value={address.street} />
              <DetailItem label="City / State" value={`${address.city}, ${address.state}`} />
              <DetailItem label="ZIP Code" value={address.zipCode} />
            </div>

            {/* KYC */}
            <h6 className="mt-3 mb-2  fw-semibold border-bottom pb-1">KYC Verification</h6>
            <div className="row">
              <DetailItem label="ID Type" value={kyc.idType} />
              <DetailItem label="ID Number" value={kyc.idNumber} />
              <DetailItem label="Name (as per ID)" value={kyc.fullNameAsPerId} size={12} />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section: Tabbed Sections (1/2 page) */}
      <div className="card shadow">
        <div className="card-header p-0 pb-2 border-bottom-0">
          <ul className="nav nav-tabs card-header-tabs" role="tablist">
            {tabs.map((tab) => (
              <li className="nav-item" key={tab.id}>
                <button
                  className={`mx-2 nav-link fw-semibold ${activeTab === tab.id ? 'active text-primary  border-bottom-0 bg-white' : 'text-muted'}`}
                  onClick={() => setActiveTab(tab.id)}
                  role="tab"
                >
                  {tab.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Add standard border-top to card-body if necessary, though nav-tabs should handle it */}
        <div className=" card-body p-4 border-top">
          <div className="tab-content">
            {tabs.map((tab) => (
              <div
                key={tab.id}
                className={`tab-pane fade ${activeTab === tab.id ? 'show active' : ''}`}
                role="tabpanel"
              >
                {tab.component}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modal for editing Core Info, Address and KYC */}
      <Modal show={showModal} onHide={handleCancelModal} style={{ width: '100%', maxHeight: '100vh' }}>
        <Modal.Header closeButton>
          <Modal.Title>Edit Core Info, Address & KYC Information</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={coreForm.handleSubmit(onCoreSubmit)}>
            <h6>Core Information</h6>
            <div className="row">
              <div className="col-md-6 mb-3">
                <Form.Label>Full Name</Form.Label>
                <Form.Control type="text" {...coreForm.register('fullName')} />
              </div>
              <div className="col-md-6 mb-3">
                <Form.Label>Date of Birth</Form.Label>
                <Form.Control type="date" {...coreForm.register('dateOfBirth')} />
              </div>
              <div className="col-md-6 mb-3">
                <Form.Label>Mobile No</Form.Label>
                <Form.Control type="text" {...coreForm.register('mobileNo')} />
              </div>
              <div className="col-md-6 mb-3">
                <Form.Label>Alt Mobile No</Form.Label>
                <Form.Control type="text" {...coreForm.register('altMobileNo')} />
              </div>
              <div className="col-md-6 mb-3">
                <Form.Label>Marital Status</Form.Label>
                <Form.Control type="text" {...coreForm.register('maritalStatus')} />
              </div>
            </div>
            <h6 className="mt-4">Address</h6>
            <div className="row">
              <div className="col-md-6 mb-3">
                <Form.Label>Flat/Room No</Form.Label>
                <Form.Control type="text" {...coreForm.register('roomNo')} />
              </div>
              <div className="col-md-6 mb-3">
                <Form.Label>Street/Locality</Form.Label>
                <Form.Control type="text" {...coreForm.register('street')} />
              </div>
              <div className="col-md-6 mb-3">
                <Form.Label>City</Form.Label>
                <Form.Control type="text" {...coreForm.register('city')} />
              </div>
              <div className="col-md-6 mb-3">
                <Form.Label>State</Form.Label>
                <Form.Control type="text" {...coreForm.register('state')} />
              </div>
              <div className="col-md-6 mb-3">
                <Form.Label>ZIP Code</Form.Label>
                <Form.Control type="text" {...coreForm.register('zipCode')} />
              </div>
            </div>
            <h6 className="mt-4">KYC Information</h6>
            <div className="row">
              <div className="col-md-6 mb-3">
                <Form.Label>ID Type</Form.Label>
                <Form.Control type="text" {...coreForm.register('idType')} />
              </div>
              <div className="col-md-6 mb-3">
                <Form.Label>ID Number</Form.Label>
                <Form.Control type="text" {...coreForm.register('idNumber')} />
              </div>
              <div className="col-md-12 mb-3">
                <Form.Label>Name (as per ID)</Form.Label>
                <Form.Control type="text" {...coreForm.register('fullNameAsPerId')} />
              </div>
            </div>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCancelModal}>
            Cancel
          </Button>
          <Button variant="primary" onClick={coreForm.handleSubmit(onCoreSubmit)}>
            Save Changes
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Modal for editing Nominee */}
      <Modal show={showNomineeModal} onHide={handleCancelNomineeModal}>
        <Modal.Header closeButton>
          <Modal.Title>Edit Nominee</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={nomineeForm.handleSubmit(onNomineeSubmit)}>
            <div className="row">
              <div className="col-md-6 mb-3">
                <Form.Label>Name</Form.Label>
                <Form.Control type="text" {...nomineeForm.register('name')} />
              </div>
              <div className="col-md-6 mb-3">
                <Form.Label>Relationship</Form.Label>
                <Form.Control type="text" {...nomineeForm.register('relation')} />
              </div>
              <div className="col-md-6 mb-3">
                <Form.Label>Contact No</Form.Label>
                <Form.Control type="text" {...nomineeForm.register('contactNo')} />
              </div>
              <div className="col-md-6 mb-3">
                <Form.Label>Date of Birth</Form.Label>
                <Form.Control type="date" {...nomineeForm.register('dob')} />
              </div>
              <div className="col-md-6 mb-3">
                <Form.Label>Gender</Form.Label>
                <Form.Control type="text" {...nomineeForm.register('gender')} />
              </div>
              <div className="col-md-6 mb-3">
                <Form.Label>Marital Status</Form.Label>
                <Form.Control type="text" {...nomineeForm.register('maritalStatus')} />
              </div>
              <div className="col-md-12 mb-3">
                <Form.Label>Address</Form.Label>
                <Form.Control type="text" {...nomineeForm.register('address')} />
              </div>
            </div>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCancelNomineeModal}>
            Cancel
          </Button>
          <Button variant="primary" onClick={nomineeForm.handleSubmit(onNomineeSubmit)}>
            Save Changes
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Modal for adding Beneficiary */}
      <Modal show={showAddBeneficiaryModal} onHide={handleCancelAddBeneficiaryModal}>
        <Modal.Header closeButton>
          <Modal.Title>Add Beneficiary</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={beneficiaryForm.handleSubmit(onBeneficiarySubmit)}>
            <div className="row">
              <div className="col-md-6 mb-3">
                <Form.Label>Name</Form.Label>
                <Form.Control type="text" {...beneficiaryForm.register('name')} />
              </div>
              <div className="col-md-6 mb-3">
                <Form.Label>Relationship</Form.Label>
                <Form.Control type="text" {...beneficiaryForm.register('relation')} />
              </div>
              <div className="col-md-6 mb-3">
                <Form.Label>Contact No</Form.Label>
                <Form.Control type="text" {...beneficiaryForm.register('contactNo')} />
              </div>
              <div className="col-md-6 mb-3">
                <Form.Label>Date of Birth</Form.Label>
                <Form.Control type="date" {...beneficiaryForm.register('dob')} />
              </div>
              <div className="col-md-6 mb-3">
                <Form.Label>Gender</Form.Label>
                <Form.Control type="text" {...beneficiaryForm.register('gender')} />
              </div>
              <div className="col-md-12 mb-3">
                <Form.Label>Address</Form.Label>
                <Form.Control type="text" {...beneficiaryForm.register('address')} />
              </div>
            </div>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCancelAddBeneficiaryModal}>
            Cancel
          </Button>
          <Button variant="primary" onClick={beneficiaryForm.handleSubmit(onBeneficiarySubmit)}>
            Add Beneficiary
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Modal for editing Payout */}
      <Modal show={showPayoutModal} onHide={handleCancelPayoutModal}>
        <Modal.Header closeButton>
          <Modal.Title>Edit Payout Information</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={payoutForm.handleSubmit(onPayoutSubmit)}>
            <div className="row">
              <div className="col-md-6 mb-3">
                <Form.Label>Account Holder Name</Form.Label>
                <Form.Control type="text" {...payoutForm.register('accountHolderName')} />
              </div>
              <div className="col-md-6 mb-3">
                <Form.Label>Bank Name</Form.Label>
                <Form.Control type="text" {...payoutForm.register('bankName')} />
              </div>
              <div className="col-md-6 mb-3">
                <Form.Label>Account Number</Form.Label>
                <Form.Control type="text" {...payoutForm.register('accountNumber')} />
              </div>
              <div className="col-md-6 mb-3">
                <Form.Label>IFSC Code</Form.Label>
                <Form.Control type="text" {...payoutForm.register('ifscCode')} />
              </div>
              <div className="col-md-12 mb-3">
                <Form.Label>Branch Name</Form.Label>
                <Form.Control type="text" {...payoutForm.register('branchName')} />
              </div>
            </div>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCancelPayoutModal}>
            Cancel
          </Button>
          <Button variant="primary" onClick={payoutForm.handleSubmit(onPayoutSubmit)}>
            Save Changes
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default ProfilePage;