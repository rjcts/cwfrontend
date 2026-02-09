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
| **Data Visualization** | `Chart.js 4.5.1` + `react-chartjs-2` | Interactive charts for Admin Analytics. |
| **Reporting** | `jspdf 4.0.0` + `jspdf-autotable` | Client-side PDF generation for reports. |
| **Utilities** | `uuid 13.0.0` | Unique identifier generation. |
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

## 🔌 Environment & Modes

ClaimWise can run in two modes during development:

1) Real Backend API (default)
- Base URL is controlled by the environment variable `VITE_API_URL`
- Default: `http://localhost:9090`
- Configure a local `.env` file in `frontend/`:

```bash
# frontend/.env.local
VITE_API_URL=http://localhost:9090
```

2) Mock API (json-server)
- Useful for quick demos and offline development
- Start with:
```bash
npx json-server --watch public/db.json --port 5000
```
- Then set:
```bash
# frontend/.env.local
VITE_API_URL=http://localhost:5000
```

When `VITE_API_URL` points to `9090`, the app uses microservice endpoints (user-api, policy-api, claim-api, transaction-api, etc.). When it points to `5000`, endpoints should be adapted to match the JSON server routes.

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
| `/admin/claims` | `ClaimsDashboard` | Queue for processing claims with filters (Pending/Transaction Pending/Success/Rejected/Fraud) and search. Only shows "Review Claim" button for Pending status. |
| `/admin/claims/:claimId/overview` | `AdminClaimOverview` | Detailed claim view with conditional buttons: "Review Claim" for Pending status, "Back" for Transaction Pending/Success/Rejected. |
| `/admin/claims/:claimId` | `ClaimApprovalWorkflow` | **4-step claim approval process**: <br>1. **Basic Details** - Verify policy, policyholder, hospital, treatment, billing (3 required checkboxes)<br>2. **Rule Checking** - Automated eligibility validation with 5-second processing (3 required checkboxes + mandatory eligibility check)<br>3. **Document Verification** - Review attached files (3 required checkboxes)<br>4. **Final Review** - Approve & Forward to Payment OR Reject with reason. Includes fraud flagging option. |
| `/admin/payouts` | `PayoutDashboard` | **Two-step payment processing**: Process pending transactions with editable payment amounts, generate UTR numbers, or reject with reasons. Updates both transaction and claim status. |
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
- **Automated Eligibility Checking**: Comprehensive validation system with 5-second processing animation that validates:
  1. Policy Status (Active/Inactive)
  2. Coverage Period (admission date within policy validity)
  3. Waiting Period (policy start date + waiting period days)
  4. Sum Insured Balance (sufficient funds)
  5. Room Rent Limits (per-day compliance)
  6. Co-pay Calculation (percentage-based deduction)
  7. Pre-existing Disease Coverage (waiting period validation)
- **4-step Approval Workflow with Enhanced Validation**:
  - **Step 1 - Basic Details**: 3 required checkboxes (Policyholder Verified, Amount Verified, Date Verified)
  - **Step 2 - Rule Checking**: 3 required checkboxes + Mandatory "Run Eligibility" button with 5-second delay
  - **Step 3 - Document Verification**: 3 required checkboxes (Medical Reports, Bills, Supporting Documents)
  - **Step 4 - Final Review**: Two-option decision process:
    - **Approve & Forward to Payment**: Enter approved amount → Status becomes "Transaction Pending" → Creates transaction entry → Appears in Payout Dashboard
    - **Reject Claim**: Enter rejection reason → Status becomes "Rejected" immediately
- **Fraud Detection**: Flag suspicious claims as fraud with risk levels and observations. Fraud claims automatically set to "Rejected" status.
- **Two-Step Payment Processing**:
  - **Step 1 (Approval Workflow)**: Approve claim → Status: "Transaction Pending" → Transaction created
  - **Step 2 (Payout Dashboard)**: 
    - **Process Payment**: Edit payment amount → Generate UTR → Status: "Success"
    - **Reject Payment**: Enter rejection reason → Status: "Rejected"
- **Analytics & Reporting**: 
  - **Fraud Analytical Dashboard**: Visual insights with Chart.js
    - **Trend Analysis**: Line charts showing fraud trends over time
    - **Distribution**: Pie charts for severity (Low, Medium, High, Critical)
    - **Status Tracking**: Bar charts for handling status (Investigating, Confirmed, Rejected)
    - **PDF Reports**: Generate and download detailed fraud reports using `jspdf`
- **Conditional UI Elements**: 
  - Review button only appears for "Pending" status claims
  - View button for Transaction Pending/Success/Rejected claims
  - Color-coded status badges (Blue: Transaction Pending, Green: Success, Red: Rejected, Orange: Fraud)
- **Payment Processing**: Editable payment amounts, UTR number generation, full audit trail with timestamps
- **Policyholder Management**: Comprehensive view of user profiles, policies, and claims
- **Policy Template Management**: Configure coverage amounts, co-pay, room rent limits, waiting periods

### Technical Features:
- **Enhanced Form Validation**: 
  - Required checkbox validations across all approval steps
  - Custom checkbox styling (1.25rem size, primary colors, focus states)
  - Real-time error messages below each field
  - Conditional validation based on user selections
  - Mandatory eligibility check before proceeding to next step
- **Loading States & Animations**: 
  - 5-second processing animation for eligibility checks (increased from 2 seconds)
  - Progress bars for payment processing
  - Loading spinners for data fetching
- **Status Management**: Complete claim lifecycle tracking
  - **Pending** → Initial state after submission
  - **Transaction Pending** → After approval, awaiting payment processing
  - **Success** → Payment completed successfully
  - **Rejected** → Claim denied (from approval or payment stage)
  - **Fraud** → Flagged as fraudulent activity
- **Two-Step Approval & Payment Workflow**:
  ```
  Claim Submitted (Pending)
        ↓
  Admin Reviews → Approves → Transaction Pending + Transaction Created
        ↓
  Payout Dashboard → Process Payment → Success (with UTR)
                  → Reject Payment → Rejected (with reason)
  ```
- **Form Validation**: react-hook-form integration with real-time validation and error handling
- **Dynamic Data Rendering**: All pages fetch from JSON server with proper error handling
- **Responsive Design**: Bootstrap-based responsive layout for all screen sizes
- **Toast Notifications**: 
  - Success: "✓ Claim approved and forwarded to Payment Dashboard! Status: Transaction Pending"
  - Error: "✗ Claim has been rejected. Policyholder will be notified."
  - Info: Fraud flagging confirmations and processing updates
- **Currency Formatting**: Indian Rupee (₹) formatting throughout the application
- **Date Formatting**: Consistent date display in Indian locale (DD/MM/YYYY)
- **Audit Trail**: Complete tracking of all actions with timestamps, user info, and reasons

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
│   │   │   │   ├── analytics/
│   │   │   │   │   └── OverallAnalyticsDashboard.jsx
│   │   │   │   ├── fraud/
│   │   │   │   │   ├── FraudDashboard.jsx
│   │   │   │   │   └── FraudPDFService.jsx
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
│   │   ├── config/
│   │   │   └── apiConfig.js        # Centralized API endpoint configuration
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

## 📡 Backend API (Microservices)

Base URL: `${VITE_API_URL}` (default `http://localhost:9090`)

Endpoints are centralized in `src/config/apiConfig.js` and grouped by domain:

- AUTH
  - `POST /user-api/auth/login`
- USERS
  - `GET /user-api/users`
  - `GET /user-api/users/{id}`
  - `GET /user-api/users/userId/{userId}`
  - `POST /user-api/users`
  - `PATCH /user-api/users/{id}`
  - `PUT /user-api/users/{id}/update-password`
- POLICIES
  - `GET /policy-api/policies`
  - `GET /policy-api/policies/{id}`
  - `GET /policy-api/policies/number/{policyNumber}`
  - `POST /policy-api/policies`
  - `PUT /policy-api/policies/{id}`
  - `DELETE /policy-api/policies/{id}`
- CLAIMS
  - `GET /claim-api/claims`
  - `GET /claim-api/claims/claim-id/{claimId}`
  - `GET /claim-api/claims/policyholder/{policyholderId}`
  - `POST /claim-api/claims`
  - `PUT /claim-api/claims/{id}`
  - `DELETE /claim-api/claims/{id}`
  - `POST /claim-api/claims/{claimId}/eligibility`
  - `PUT /claim-api/claims/{claimId}/approve`
  - `PUT /claim-api/claims/{claimId}/reject`
- TRANSACTIONS
  - `GET /transaction-api/transactions`
  - `GET /transaction-api/transactions/{id}`
  - `GET /transaction-api/transactions/transaction-id/{transactionId}`
  - `POST /transaction-api/transactions`
  - `PUT /transaction-api/transactions/{id}`
  - `DELETE /transaction-api/transactions/{id}`
  - `GET /transaction-api/transactions/policyholder/{id}`
  - `PUT /transaction-api/transactions/admin/{id}/approve` (no body)
  - `PUT /transaction-api/transactions/admin/{id}/reject` (body: `{rejectionReason}`)
- FRAUDS
  - `GET /fraud-api/frauds`
  - `GET /fraud-api/frauds/{id}`
  - `GET /fraud-api/frauds/user/{userId}`
  - `POST /fraud-api/frauds`
  - `PUT /fraud-api/frauds/{id}/confirm`
  - `PUT /fraud-api/frauds/{id}/reject`
- RULES
  - `GET /rule-api/rules`
  - `GET /rule-api/rules/{id}`
  - `POST /rule-api/rules`
  - `PUT /rule-api/rules/{id}`
  - `DELETE /rule-api/rules/{id}`

Important implementation details:
- Payout Dashboard uses a two-step flow for approve/reject:
  1. Fetch by `transactionId` (string) → `GET /transaction-api/transactions/transaction-id/{transactionId}`
  2. Extract numeric `id` from response
  3. Call Approve/Reject using the numeric `id`
- Hero Dashboard fetches claims via `GET /claim-api/claims/policyholder/{userId}` and treats statuses case-insensitively (e.g., `success`, `pending`).
- Final Review step applies conditional validation:
  - Approve → amount required (> 0) and cannot exceed total bill
  - Reject → amount validation disabled; rejection reason required

---

## 🧩 Key Components & Responsibilities

### Admin Components

#### ClaimApprovalWorkflow.jsx
**Purpose**: Multi-step claim approval process with automated validation
- **State Management**: Tracks active step, approval data, eligibility results, claim/policy data
- **Key Functions**:
  - `handleFinalSubmit()`: Processes approve/reject decisions
    - Approve → Sets status to "Transaction Pending" + Creates transaction entry
    - Reject → Sets status to "Rejected" with reason
  - `handleFraudSubmit()`: Flags claims as fraud (status: "Rejected" with fraudFlag)
  - `onStepSubmit()`: Validates and progresses through workflow steps
- **Child Components**: BasicDetailsStep, RuleCheckingStep, DocumentVerificationStep, FinalReviewStep
- **Data Flow**: Fetches claim/policy/policyholder → Validates → Updates claim → Navigates to dashboard

#### FinalReviewStep.jsx
**Purpose**: Final decision interface with two-option workflow
- **Features**:
  - Dropdown: "Approve & Forward to Payment" vs "Reject Claim"
  - Dynamic validation: Amount required for approve, reason required for reject
  - Conditional UI: Info boxes explain each action's workflow
  - Dynamic button: Green "✓ Approve" or Red "✗ Reject"
- **Integration**: Uses React Hook Form with conditional validation rules

#### PayoutDashboard.jsx
**Purpose**: Process approved claims and disburse payments
- **State**: `paymentAmount` for editable payment amounts
- **Key Functions**:
  - `processPayment()`: 
    - Validates amount > 0
    - Generates UTR number
    - Updates transaction status → "success"
    - Updates claim status → "Success"
    - Records payment amount and date
  - `rejectPayment()`:
    - Updates transaction status → "rejected"
    - Updates claim status → "Rejected"
    - Sets approved amount to 0
    - Records rejection reason
- **UI**: Payment modal with editable amount, bank details, dual action buttons

#### ClaimsDashboard.jsx
**Purpose**: Display all claims with filtering and search
- **Features**:
  - Status filters: Pending, Transaction Pending, Success, Rejected
  - Color-coded badges: Blue (Transaction Pending), Green (Success), Red (Rejected), Orange (Fraud)
  - Conditional buttons: "Review Claim" only for Pending, "View" for others
- **Data Flow**: Fetches all claims → Filters by status → Renders table with actions

#### BasicDetailsStep.jsx / RuleCheckingStep.jsx / DocumentVerificationStep.jsx
**Purpose**: Individual approval steps with validation
- **Common Pattern**:
  - 3 required checkboxes per step
  - Custom checkbox styling (1.25rem, primary colors)
  - Form validation with error messages
  - Notes/comments textarea
- **RuleCheckingStep Specifics**:
  - `handleFormSubmit()`: Validates eligibility check was run
  - `runEligibilityCheck()`: 5-second delay + automated validation
  - Displays 7 validation results with pass/fail indicators

### Policyholder Components

#### ApplyClaimDashboard.jsx
**Purpose**: 5-step claim submission workflow
- **Steps**: Patient Identity → Hospitalization → Expenses → Documents → Review
- **Features**: Progress indicator, validation, document upload, final submission

#### ClaimsList.jsx / ClaimOverview.jsx
**Purpose**: View submitted claims and track status
- **Features**: Status badges, timeline view, document links, transaction details

#### Dashboard.jsx
**Purpose**: Policyholder overview with statistics
- **Features**: Policy summary cards, recent claims, quick actions

### Common Components

#### Login.jsx
**Purpose**: Authentication for both policyholders and admins
- **Validation**: Email and password required
- **Routing**: Redirects to appropriate portal based on role

#### AuthContext.jsx
**Purpose**: Global authentication state management
- **Features**: Login/logout, current user, role-based access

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

## 🔄 Complete Claim Lifecycle Workflow

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        POLICYHOLDER JOURNEY                             │
├─────────────────────────────────────────────────────────────────────────┤
│  1. Login to Policyholder Portal                                        │
│  2. Navigate to "Apply Claim"                                           │
│  3. Complete 5-step claim submission:                                   │
│     → Patient Identity                                                  │
│     → Hospitalization Details                                           │
│     → Expenses & Settlement                                             │
│     → Document Upload                                                   │
│     → Review & Submit                                                   │
│  4. Claim Status: PENDING                                               │
│  5. Wait for admin review...                                            │
└─────────────────────────────────────────────────────────────────────────┘
                                    ↓
┌─────────────────────────────────────────────────────────────────────────┐
│                    ADMIN APPROVAL WORKFLOW (4 Steps)                    │
├─────────────────────────────────────────────────────────────────────────┤
│  STEP 1: Basic Details Verification                                     │
│    ✓ Verify policyholder information                                   │
│    ✓ Verify claimed amount                                             │
│    ✓ Verify admission/discharge dates                                  │
│    → All 3 checkboxes required                                         │
│                                                                         │
│  STEP 2: Rule Checking & Eligibility (5-second processing)              │
│    ✓ Click "Run Eligibility Check" button (mandatory)                  │
│    ✓ Wait 5 seconds for automated validation                           │
│    ✓ Review 7 validation results:                                      │
│       1. Policy Status (Active)                                         │
│       2. Coverage Period (admission within validity)                    │
│       3. Waiting Period (policy start + waiting days)                   │
│       4. Sum Insured Balance (sufficient funds)                         │
│       5. Room Rent Limits (per-day compliance)                          │
│       6. Co-pay Calculation (deduction percentage)                      │
│       7. Pre-existing Disease Coverage                                  │
│    ✓ Check all 3 required checkboxes                                   │
│                                                                         │
│  STEP 3: Document Verification                                          │
│    ✓ Verify medical reports                                            │
│    ✓ Verify hospital bills                                             │
│    ✓ Verify supporting documents                                       │
│    → All 3 checkboxes required                                         │
│                                                                         │
│  STEP 4: Final Review & Decision                                        │
│    ┌─────────────────────────────────────────────────────────────┐    │
│    │  OPTION A: Approve & Forward to Payment                      │    │
│    │  • Enter approved amount (required, must be > 0)             │    │
│    │  • Add optional notes                                        │    │
│    │  • Click "✓ Approve & Forward to Payment"                   │    │
│    │  → Claim Status: TRANSACTION PENDING                         │    │
│    │  → Transaction Entry Created in allTransactions              │    │
│    │  → Appears in Payout Dashboard                               │    │
│    └─────────────────────────────────────────────────────────────┘    │
│                            OR                                           │
│    ┌─────────────────────────────────────────────────────────────┐    │
│    │  OPTION B: Reject Claim                                      │    │
│    │  • Enter rejection reason (required)                         │    │
│    │  • Click "✗ Reject Claim"                                   │    │
│    │  → Claim Status: REJECTED (immediately)                      │    │
│    │  → Approved Amount: 0                                        │    │
│    │  → Policyholder Notified                                     │    │
│    └─────────────────────────────────────────────────────────────┘    │
│                            OR                                           │
│    ┌─────────────────────────────────────────────────────────────┐    │
│    │  OPTION C: Flag for Fraud                                    │    │
│    │  • Click "🚨 Flag for Fraud"                                │    │
│    │  • Select risk level (Low/Medium/High/Critical)              │    │
│    │  • Enter observations and fraud type                         │    │
│    │  → Claim Status: REJECTED (with fraud flag)                  │    │
│    └─────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────┘
                                    ↓
              ┌───────────────────────────────────┐
              │   IF APPROVED (Transaction Pending) │
              └───────────────────────────────────┘
                                    ↓
┌─────────────────────────────────────────────────────────────────────────┐
│              PAYMENT PROCESSING (Payout Dashboard)                      │
├─────────────────────────────────────────────────────────────────────────┤
│  Admin navigates to Payout Dashboard                                    │
│  Finds claim with status "Transaction Pending"                          │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────┐      │
│  │  OPTION A: Process Payment                                   │      │
│  │  1. Click "PROCESS" button                                   │      │
│  │  2. Review payment details modal:                            │      │
│  │     → Original claim amount displayed                        │      │
│  │     → Edit payment amount if needed                          │      │
│  │     → View bank account details                              │      │
│  │  3. Click "Process Payment"                                  │      │
│  │  4. Watch 5-second progress bar                              │      │
│  │  5. System automatically:                                    │      │
│  │     → Validates amount > 0                                   │      │
│  │     → Generates UTR number                                   │      │
│  │     → Updates transaction status: SUCCESS                    │      │
│  │     → Updates claim status: SUCCESS                          │      │
│  │     → Records payment amount in claim                        │      │
│  │  → Final Status: SUCCESS ✓                                  │      │
│  └─────────────────────────────────────────────────────────────┘      │
│                            OR                                           │
│  ┌─────────────────────────────────────────────────────────────┐      │
│  │  OPTION B: Reject Payment                                    │      │
│  │  1. Click "REJECT" button                                    │      │
│  │  2. Enter rejection reason (required)                        │      │
│  │  3. System automatically:                                    │      │
│  │     → Updates transaction status: REJECTED                   │      │
│  │     → Updates claim status: REJECTED                         │      │
│  │     → Sets approved amount to 0                              │      │
│  │     → Records rejection reason and date                      │      │
│  │  → Final Status: REJECTED ✗                                 │      │
│  └─────────────────────────────────────────────────────────────┘      │
└─────────────────────────────────────────────────────────────────────────┘
                                    ↓
┌─────────────────────────────────────────────────────────────────────────┐
│                         POLICYHOLDER NOTIFIED                           │
├─────────────────────────────────────────────────────────────────────────┤
│  • Status visible in Claims Dashboard                                   │
│  • Transaction details in Transactions page                             │
│  • Success: Payment received in bank account (UTR provided)             │
│  • Rejected: Reason displayed with appeal option                        │
└─────────────────────────────────────────────────────────────────────────┘
```

### Status Legend:
- 🔵 **PENDING** - Initial state after claim submission
- 🔵 **TRANSACTION PENDING** - Approved by admin, awaiting payment processing
- 🟢 **SUCCESS** - Payment processed and completed
- 🔴 **REJECTED** - Denied at approval or payment stage
- 🟠 **FRAUD** - Flagged as fraudulent activity

---

## 🔒 Validation & Security Features

### Form Validation
- **Required Field Validation**: All critical fields marked with asterisks (*) and validated before submission
- **Checkbox Validation**: All approval steps require checking verification boxes to ensure thorough review
- **Conditional Validation**: 
  - Approval amount required only when approving claims
  - Rejection reason required only when rejecting claims
  - Eligibility check must be run before proceeding from Rule Checking step
- **Amount Validation**: 
  - Payment amounts must be greater than 0
  - Numeric fields prevent invalid characters
  - Currency formatting for all monetary values
- **Real-time Error Display**: Immediate feedback below each field with clear error messages

### Workflow Enforcement
- **Sequential Steps**: Users cannot skip steps in approval or submission workflows
- **Mandatory Checkpoints**: 
  - 3 required checkboxes in Basic Details step
  - 3 required checkboxes + eligibility check in Rule Checking step
  - 3 required checkboxes in Document Verification step
- **Eligibility Check Delay**: 5-second processing ensures admin reviews automated validation results
- **Status-based Actions**: 
  - Review button only visible for Pending claims
  - View button for completed/rejected claims
  - Process/Reject buttons only for Transaction Pending status

### Data Integrity
- **Field Name Consistency**: Fixed fraud flagging to use correct `status` field (not `claimStatus`)
- **Dual Database Updates**: Payment processing updates both transaction and claim records simultaneously
- **Audit Trail**: All actions recorded with:
  - User who performed the action
  - Timestamp (ISO format)
  - Action details (amounts, reasons, notes)
  - Status transitions
- **Validation Before Save**: All form data validated before API calls
- **Error Handling**: Try-catch blocks with user-friendly error messages

### User Experience Security
- **Confirmation Dialogs**: Modal confirmations for critical actions (fraud flagging, payment processing)
- **Visual Feedback**: Color-coded statuses prevent misinterpretation
- **Descriptive Messages**: Toast notifications explain what happened and next steps
- **Disabled Fields**: Amount field disabled when rejecting claims to prevent confusion
- **Progress Indicators**: Loading animations show system is processing (not frozen)

---

## 🎨 UI/UX Design Principles

### Color-Coded System
- **Blue (#3b82f6)**: Transaction Pending status - indicates in-progress payment processing
- **Green (#10b981)**: Success status - completed claims and successful transactions
- **Red (#dc2626)**: Rejected/Fraud status - denied claims and failed payments
- **Orange (#f97316)**: Fraud flags - suspicious activity alerts
- **Indigo (#4f46e5)**: Primary actions - main buttons and active states
- **Gray (#6b7280)**: Muted text and disabled elements

### Typography & Spacing
- **Small Headings**: 0.75rem, uppercase, primary color for section labels
- **Form Labels**: 0.85rem, font-weight 600 for readability
- **Body Text**: 0.9rem for comfortable reading
- **Consistent Padding**: 24px for cards, 12px for buttons, 10px for list items
- **Border Radius**: 12px for cards, 8px for buttons, 6px for info boxes

### Interactive Elements
- **Custom Checkboxes**: 
  - Size: 1.25rem for better visibility and touch targets
  - Primary color when checked
  - Focus states with shadow and scale transitions
  - Smooth 0.2s transitions for all state changes
- **Buttons**:
  - Primary: Green for approve/process actions
  - Danger: Red for reject/delete actions
  - Secondary: Gray for cancel/back actions
  - Hover effects with shadow enhancements
- **Status Badges**: 
  - Rounded pills with padding
  - Background colors matching status
  - White text for contrast
  - Inline display with icons

### Information Hierarchy
- **Process Summary**: Completion status with checkmarks at top
- **Claim Recap**: Key details in structured InfoRow components
- **Decision Section**: Highlighted with background color and border
- **Contextual Help**: Info boxes appear based on selected action (approve/reject)
- **Action Buttons**: Always visible at bottom with clear labels

### Responsive Behavior
- **Grid Layout**: Bootstrap Row/Col for automatic responsiveness
- **Form Groups**: Stack vertically on mobile, side-by-side on desktop
- **Table Overflow**: Horizontal scroll on small screens
- **Modal Sizing**: Adjusted for different viewport sizes
- **Button Text**: Icons + text on desktop, icons only on mobile (where applicable)

### Accessibility
- **Required Field Indicators**: Asterisks (*) next to labels
- **Error Messages**: Red text below fields, associated with inputs
- **Loading States**: Screen readers announce "Processing..." during delays
- **Color Contrast**: WCAG AA compliant text-to-background ratios
- **Focus Management**: Tab navigation follows logical flow

---

## 🧪 Testing the Application

### Test Claim Approval Workflow:
1. Login as **Admin** (`admin@claimwise.com`)
2. Navigate to **Admin Dashboard** → View pending claims
3. Click on any pending claim to open **Approval Workflow**
4. **Step 1 - Basic Details**: 
   - Review policy, policyholder, hospital, treatment details
   - Check all 3 required checkboxes (Policyholder Verified, Amount Verified, Date Verified)
   - Add notes if needed → Click "Next: Rule Checking"
5. **Step 2 - Rule Checking**: 
   - Click "🔍 Run Eligibility Check" button (mandatory)
   - Wait 5 seconds for processing animation
   - Review 7 validation results (all must pass)
   - Check all 3 required checkboxes
   - Click "Next: Documents"
6. **Step 3 - Document Verification**: 
   - Review all attached documents
   - Check all 3 required checkboxes (Medical Reports, Bills, Supporting Documents)
   - Click "Next: Final Review"
7. **Step 4 - Final Review**: 
   - **Option A - Approve**: Select "Approve & Forward to Payment" → Enter approved amount → Click "✓ Approve & Forward to Payment"
     - Claim status → "Transaction Pending"
     - Transaction created in Payout Dashboard
   - **Option B - Reject**: Select "Reject Claim" → Enter rejection reason (required) → Click "✗ Reject Claim"
     - Claim status → "Rejected" immediately
   - **Option C - Fraud**: Click "🚨 Flag for Fraud" → Enter fraud details → Submit
     - Claim status → "Rejected" with fraud flag

### Test Payment Processing:
1. In Admin portal, go to **Payouts Dashboard**
2. Find a claim with status "Transaction Pending"
3. Click **PROCESS** button
4. **Review payment details**:
   - View original claim amount
   - Edit payment amount if needed
   - Review bank account details
5. Click **Process Payment**:
   - Watch 5-second progress bar
   - UTR number generated automatically
   - Transaction status → "Success"
   - Claim status → "Success"
6. **OR** Click **REJECT** button:
   - Enter rejection reason
   - Transaction status → "Rejected"
   - Claim status → "Rejected"
   - Approved amount set to 0

### Test Conditional UI Elements:
1. Navigate to **Claims Dashboard**
2. Observe status badges:
   - Blue badge: "Transaction Pending"
   - Green badge: "Success"
   - Red badge: "Rejected"
   - Orange badge: "Fraud"
3. Verify button visibility:
   - "Review Claim" button only for "Pending" status
   - "View" button for all other statuses
4. Test filters: Pending, Transaction Pending, Success, Rejected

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

### ✅ Claim Approval Workflow Enhancements
- Implemented 4-step approval workflow with comprehensive validation
- Added required checkbox validations to all approval steps (Basic Details, Rule Checking, Document Verification)
- Custom checkbox styling with 1.25rem size, primary colors, and smooth transitions
- Mandatory 5-second eligibility check before proceeding (prevents bypass)
- Enhanced final review step with two clear options:
  - **Approve & Forward to Payment**: Enter amount → Transaction Pending status
  - **Reject Claim**: Enter reason → Rejected status immediately
- Added fraud detection with "Flag for Fraud" button and modal
- Implemented conditional button visibility (Review vs View based on status)

### ✅ Two-Step Payment Processing
- **Step 1 (Approval)**: Admin approves claim → Status: "Transaction Pending" → Transaction entry created
- **Step 2 (Payment)**: 
  - Process Payment: Editable amount field, UTR generation, 5-second progress animation
  - Reject Payment: Reason input, updates both transaction and claim status
- Both actions properly update database (allClaims + allTransactions)
- Complete audit trail with timestamps, amounts, UTR numbers, rejection reasons

### ✅ Status Management System
- **Pending**: Initial state after claim submission
- **Transaction Pending**: After approval, awaiting payment processing (blue badge)
- **Success**: Payment completed successfully (green badge)
- **Rejected**: Denied at approval or payment stage (red badge)
- **Fraud**: Flagged as fraudulent (orange badge, auto-rejected)
- Fixed fraud flagging bug: Now correctly sets `status: 'Rejected'` field (not `claimStatus`)
- All fraud claims in database cleaned and verified

### ✅ UI/UX Improvements
- Color-coded status badges across ClaimsDashboard and AdminClaimOverview
- Conditional rendering: "Review Claim" button only for Pending status
- Dynamic form validation with real-time error messages
- Info boxes explaining approval/rejection workflows in final step
- Dynamic submit button text and color based on selected action
- Enhanced toast notifications with descriptive messages
- Loading states and animations for better user feedback

### ✅ Form Validation & Data Integrity
- React Hook Form integration with conditional validation
- Required checkboxes prevent incomplete reviews
- Approval amount validation (must be > 0)
- Rejection reason required when rejecting claims
- Amount field disabled when rejection is selected
- Form submission blocked until eligibility check is run

### ✅ Database & API Integration
- Cleaned all existing fraud claims in db.json
- Transaction creation on approval with complete payout details
- Payment processing updates both transaction and claim records
- UTR number auto-generation for successful payments
- Complete audit trail: approved/rejected by, timestamps, amounts, reasons

---

## 🚧 Future Enhancements

- [ ] Add email notifications for claim status changes (Pending → Transaction Pending → Success/Rejected)
- [ ] Implement document OCR for automated data extraction from medical bills
- [ ] Build analytics dashboard with charts (Claims by Status, Monthly Trends, Payout Analytics)
- [ ] Add bulk claim processing capability for admins
- [ ] Create API integration with real payment gateways (Razorpay, PayU)
- [ ] Implement advanced fraud detection scoring system with ML
- [ ] Add role-based permissions (Super Admin, Claim Approver, Payment Processor, Viewer)
- [ ] Build claim notes and internal comments feature for collaboration
- [ ] Implement comprehensive audit log viewer for all admin actions
- [ ] Add claim resubmission workflow for rejected claims
- [ ] Create policyholder notification center with in-app alerts
- [ ] Build export functionality (Excel/PDF) for claims and transactions
- [ ] Add claim history timeline with all status changes
- [ ] Implement duplicate claim detection algorithm
- [ ] Add support for multiple payment methods (UPI, NEFT, RTGS, Cheque)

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

## 🧯 Error Handling & Minimal UX

ClaimWise uses a minimal, typography-first error experience:

- Global Error Boundary wraps the entire app to catch runtime errors
  - File: `src/components/common/ErrorBoundary.jsx`
  - Shows a friendly minimal screen with an Error Reference ID
  - Development mode reveals stack traces to speed debugging
- Route-level error elements
  - File: `src/router.jsx`
  - Many routes specify `errorElement: <ErrorBoundary><ErrorPage /></ErrorBoundary>`
- Minimal Error Page (404 / generic errors)
  - File: `src/components/common/ErrorPage.jsx`
  - Clean white background, clear headings, simple “Go Home” action
- Top-level integration
  - File: `src/App.jsx`
  - `<ErrorBoundary>` wraps `<RouterProvider>` via `<AuthProvider>`

This approach improves UX during failures without introducing heavy UI dependencies.

---

## 🧭 Routing & Error Boundaries

Routing layers:

- Global wrapper: `App.jsx` wraps the entire router with `ErrorBoundary`
- Route groups: Policyholder and Admin groups use `errorElement` fallbacks
- Child routes: Many child routes also include `errorElement` so errors are localized and surfaced gracefully

Benefits: consistent error UI, fast recovery paths, and dev-only diagnostics.

---

## 🧪 Component-by-Component Overview

### Policyholder
- `PolicyholderHomepage.jsx`: Portal layout with nested routes
- `dashboard/Dashboard.jsx`: Summary cards and quick actions
- `dashboard/Hero.jsx`: Pending claims count and used amount (uses centralized `CLAIMS.POLICYHOLDER(userId)` with case-insensitive status filtering)
- `claim-submission/ApplyClaimDashboard.jsx`: 5-step claim submission
- `claim-submission/steps/PatientIdentity.jsx`: Patient selection and identity
  - Individual policies auto-select the SELF member
  - `patients` array stores insured member numeric `id`
  - Relationship supports both `Self` and `SELF`
- `claims/ClaimsList.jsx`, `claims/ClaimOverview.jsx`: Listing and detail pages
- `transactions/TransactionsList.jsx`, `transactions/TransactionOverview.jsx`: Payout history
- `profile/Profile.jsx`: Tabbed profile (Personal, Policies, Nominees, Payout)
- `policy/PolicyOverview.jsx`: Detailed coverage, terms, exclusions

### Admin
- `AdminHomepage.jsx`: Admin layout and nested routes
- `dashboard/AdminDashboard.jsx`: Real-time stats and recent claims
- `claims/ClaimsDashboard.jsx`: Filterable queue (Pending, Transaction Pending, Success, Rejected, Fraud)
- `claims/AdminClaimOverview.jsx`: Robust patient name rendering with fallbacks
- `claims/ClaimApprovalWorkflow.jsx`: 4-step approval process
  - Steps: `BasicDetailsStep.jsx`, `RuleCheckingStep.jsx`, `DocumentVerificationStep.jsx`, `FinalReviewStep.jsx`
  - Final Review: Conditional validation (amount required only when approving; rejection requires reason only)
- `payouts/PayoutDashboard.jsx`: Payment processing
  - Approve/Reject flows use numeric transaction `id` (first fetch by `transactionId`, then PUT by numeric `id`)
- `policy/PolicyDashboard.jsx`, `policy/RuleCatalog.jsx`: Policy and rule management
- `analytics/OverallAnalyticsDashboard.jsx`, `fraud/FraudDashboard.jsx`: Insights and fraud flagging
- `AdminPolicyholderOverview.jsx`: Detailed user + policy views

### Common
- `Login.jsx`, `ForgotPassword.jsx`, `ResetPassword.jsx`, `UpdatePassword.jsx`
- `notifications/NotificationList.jsx`, `NotificationSettings.jsx`
- `HelpSupport.jsx`, `LegalInformation.jsx`
- `ErrorBoundary.jsx`, `ErrorPage.jsx`: Minimal error UX

---

## 🛠️ Scripts

- `npm run dev` → Start Vite dev server
- `npm run build` → Build production assets
- `npm run preview` → Preview production build
- `npx json-server --watch public/db.json --port 5000` → Start mock API server

---

## 🧷 Troubleshooting & Common Issues

- JSON Server not running
  - Symptom: Empty tables or fetch failures
  - Fix: `npx json-server --watch public/db.json --port 5000`
- Large bundle warnings
  - Symptom: Vite warns about chunks > 500kB
  - Fix: Optional code splitting via `manualChunks`; warnings are OK in dev
- Rejecting a claim prompts for amount
  - Cause: Amount min validation when decision is “reject”
  - Fix: Validation is conditional now; amount enforced only when approving
- Transaction approve/reject failing
  - Cause: Using string `transactionId` directly in PUT endpoints
  - Fix: Fetch transaction by `transactionId`, extract numeric `id`, use approve/reject on `{id}`
- Names showing as `N/A`
  - Fix: Admin views use enhanced helpers `getFullName()` and `getPatientDisplayName()`

---

## 📝 Recent Updates (February 2026)

### Error Handling & UX
- Introduced `ErrorBoundary.jsx` with hyper-minimal error UI
- Integrated `errorElement` in routes and wrapped `App.jsx` with ErrorBoundary
- Minimal `ErrorPage.jsx` replaces Bootstrap-based error screen

### Admin Workflow Fixes
- Final Review (Reject): Disabled amount validation when rejecting; only rejection reason required
- Payout Dashboard: Approve/Reject flows use numeric transaction `id` after lookup by `transactionId`

### Policyholder Improvements
- Patient Identity: `patients` now stores numeric insured member `id`; SELF member auto-selected for individual policies
- Relationship handling supports both “Self” and “SELF” uniformly
- Dashboard Hero: Correct claims and amounts using centralized policyholder claims endpoint with case-insensitive statuses

---

**Happy Coding! 🚀**