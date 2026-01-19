import { Modal, Button, Form, Spinner } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { toast } from "react-hot-toast";
import { useState, useEffect, useCallback } from 'react';

import PolicyTab from './PolicyTab';
import NomineeTab from './NomineeTab.jsx';
import PayoutTab from './PayoutTab';
import { useAuth } from "../../../contexts/AuthContext.jsx";
import { getFullName } from '../../../utils/formatters.js';
import { mockProfileData } from "../../../constants/mockProfileData.js"

// Reusable component for displaying a detail item in a column
const DetailItem = ({ label, value, size = 6, boldLabel = false }) => (
  <div className={`col-md-${size} mb-3`}>
    <small className={`d-block text-uppercase fw-semibold ${boldLabel ? 'text-primary' : 'text-muted'}`} 
      style={{ fontSize: '0.7rem', letterSpacing: '0.5px' }}>
      {label}
    </small>
    <p className="mb-0 fw-medium" style={{ fontSize: '0.95rem', color: '#2c3e50' }}>
      {value || <span className="text-muted fst-italic">Not provided</span>}
    </p>
  </div>
);

// Professional styles
const styles = {
  pageContainer: {
    background: '#f5f7fa',
    minHeight: '100vh',
    paddingTop: '2rem',
    paddingBottom: '3rem'
  },
  mainCard: {
    background: '#ffffff',
    borderRadius: '16px',
    boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
    overflow: 'hidden'
  },
  header: {
    background: '#667eea',
    padding: '2rem',
    color: 'white',
    borderRadius: '16px 16px 0 0'
  },
  profileCard: {
    background: '#ffffff',
    borderRadius: '12px',
    boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
    border: '1px solid #e9ecef',
    transition: 'transform 0.2s ease',
  },
  sectionCard: {
    background: '#f8f9fa',
    borderRadius: '12px',
    border: '1px solid #e9ecef',
    padding: '1.5rem',
    marginBottom: '1rem'
  },
  tabButton: {
    background: 'transparent',
    border: 'none',
    borderBottom: '3px solid transparent',
    padding: '1rem 1.5rem',
    fontSize: '0.95rem',
    fontWeight: '600',
    color: '#6c757d',
    transition: 'all 0.3s ease',
    cursor: 'pointer'
  },
  tabButtonActive: {
    background: 'transparent',
    border: 'none',
    borderBottom: '3px solid #667eea',
    padding: '1rem 1.5rem',
    fontSize: '0.95rem',
    fontWeight: '600',
    color: '#667eea',
    transition: 'all 0.3s ease',
    cursor: 'pointer'
  },
  editButton: {
    background: '#667eea',
    border: 'none',
    borderRadius: '8px',
    padding: '0.5rem 1.5rem',
    fontSize: '0.85rem',
    fontWeight: '600',
    color: 'white',
    boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)',
    transition: 'transform 0.2s ease'
  },
  badge: {
    background: '#667eea',
    color: 'white',
    padding: '0.4rem 1rem',
    borderRadius: '20px',
    fontSize: '0.75rem',
    fontWeight: '600',
    letterSpacing: '0.5px'
  }
};


const ProfilePage = () => {

  const { user, updateUser } = useAuth();

  const [activeTab, setActiveTab] = useState('policy');
  const [profileData, setProfileData] = useState(mockProfileData);

  // visibility states
  const [showCoreModal, setShowCoreModal] = useState(false);
  const [showAddressKycModal, setShowAddressKycModal] = useState(false);
  const [showNomineeModal, setShowNomineeModal] = useState(false);
  const [showPayoutModal, setShowPayoutModal] = useState(false);

  // Forms Initialization
  const coreForm = useForm();
  const addressKycForm = useForm();
  const nomineeForm = useForm();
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
    nomineeForm.reset({
      name: data.nominee?.name || '',
      relation: data.nominee?.relation || '',
      contactNo: data.nominee?.contactNo || '',
      dob: data.nominee?.dob || '',
      gender: data.nominee?.gender || '',
      maritalStatus: data.nominee?.maritalStatus || '',
      address: data.nominee?.address || '',
      bankAccountHolderName: data.nominee?.bankDetails?.accountHolderName || '',
      bankBankName: data.nominee?.bankDetails?.bankName || '',
      bankAccountNumber: data.nominee?.bankDetails?.accountNumber || '',
      bankIfscCode: data.nominee?.bankDetails?.ifscCode || '',
      bankBranchName: data.nominee?.bankDetails?.branchName || ''
    });
    payoutForm.reset(data.payoutDetails || {});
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
  const payout = profileData?.payoutDetails || {};
  const policy = profileData?.registeredPolicies || [];

  const fullName = getFullName(personal?.name);
  const address = personal?.address || {};
  const kyc = personal?.kyc || {};


  // Submit Handlers
  const onCoreSubmit = async (data) => {
    const nameParts = data.fullName.trim().split(/\s+/);
    const firstName = nameParts[0] || '';
    const lastName = nameParts.length > 1 ? nameParts.pop() : '';
    const middleName = nameParts.slice(1).join(' ');

    const updatedPersonal = {
      ...profileData.personal,
      name: { firstName, middleName, lastName },
      dateOfBirth: data.dateOfBirth,
      mobileNo: data.mobileNo,
      altMobileNo: data.altMobileNo,
      maritalStatus: data.maritalStatus,
      photo: data.photo,
    };

    // Update local state
    setProfileData(prev => ({
      ...prev,
      personal: updatedPersonal,
    }));

    // Update db.json
    if (user?.id) {
      try {
        const response = await fetch(`http://localhost:5000/users/${user.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ personal: updatedPersonal })
        });
        
        if (response.ok) {
          // Update AuthContext
          updateUser({ personal: updatedPersonal });
          toast.success("Profile updated and saved!");
        } else {
          toast.error("Failed to save profile to database");
        }
      } catch (error) {
        toast.error("Error updating database");
        console.error(error);
      }
    } else {
      toast("Profile updated", { icon: '👤' });
    }

    setShowCoreModal(false);
  };

  const onAddressKycSubmit = async (data) => {
    const updatedPersonal = {
      ...profileData.personal,
      address: { 
        roomNo: data.roomNo, 
        street: data.street, 
        city: data.city, 
        state: data.state, 
        zipCode: data.zipCode 
      },
      kyc: { 
        idType: data.idType, 
        idNumber: data.idNumber, 
        fullNameAsPerId: data.fullNameAsPerId 
      },
    };

    // Update local state
    setProfileData(prev => ({
      ...prev,
      personal: updatedPersonal,
    }));

    // Update db.json
    if (user?.id) {
      try {
        const response = await fetch(`http://localhost:5000/users/${user.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ personal: updatedPersonal })
        });
        
        if (response.ok) {
          // Update AuthContext
          updateUser({ personal: updatedPersonal });
          toast.success("Address & KYC updated and saved!");
        } else {
          toast.error("Failed to save address & KYC to database");
        }
      } catch (error) {
        toast.error("Error updating database");
        console.error(error);
      }
    } else {
      toast("Profile updated", { icon: '👤' });
    }

    setShowAddressKycModal(false);
  };

  const onNomineeSubmit = async (data) => {
    const nomineeData = {
      name: data.name,
      relation: data.relation,
      contactNo: data.contactNo,
      dob: data.dob,
      gender: data.gender,
      maritalStatus: data.maritalStatus,
      address: data.address,
      bankDetails: {
        accountHolderName: data.bankAccountHolderName,
        bankName: data.bankBankName,
        accountNumber: data.bankAccountNumber,
        ifscCode: data.bankIfscCode,
        branchName: data.bankBranchName
      }
    };
    
    // Update local state
    setProfileData(prev => ({ ...prev, nominee: nomineeData }));
    
    // Update db.json
    if (user?.id) {
      try {
        const response = await fetch(`http://localhost:5000/users/${user.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nominee: nomineeData })
        });
        
        if (response.ok) {
          // Update AuthContext
          updateUser({ nominee: nomineeData });
          toast.success("Nominee details updated and saved!");
        } else {
          toast.error("Failed to save nominee details to database");
        }
      } catch (error) {
        toast.error("Error updating database");
        console.error(error);
      }
    } else {
      toast("Nominee details updated", { icon: '👤' });
    }
    
    setShowNomineeModal(false);
  };

  const onPayoutSubmit = async (data) => {
    // Update local state
    setProfileData(prev => ({ ...prev, payoutDetails: data }));
    
    // Update db.json
    if (user?.id) {
      try {
        const response = await fetch(`http://localhost:5000/users/${user.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ payoutDetails: data })
        });
        
        if (response.ok) {
          // Update AuthContext
          updateUser({ payoutDetails: data });
          toast.success("Payout details updated and saved!");
        } else {
          toast.error("Failed to save payout details to database");
        }
      } catch (error) {
        toast.error("Error updating database");
        console.error(error);
      }
    } else {
      toast("Payout details updated", { icon: '💰' });
    }
    
    setShowPayoutModal(false);
  };

  // Policy handlers - to update both state and db.json
  const handleAddPolicy = async (policyData) => {
    const updatedPolicies = [...(profileData.registeredPolicies || []), policyData];
    
    // Update local state
    setProfileData(prev => ({ ...prev, registeredPolicies: updatedPolicies }));
    
    // Update db.json
    if (user?.id) {
      try {
        const response = await fetch(`http://localhost:5000/users/${user.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ registeredPolicies: updatedPolicies })
        });
        
        if (response.ok) {
          // Update AuthContext
          updateUser({ registeredPolicies: updatedPolicies });
          toast.success("Policy added and saved!");
        } else {
          toast.error("Failed to save policy to database");
        }
      } catch (error) {
        toast.error("Error updating database");
        console.error(error);
      }
    }
  };

  const handleRemovePolicy = async (policyNumber) => {
    const updatedPolicies = (profileData.registeredPolicies || []).filter(
      p => p.policyNumber !== policyNumber
    );
    
    // Update local state
    setProfileData(prev => ({ ...prev, registeredPolicies: updatedPolicies }));
    
    // Update db.json
    if (user?.id) {
      try {
        const response = await fetch(`http://localhost:5000/users/${user.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ registeredPolicies: updatedPolicies })
        });
        
        if (response.ok) {
          // Update AuthContext
          updateUser({ registeredPolicies: updatedPolicies });
          toast.error("Policy removed!");
        } else {
          toast.error("Failed to remove policy from database");
        }
      } catch (error) {
        toast.error("Error updating database");
        console.error(error);
      }
    }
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

  const handleCancelPayoutModal = () => {
    payoutForm.reset();
    setShowPayoutModal(false);
  };


  // tab data
  const tabs = [
    { 
      id: 'policy', 
      label: 'Policy Details', 
      component: <PolicyTab 
        policyList={policy || []} 
        onAddPolicy={handleAddPolicy}
        onRemovePolicy={handleRemovePolicy}
      /> 
    },
    { id: 'nominee', label: 'Nominee Details', component: <NomineeTab nomineeDetails={nominee} setShowNomineeModal={setShowNomineeModal} /> },
    { id: 'payout', label: 'Payout Information', component: <PayoutTab payoutDetails={payout || {}} setShowPayoutModal={setShowPayoutModal} /> },
  ];



  return (
    <div style={styles.pageContainer}>
      <div className="container py-4">
        {/* Header Section */}
        <div className="mb-4">
          <div style={styles.header}>
            <div className="row align-items-center">
              <div className="col-md-8">
                <h1 className="h3 mb-1 fw-bold">
                  <i className="bi bi-person-circle me-2"></i>
                  My Profile
                </h1>
                <p className="mb-0 opacity-75" style={{ fontSize: '0.95rem' }}>
                  Manage your personal information, policies, and payout details
                </p>
              </div>
              <div className="col-md-4 text-md-end mt-3 mt-md-0">
                <span style={styles.badge}>
                  <i className="bi bi-shield-check me-1"></i>
                  Verified Account
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Card */}
        <div style={styles.mainCard}>
          {/* Profile Header Section */}
          <div className="row g-0">
            {/* Left: Profile Photo & Core Info */}
            <div className="col-md-4 border-end">
              <div className="p-4 text-center" style={{ background: 'linear-gradient(180deg, #f8f9fa 0%, #ffffff 100%)' }}>
                <div className="position-relative d-inline-block mb-3">
                  <img
                    src={profileData.personal?.photo || "https://ui-avatars.com/api/?name=" + encodeURIComponent(fullName) + "&size=200&background=667eea&color=fff&bold=true"}
                    alt="Profile"
                    className="rounded-circle border border-4 border-white shadow"
                    style={{ 
                      width: '140px', 
                      height: '140px', 
                      objectFit: 'cover',
                      boxShadow: '0 8px 24px rgba(102, 126, 234, 0.3)'
                    }}
                  />
                  <div className="position-absolute bottom-0 end-0 bg-success rounded-circle border border-3 border-white" 
                    style={{ width: '24px', height: '24px' }}
                    title="Active"></div>
                </div>

                <h2 className="h4 mb-1 fw-bold" style={{ color: '#2c3e50' }}>
                  {fullName}
                </h2>
                <p className="text-muted mb-2" style={{ fontSize: '0.9rem' }}>
                  <i className="bi bi-envelope me-1"></i>
                  {account.emailId}
                </p>
                <p className="text-muted mb-3" style={{ fontSize: '0.85rem' }}>
                  ID: <span className="fw-semibold text-primary">{profileData.id}</span>
                </p>

                <button 
                  className="btn w-100 mb-2"
                  style={styles.editButton}
                  onClick={() => setShowCoreModal(true)}
                  onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                  onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                >
                  <i className="bi bi-pencil-square me-2"></i>
                  Edit Profile
                </button>

                <div className="mt-4 pt-4 border-top text-start">
                  <div className="mb-3">
                    <small className="text-uppercase fw-semibold text-muted d-block mb-2" style={{ fontSize: '0.7rem', letterSpacing: '0.5px' }}>
                      Quick Info
                    </small>
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="text-muted" style={{ fontSize: '0.85rem' }}>
                        <i className="bi bi-telephone-fill text-primary me-2"></i>
                        Primary
                      </span>
                      <span className="fw-medium" style={{ fontSize: '0.85rem' }}>{personal.mobileNo || '-'}</span>
                    </div>
                    {personal.altMobileNo && (
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className="text-muted" style={{ fontSize: '0.85rem' }}>
                          <i className="bi bi-telephone text-primary me-2"></i>
                          Alternate
                        </span>
                        <span className="fw-medium" style={{ fontSize: '0.85rem' }}>{personal.altMobileNo}</span>
                      </div>
                    )}
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="text-muted" style={{ fontSize: '0.85rem' }}>
                        <i className="bi bi-calendar-event text-primary me-2"></i>
                        DOB
                      </span>
                      <span className="fw-medium" style={{ fontSize: '0.85rem' }}>{personal.dateOfBirth || '-'}</span>
                    </div>
                    <div className="d-flex justify-content-between align-items-center">
                      <span className="text-muted" style={{ fontSize: '0.85rem' }}>
                        <i className="bi bi-heart-fill text-primary me-2"></i>
                        Status
                      </span>
                      <span className="badge bg-primary" style={{ fontSize: '0.7rem' }}>
                        {personal.maritalStatus || 'Not Set'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Address & KYC */}
            <div className="col-md-8">
              <div className="p-4">
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h5 className="mb-0 fw-bold" style={{ color: '#2c3e50' }}>
                    <i className="bi bi-geo-alt-fill text-primary me-2"></i>
                    Address & Verification
                  </h5>
                  <button 
                    className="btn btn-sm btn-outline-primary" 
                    onClick={() => setShowAddressKycModal(true)}
                    style={{ borderRadius: '8px', fontWeight: '600' }}
                  >
                    <i className="bi bi-pencil me-1"></i>
                    Edit
                  </button>
                </div>

                <div style={styles.sectionCard}>
                  <h6 className="text-uppercase fw-semibold mb-3" style={{ fontSize: '0.75rem', color: '#667eea', letterSpacing: '1px' }}>
                    <i className="bi bi-house-door me-2"></i>
                    Residential Address
                  </h6>
                  <div className="row">
                    <DetailItem label="Room/Flat No" value={address.roomNo} size={6} />
                    <DetailItem label="Street/Locality" value={address.street} size={6} />
                    <DetailItem label="City" value={address.city} size={4} />
                    <DetailItem label="State" value={address.state} size={4} />
                    <DetailItem label="ZIP Code" value={address.zipCode} size={4} />
                  </div>
                </div>

                <div style={styles.sectionCard}>
                  <h6 className="text-uppercase fw-semibold mb-3" style={{ fontSize: '0.75rem', color: '#667eea', letterSpacing: '1px' }}>
                    <i className="bi bi-shield-check me-2"></i>
                    KYC Information
                  </h6>
                  <div className="row">
                    <DetailItem label="ID Type" value={kyc.idType?.toUpperCase()} size={4} boldLabel />
                    <DetailItem label="ID Number" value={kyc.idNumber} size={4} />
                    <DetailItem label="Name as per ID" value={kyc.fullNameAsPerId} size={12} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Tabs Section */}
          <div className="border-top">
            <div className="px-4 pt-3" style={{ background: '#fafafa' }}>
              <div className="d-flex gap-2 overflow-auto">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    style={activeTab === tab.id ? styles.tabButtonActive : styles.tabButton}
                    onClick={() => setActiveTab(tab.id)}
                    onMouseOver={(e) => {
                      if (activeTab !== tab.id) {
                        e.currentTarget.style.color = '#667eea';
                      }
                    }}
                    onMouseOut={(e) => {
                      if (activeTab !== tab.id) {
                        e.currentTarget.style.color = '#6c757d';
                      }
                    }}
                  >
                    <i className={`bi ${tab.id === 'policy' ? 'bi-file-earmark-medical' : tab.id === 'nominee' ? 'bi-people' : 'bi-bank'} me-2`}></i>
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4">
              {tabs.map((tab) => (
                <div
                  key={tab.id}
                  className={activeTab === tab.id ? 'd-block' : 'd-none'}
                >
                  {tab.component}
                </div>
              ))}
            </div>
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
                <Form.Select {...nomineeForm.register('gender')}>
                  <option value="">Select Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </Form.Select>
              </div>
              <div className="col-md-6 mb-3">
                <Form.Label>Marital Status</Form.Label>
                <Form.Select {...nomineeForm.register('maritalStatus')}>
                  <option value="">Select Status</option>
                  <option value="single">Single</option>
                  <option value="married">Married</option>
                  <option value="divorced">Divorced</option>
                  <option value="widowed">Widowed</option>
                </Form.Select>
              </div>
              <div className="col-md-12 mb-3">
                <Form.Label>Address</Form.Label>
                <Form.Control type="text" {...nomineeForm.register('address')} />
              </div>
            </div>

            <h6 className="mt-4 mb-3 border-top pt-3">Bank Details (For Future Claims)</h6>
            <div className="row">
              <div className="col-md-6 mb-3">
                <Form.Label>Account Holder Name</Form.Label>
                <Form.Control type="text" {...nomineeForm.register('bankAccountHolderName')} />
              </div>
              <div className="col-md-6 mb-3">
                <Form.Label>Bank Name</Form.Label>
                <Form.Control type="text" {...nomineeForm.register('bankBankName')} />
              </div>
              <div className="col-md-4 mb-3">
                <Form.Label>Account Number</Form.Label>
                <Form.Control type="text" {...nomineeForm.register('bankAccountNumber')} />
              </div>
              <div className="col-md-4 mb-3">
                <Form.Label>IFSC Code</Form.Label>
                <Form.Control type="text" {...nomineeForm.register('bankIfscCode')} />
              </div>
              <div className="col-md-4 mb-3">
                <Form.Label>Branch Name</Form.Label>
                <Form.Control type="text" {...nomineeForm.register('bankBranchName')} />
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