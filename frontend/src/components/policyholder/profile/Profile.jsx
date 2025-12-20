import { Modal, Button, Form, Spinner } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { toast } from "react-hot-toast";
import { useState, useEffect, useCallback } from 'react';

import PolicyTab from './PolicyTab';
import NomineeBeneficiaryTab from './NomineeBeneficiaryTab';
import PayoutTab from './PayoutTab';
import { useAuth } from "../../../contexts/AuthContext.jsx";
import { getFullName } from '../../../utils/formatters.js';
import { mockProfileData } from "../../../constants/mockProfileData.js"

// Reusable component for displaying a detail item in a column
const DetailItem = ({ label, value, size = 6, boldLabel = false }) => (
  <div className={`col-md-${size} mb-2`}>
    <small className={`d-block ${boldLabel ? 'fw-semibold' : 'text-muted'}`}>{label}</small>
    <p className="mb-0">{value || '-'}</p>
  </div>
);


const ProfilePage = () => {

  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState('policy');
  const [profileData, setProfileData] = useState(mockProfileData);

  // visibility states
  const [showCoreModal, setShowCoreModal] = useState(false);
  const [showAddressKycModal, setShowAddressKycModal] = useState(false);
  const [showNomineeModal, setShowNomineeModal] = useState(false);
  const [showAddBeneficiaryModal, setShowAddBeneficiaryModal] = useState(false);
  const [showPayoutModal, setShowPayoutModal] = useState(false);

  // Forms Initialization
  const coreForm = useForm();
  const addressKycForm = useForm();
  const nomineeForm = useForm();
  const beneficiaryForm = useForm();
  const payoutForm = useForm();

  // Helper to sync form values with state (Crucial for async fetches)
  const syncForms = useCallback((data) => {
    if (!data?.personal) return;
    coreForm.reset({
      fullName: getFullName(data.personal.name),
      dateOfBirth: data.personal.dateOfBirth,
      mobileNo: data.personal.mobileNo,
      altMobileNo: data.personal.altMobileNo,
      maritalStatus: data.personal.maritalStatus,
      photo: data.personal.photo || '',
    });
    addressKycForm.reset({
      roomNo: data.personal.address?.roomNo || '',
      street: data.personal.address?.street || '',
      city: data.personal.address?.city || '',
      state: data.personal.address?.state || '',
      zipCode: data.personal.address?.zipCode || '',
      idType: data.personal.kyc?.idType || '',
      idNumber: data.personal.kyc?.idNumber || '',
      fullNameAsPerId: data.personal.kyc?.fullNameAsPerId || '',
    });
    nomineeForm.reset(data.nominee || {});
    payoutForm.reset(data.payout || {});
  }, [coreForm, addressKycForm, nomineeForm, payoutForm]);


  // Fetch Logic
  useEffect(() => {
    if (user) {
      setProfileData(user);
      syncForms(user);
    } else {
      setProfileData(mockProfileData);
      syncForms(mockProfileData);
    }
  }, [user, syncForms]);

  if (!profileData) {
    return (
      <div className="d-flex justify-content-center py-5">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  const personal = profileData?.personal || {};
  const account = profileData?.account || {};
  const nominee = profileData?.nominee || {};
  const beneficiaries = profileData?.beneficiaries || [];
  const payout = profileData?.payout || {};
  const policy = profileData?.registeredPolicies || [];

  const fullName = getFullName(personal?.name);
  const address = personal?.address || {};
  const kyc = personal?.kyc || {};


  // Submit Handlers
  const onCoreSubmit = (data) => {
    const nameParts = data.fullName.trim().split(/\s+/);
    const firstName = nameParts[0] || '';
    const lastName = nameParts.length > 1 ? nameParts.pop() : '';
    const middleName = nameParts.slice(1).join(' ');

    setProfileData(prev => ({
      ...prev,
      personal: {
        ...prev.personal,
        name: { firstName, middleName, lastName },
        dateOfBirth: data.dateOfBirth,
        mobileNo: data.mobileNo,
        altMobileNo: data.altMobileNo,
        maritalStatus: data.maritalStatus,
        photo: data.photo,
      },
    }));
    toast("Profile updated", { icon: '👤' });
    setShowCoreModal(false);
  };

  const onAddressKycSubmit = (data) => {
    setProfileData(prev => ({
      ...prev,
      personal: {
        ...prev.personal,
        address: { roomNo: data.roomNo, street: data.street, city: data.city, state: data.state, zipCode: data.zipCode },
        kyc: { idType: data.idType, idNumber: data.idNumber, fullNameAsPerId: data.fullNameAsPerId },
      },
    }));
    toast("Profile updated", { icon: '👤' });
    setShowAddressKycModal(false);
  };

  const onNomineeSubmit = (data) => {
    setProfileData(prev => ({ ...prev, nominee: data }));
    toast("Profile updated", { icon: '👤' });
    setShowNomineeModal(false);
  };

  const onBeneficiarySubmit = (data) => {
    setProfileData(prev => ({
      ...prev,
      beneficiaries: [...(prev.beneficiaries || []), data],
    }));
    beneficiaryForm.reset();
    toast("Profile updated", { icon: '👤' });
    setShowAddBeneficiaryModal(false);
  };

  const onPayoutSubmit = (data) => {
    setProfileData(prev => ({ ...prev, payout: data }));
    toast("Profile updated", { icon: '👤' });
    setShowPayoutModal(false);
  };

  // cancel modal handlers
  const handleCancelCoreModal = () => {
    coreForm.reset();
    setShowCoreModal(false);
  };

  const handleCancelAddressKycModal = () => {
    addressKycForm.reset();
    setShowAddressKycModal(false);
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


  // tab data
  const tabs = [
    { id: 'policy', label: 'Policy Details', component: <PolicyTab policyList={policy || []} /> },
    { id: 'nominee', label: 'Nominee / Beneficiary', component: <NomineeBeneficiaryTab nomineeDetails={nominee} beneficiaryList={beneficiaries || []} setShowNomineeModal={setShowNomineeModal} setShowAddBeneficiaryModal={setShowAddBeneficiaryModal} /> },
    { id: 'payout', label: 'Payout Information', component: <PayoutTab payoutDetails={payout || {}} setShowPayoutModal={setShowPayoutModal} /> },
  ];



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
                src={profileData.personal?.photo || "https://tse4.mm.bing.net/th/id/OIP.JQSmNUGmNLqQ6-LQCumXmAHaHa?cb=ucfimg2&ucfimg=1&rs=1&pid=ImgDetMain&o=7&rm=3"}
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
              <button className="btn btn-sm btn-outline-primary mt-4" onClick={() => setShowCoreModal(true)}>Edit Core Info</button>
            </div>
          </div>
        </div>

        {/* Right 2/3rd: Address & KYC Details */}
        <div className="col-md-8">
          <div className="card shadow shadow h-100 p-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="mb-0 text-primary">Address &amp; KYC Information</h5>
              <button className="btn btn-sm btn-outline-secondary" onClick={() => setShowAddressKycModal(true)}>Edit</button>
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

      {/* Modal for editing Core Info */}
      <Modal show={showCoreModal} onHide={handleCancelCoreModal}>
        <Modal.Header closeButton>
          <Modal.Title>Edit Core Information</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={coreForm.handleSubmit(onCoreSubmit)}>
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
              <div className="col-md-12 mb-3">
                <Form.Label>Profile Photo URL</Form.Label>
                <Form.Control type="url" placeholder="Enter image URL or leave blank for default" {...coreForm.register('photo')} />
                <Form.Text className="text-muted">
                  Enter a URL to an image or leave blank to use the default avatar.
                </Form.Text>
              </div>
              <div className="col-md-12 mb-3">
                <Form.Label>Or Select Photo File</Form.Label>
                <Form.Control
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = (e) => {
                        coreForm.setValue('photo', e.target.result);
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                />
                <Form.Text className="text-muted">
                  Select an image file to upload (this will override the URL above).
                </Form.Text>
              </div>
            </div>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCancelCoreModal}>
            Cancel
          </Button>
          <Button variant="primary" onClick={coreForm.handleSubmit(onCoreSubmit)}>
            Save Changes
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Modal for editing Address & KYC */}
      <Modal show={showAddressKycModal} onHide={handleCancelAddressKycModal}>
        <Modal.Header closeButton>
          <Modal.Title>Edit Address & KYC Information</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={addressKycForm.handleSubmit(onAddressKycSubmit)}>
            <h6>Address</h6>
            <div className="row">
              <div className="col-md-6 mb-3">
                <Form.Label>Flat/Room No</Form.Label>
                <Form.Control type="text" {...addressKycForm.register('roomNo')} />
              </div>
              <div className="col-md-6 mb-3">
                <Form.Label>Street/Locality</Form.Label>
                <Form.Control type="text" {...addressKycForm.register('street')} />
              </div>
              <div className="col-md-6 mb-3">
                <Form.Label>City</Form.Label>
                <Form.Control type="text" {...addressKycForm.register('city')} />
              </div>
              <div className="col-md-6 mb-3">
                <Form.Label>State</Form.Label>
                <Form.Control type="text" {...addressKycForm.register('state')} />
              </div>
              <div className="col-md-6 mb-3">
                <Form.Label>ZIP Code</Form.Label>
                <Form.Control type="text" {...addressKycForm.register('zipCode')} />
              </div>
            </div>
            <h6 className="mt-4">KYC Information</h6>
            <div className="row">
              <div className="col-md-6 mb-3">
                <Form.Label>ID Type</Form.Label>
                <Form.Control type="text" {...addressKycForm.register('idType')} />
              </div>
              <div className="col-md-6 mb-3">
                <Form.Label>ID Number</Form.Label>
                <Form.Control type="text" {...addressKycForm.register('idNumber')} />
              </div>
              <div className="col-md-12 mb-3">
                <Form.Label>Name (as per ID)</Form.Label>
                <Form.Control type="text" {...addressKycForm.register('fullNameAsPerId')} />
              </div>
            </div>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCancelAddressKycModal}>
            Cancel
          </Button>
          <Button variant="primary" onClick={addressKycForm.handleSubmit(onAddressKycSubmit)}>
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