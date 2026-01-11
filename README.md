# 🏥 ClaimWise - Automated Health Insurance Claim Processing System

**ClaimWise** is a comprehensive health insurance claim processing platform that automates the entire claim lifecycle for insurance providers. It digitizes claim submission, validates eligibility against policy rules, manages multi-level approvals, and provides real-time analytics. The system significantly reduces manual intervention, accelerates claim settlement, and ensures compliance with regulatory standards. Built on a secure architecture, ClaimWise supports role-based access for policyholders and administrators, integrates with payment systems for seamless payouts, and includes advanced features like fraud detection and automated eligibility checking.

---

## 🛠️ Tech Stack

| Category | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | `React 19.2.0` | Core UI library for building the application. |
| **Routing** | `React Router DOM 7.9.6` | Manages navigation and view changes. |
| **Styling** | `React Bootstrap 2.10.10` + `Bootstrap 5.3.8` | Component library and responsive design framework. |
| **UI Components** | `Material-UI 7.3.5` | Advanced UI components and icons. |
| **Form Management** | `react-hook-form 7.68.0` | Performant form validation and state management. |
| **API Calls** | `Axios 1.13.2` | Promise-based HTTP client for data fetching. |
| **Mock Database** | `json-server` | RESTful API for development and testing. |
| **Build Tool** | `Vite` | Fast development environment and optimized builds. |
| **Icons** | `react-bootstrap-icons`, `react-icons`, `@mui/icons-material` | Comprehensive icon libraries. |
| **Notifications** | `react-hot-toast 2.6.0` | Toast notifications for user feedback. |

---

## 📦 Prerequisites

1.  **Git** installed ([Download Git](https://git-scm.com/downloads))
2.  **Node.js** (v18 or above recommended) ([Download Node.js](https://nodejs.org/))
3.  **npm** (comes bundled with Node.js)

---

## 🚀 Setup & Development

### 1. Clone the Repository
```bash
git clone https://github.com/rjcts/ClaimWise.git
cd ClaimWise/frontend
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Start the JSON Server (Mock Database)
Open a new terminal and run:
```bash
npx json-server --watch public/db.json --port 5000
```
This starts the mock API server at **http://localhost:5000**

### 4. Start the Development Server
In another terminal, run:
```bash
npm run dev
```
The application will be available at: **http://localhost:5173**

---

## 🗄️ Database Structure

The application uses `json-server` with `db.json` containing:

- **users**: Policyholders and admin user accounts with authentication details
- **allPolicies**: Insurance policy templates and configurations
- **allClaims**: Submitted claims with full details (billing, treatment, hospital, documents)
- **allTransactions**: Payment transactions and payout history
- **preExistingDiseases**: Medical conditions database for eligibility validation

---

## 🗺️ Application Routes & Features

The application uses `react-router-dom` to manage navigation between Public (unauthenticated), Policyholder, and Admin portals.

### 1. Public / Authentication Routes

| Path | Component | Description |
| :--- | :--- | :--- |
| `/` | `Login` | Main login page for Policyholders and Admins. |
| `/register` | `RegistrationPage` | Multi-step policyholder registration (6 steps: Personal Details, Policy, Nominee, Payout, Account Setup, Review). |
| `/forgot-password` | `ForgotPassword` | Initiate password reset process. |
| `/reset-password` | `ResetPassword` | Complete password reset using token/link. |
| `/update-password` | `UpdatePassword` | Change password functionality. |

### 2. Policyholder Portal (`/policyholder/*`)

Requires policyholder authentication. Nested under `<PolicyholderHomepage />` layout.

| Path | Component | Description |
| :--- | :--- | :--- |
| `/policyholder` | `Dashboard` | Dashboard with policy summary, claims overview, and quick actions. |
| `/policyholder/profile` | `Profile` | View/edit profile with tabs: Personal Details, Policies, Nominees, Payout Methods. |
| `/policyholder/policies` | `PolicyList` | View all registered policies. |
| `/policyholder/policies/:policyNumber` | `PolicyOverview` | Detailed policy view with coverage, terms, and exclusions. |
| `/policyholder/claims` | `ClaimsList` | View all submitted claims with status tracking. |
| `/policyholder/claims/:claimId` | `ClaimOverview` | Detailed claim view with timeline and documents. |
| `/policyholder/apply-claim` | `ApplyClaimDashboard` | Multi-step claim submission (5 steps: Patient Identity, Hospitalization, Expenses, Document Upload, Review). |
| `/policyholder/transactions` | `TransactionsList` | View all transactions and payouts. |
| `/policyholder/transactions/:transactionId` | `TransactionOverview` | Detailed transaction information. |
| `/policyholder/notifications` | `NotificationList` | System notifications and alerts. |
| `/policyholder/settings/notifications` | `NotificationSettings` | Configure notification preferences. |

### 3. Admin Portal (`/admin/*`)

Requires admin authentication. Nested under `<AdminHomepage />` layout.

| Path | Component | Description |
| :--- | :--- | :--- |
| `/admin` | `AdminDashboard` | Central dashboard with real-time statistics: Total Claims, Pending/Approved/Rejected counts, Total Payout amount, Recent Claims list. |
| `/admin/policyholders` | `PolicyholderDashboard` | Manage and search all policyholders. |
| `/admin/policyholders/:policyholderId` | `AdminPolicyholderOverview` | Detailed policyholder view with policies and claim history. |
| `/admin/policies` | `PolicyDashboard` | Manage policy templates with dynamic rules and exclusions. |
| `/admin/policies/:policyNumber` | `(Future)` | Individual policy management. |
| `/admin/claims` | `ClaimsDashboard` | Queue for processing claims with filters and search. |
| `/admin/claims/:claimId` | `ClaimApprovalWorkflow` | **4-step claim approval process**: <br>1. Basic Details (policy, policyholder, hospital, treatment, billing)<br>2. Rule Checking (automated eligibility validation with 7 rules)<br>3. Document Verification (attached files review)<br>4. Final Review (approve/reject decision with amount adjustment). |
| `/admin/payouts` | `PayoutDashboard` | Manage payment transactions with Process/Reject functionality. Updates transaction status and processes payments. |
| `/admin/notifications` | `NotificationList` | View system-wide notifications. |

---

## ✨ Key Features

### For Policyholders:
- **Multi-step Registration**: Complete onboarding with personal details, policy selection, nominee addition, and payout setup
- **Claim Submission**: Guided 5-step process for submitting claims with document uploads
- **Real-time Tracking**: Monitor claim status and approval progress
- **Policy Management**: View coverage details, terms, exclusions, and remaining balance
- **Transaction History**: Track all payouts and financial transactions
- **Profile Management**: Update personal information, nominees, and payout methods

### For Administrators:
- **Real-time Dashboard**: Live statistics on claims, payouts, and pending reviews
- **Automated Eligibility Checking**: 7-rule validation system that checks:
  1. Policy Status (Active/Inactive)
  2. Coverage Period (admission date within policy validity)
  3. Waiting Period (policy start date + waiting period days)
  4. Duplicate Claims Detection
  5. Sum Insured Balance (sufficient funds)
  6. Room Rent Limits (per-day compliance)
  7. Co-pay Calculation (percentage-based deduction)
- **4-step Approval Workflow**: Structured review process with verification checkpoints
- **Payment Processing**: Process or reject transactions with reasons and UTR tracking
- **Policyholder Management**: Comprehensive view of user profiles, policies, and claims
- **Policy Template Management**: Configure coverage amounts, co-pay, room rent limits, waiting periods

### Technical Features:
- **Loading States**: 5-second processing animation for eligibility checks
- **Form Validation**: react-hook-form integration with real-time validation
- **Dynamic Data Rendering**: All pages fetch from JSON server with proper error handling
- **Responsive Design**: Bootstrap-based responsive layout for all screen sizes
- **Toast Notifications**: User feedback for all actions (success/error/info)
- **Currency Formatting**: Indian Rupee (₹) formatting throughout the application
- **Date Formatting**: Consistent date display in Indian locale

---

## 🏗️ Project Structure

```
ClaimWise/
├── frontend/
│   ├── public/
│   │   └── db.json                 # Mock database with users, policies, claims, transactions
│   ├── src/
│   │   ├── components/
│   │   │   ├── admin/
│   │   │   │   ├── AdminHomepage.jsx
│   │   │   │   ├── Navbar.jsx
│   │   │   │   ├── Footer.jsx
│   │   │   │   ├── dashboard/
│   │   │   │   │   └── AdminDashboard.jsx
│   │   │   │   ├── claims/
│   │   │   │   │   ├── ClaimsDashboard.jsx
│   │   │   │   │   ├── ClaimApprovalWorkflow.jsx
│   │   │   │   │   ├── AdminClaimOverview.jsx
│   │   │   │   │   └── steps/
│   │   │   │   │       ├── BasicDetailsStep.jsx
│   │   │   │   │       ├── RuleCheckingStep.jsx
│   │   │   │   │       ├── DocumentVerificationStep.jsx
│   │   │   │   │       └── FinalReviewStep.jsx
│   │   │   │   ├── payouts/
│   │   │   │   │   └── PayoutDashboard.jsx
│   │   │   │   ├── policy/
│   │   │   │   │   └── PolicyDashboard.jsx
│   │   │   │   └── policyholder/
│   │   │   │       ├── PolicyholderDashboard.jsx
│   │   │   │       └── AdminPolicyholderOverview.jsx
│   │   │   ├── policyholder/
│   │   │   │   ├── PolicyholderHomepage.jsx
│   │   │   │   ├── NavBar.jsx
│   │   │   │   ├── Footer.jsx
│   │   │   │   ├── dashboard/
│   │   │   │   │   ├── Dashboard.jsx
│   │   │   │   │   └── Hero.jsx
│   │   │   │   ├── registration/
│   │   │   │   │   ├── RegistrationPage.jsx
│   │   │   │   │   └── steps/ (6 registration steps)
│   │   │   │   ├── claim-submission/
│   │   │   │   │   ├── ApplyClaimDashboard.jsx
│   │   │   │   │   └── steps/ (5 claim submission steps)
│   │   │   │   ├── claims/
│   │   │   │   │   ├── ClaimsList.jsx
│   │   │   │   │   └── ClaimOverview.jsx
│   │   │   │   ├── policy/
│   │   │   │   │   ├── PolicyList.jsx
│   │   │   │   │   └── PolicyOverview.jsx
│   │   │   │   ├── profile/
│   │   │   │   │   └── Profile.jsx (with 4 tabs)
│   │   │   │   └── transactions/
│   │   │   │       ├── TransactionsList.jsx
│   │   │   │       └── TransactionOverview.jsx
│   │   │   └── common/
│   │   │       ├── Login.jsx
│   │   │       ├── ForgotPassword.jsx
│   │   │       ├── ResetPassword.jsx
│   │   │       ├── UpdatePassword.jsx
│   │   │       └── notifications/
│   │   │           ├── NotificationList.jsx
│   │   │           └── NotificationSettings.jsx
│   │   ├── contexts/
│   │   │   └── AuthContext.jsx
│   │   ├── utils/
│   │   │   ├── formatters.js
│   │   │   ├── generators.js
│   │   │   └── useAllPolicies.js
│   │   ├── constants/
│   │   │   └── mockProfileData.js
│   │   ├── App.jsx
│   │   ├── router.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   ├── vite.config.js
│   └── eslint.config.js
└── README.md
```

---

## 🔑 Default Login Credentials

### Admin Account:
- **Email**: `admin@claimwise.com`
- **Password**: `Admin@123`

### Policyholder Account:
- **Email**: `john.doe@example.com`
- **Password**: `John@123`

---

## 📡 API Endpoints (JSON Server)

Base URL: `http://localhost:5000`

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/users` | GET | Fetch all users (policyholders and admins) |
| `/users?id={id}` | GET | Fetch user by ID |
| `/users?emailId={email}` | GET | Fetch user by email (login) |
| `/users?role=user` | GET | Fetch all policyholders |
| `/allPolicies` | GET | Fetch all policy templates |
| `/allPolicies?policyNumber={number}` | GET | Fetch policy by number |
| `/allClaims` | GET | Fetch all claims |
| `/allClaims?claimId={id}` | GET | Fetch claim by ID |
| `/allClaims?policyholderId={id}` | GET | Fetch claims by policyholder |
| `/allClaims/{id}` | PUT | Update claim (approval workflow) |
| `/allTransactions` | GET | Fetch all transactions |
| `/allTransactions?transactionId={id}` | GET | Fetch transaction by ID |
| `/allTransactions/{id}` | PUT | Update transaction (process/reject payment) |
| `/preExistingDiseases` | GET | Fetch medical conditions database |

---

## 🎯 Development Workflow

### Running the Application:
1. **Terminal 1** - Start JSON Server:
   ```bash
   cd frontend
   npx json-server --watch public/db.json --port 5000
   ```

2. **Terminal 2** - Start Vite Dev Server:
   ```bash
   cd frontend
   npm run dev
   ```

3. **Access**:
   - Frontend: http://localhost:5173
   - API: http://localhost:5000

### Building for Production:
```bash
npm run build
```
Production files will be generated in the `dist/` directory.

### Preview Production Build:
```bash
npm run preview
```

---

## 🧪 Testing the Application

### Test Claim Approval Workflow:
1. Login as **Admin** (`admin@claimwise.com`)
2. Navigate to **Admin Dashboard** → View pending claims
3. Click on any pending claim to open **Approval Workflow**
4. **Step 1**: Review basic details (policy, policyholder, hospital, treatment)
5. **Step 2**: Click "🔍 Run Eligibility Check" → Wait 5 seconds for processing → View 7 validation results
6. **Step 3**: Verify attached documents
7. **Step 4**: Make final decision (approve/reject) → Submit

### Test Payment Processing:
1. In Admin portal, go to **Payouts Dashboard**
2. Find a pending transaction
3. Click **Process** → Watch progress bar → Transaction status updates to "Success"
4. Or click **Reject** → Enter reason → Transaction marked as "Rejected"

---

We’re working together on this project, so please follow these steps when contributing:

1.  **Clone the repository directly** (no fork needed):
    ```bash
    git clone [https://github.com/rjcts/ClaimWise.git](https://github.com/rjcts/ClaimWise.git)
    ```

2.  **Create a new branch** for your feature:
    ```bash
    git checkout -b feature/your-feature-name
    ```

3.  **Make your changes** and commit using [Conventional Commits](https://www.conventionalcommits.org/):
    ```bash
    git add .
    git commit -m "feat: add eligibility checking with 7 validation rules"
    git commit -m "fix: resolve payment processing error"
    git commit -m "docs: update README with new features"
    ```

4.  **Push your branch**:
    ```bash
    git push origin feature/your-feature-name
    ```

5.  **Open a Pull Request** to merge into `main` branch

6.  **Request code review** from team members

7.  **Merge after approval**

---

## 📝 Recent Updates (January 2026)

- ✅ Implemented 4-step claim approval workflow with automated eligibility checking
- ✅ Added 7-rule validation system (policy status, coverage period, waiting period, duplicates, balance, room rent, co-pay)
- ✅ Integrated 5-second loading animation for eligibility checks
- ✅ Built payment processing dashboard with process/reject functionality
- ✅ Created real-time admin dashboard with dynamic statistics
- ✅ Implemented comprehensive policyholder and policy management
- ✅ Added document verification step with file size formatting
- ✅ Built multi-step registration and claim submission flows
- ✅ Integrated React Bootstrap 2.10.10 for UI components
- ✅ Set up json-server mock database with full CRUD operations

---

## 🚧 Future Enhancements

- [ ] Add duplicate claim detection logic in eligibility checking
- [ ] Implement document OCR for automated data extraction
- [ ] Add email notifications for claim status changes
- [ ] Build analytics dashboard with charts and graphs
- [ ] Implement fraud detection scoring system
- [ ] Add bulk claim processing capability
- [ ] Create API integration with real payment gateways
- [ ] Implement role-based permissions (Super Admin, Approver, Viewer)
- [ ] Add claim notes and internal comments feature
- [ ] Build audit log for all admin actions

---

## 📄 License

This project is private and intended for internal use only.

---

## 👥 Team

**ClaimWise Development Team**
- Built with ❤️ using React, Bootstrap, and Vite

---

## 📧 Support

For questions or issues, please contact the development team or create an issue in the repository.

---

**Happy Coding! 🚀**