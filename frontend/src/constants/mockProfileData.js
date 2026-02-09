
// mockdata
export const mockProfileData = {
  account: { emailId: "john.doe@example.com" },
  personal: {
    name: { firstName: "John", middleName: "A.", lastName: "Doe" },
    dateOfBirth: "1985-06-15", gender: "Male", maritalStatus: "Married",
    mobileNo: "+1-555-1234567", altMobileNo: "+1-555-9876543",
    address: { roomNo: "Apt 4B", streeet: "123 Main St", city: "Anytown", state: "CA", zipCode: "90210" },
    kyc: { idType: "Passport", idNumber: "P987654321", fullNameAsPerId: "John Adrian Doe" },
    photo: "https://tse4.mm.bing.net/th/id/OIP.Kk4i-k-7bOfsgPv0SJtj5AHaHa?w=185&h=185&c=7&r=0&o=7&cb=ucfimg2&dpr=1.5&pid=1.7&rm=3&ucfimg=1"
  },
  nominee: {
    name: "Jane Doe",
    relation: "Spouse",
    gender: "Female",
    dob: "1988-03-20",
    maritalStatus: "Married",
    contactNo: "+1-555-2223333",
    address: "Apt 4B, 123 Main St, Anytown, CA, 90210",
  },
  beneficiaries: [
    { name: "Billy Doe", relation: "Son", contactNo: "+1-555-4445555", dob: "2010-11-01", gender: "Male", address: "Same as Primary" },
    { name: "Sarah Doe", relation: "Daughter", contactNo: "+1-555-6667777", dob: "2012-07-25", gender: "Female", address: "Same as Primary" },
  ],
  registeredPolicies: [{
    policyNumber: "HLT-FAM-5541",
    policyName: "Family Floater Plus",
    status: "Active",
    sumInsuredType: "Floater",
    totalSumInsured: 1500000,
    remainingBalance: 1500000,
    validity: {
      startDate: "2024-01-01",
      endDate: "2024-12-31"
    },
    insuredMembers: [
      {
        memberId: "BEN-002",
        name: "Laxmi Iyer",
        relationship: "Mother",
        dob: "1970-08-15",
        preExistingDiseases: ["Diabetes"]
      }
    ]
  }],
  payoutDetails: {
    accountHolderName: "John A. Doe",
    bankName: "First National Bank",
    accountNumber: "9876543210",
    ifscCode: "FNBK0001234",
    branchName: "Anytown Branch"
  }
};
