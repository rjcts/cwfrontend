# 🏥 ClaimWise - Automated Health Insurance Claim Processing System

The **ClaimWise** platform automates health insurance claim processing for providers. It digitizes claim submission, validates eligibility, manages multi-level approvals, and provides fraud detection analytics. The system significantly reduces manual intervention, accelerates claim settlement, and ensures compliance with regulatory standards. Built on a secure architecture, ClaimWise supports role-based access and integrates with payment systems for seamless payouts. 

---

## 🛠️ Tech Stack
| Category | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | `React.js` | Core UI library for building the application. |
| **Routing** | `React Router DOM` | Manages navigation and view changes. |
| **Styling** | `TailwindCSS` | Utility-first CSS framework for rapid styling. |
| **API Calls** | `Axios` | Promise-based HTTP client for data fetching. |
| **Build Tool** | `Vite` | Fast development environment and build setup. |
| **Icons** | `react-bootstrap-icons` | Component-based icon library. |

---

## 📦 Prerequisites

1.  **Git** installed
2.  **Node.js** (v18 or above recommended)
3.  **npm** (comes bundled with Node.js)

---

## 🚀 Setup & Development

1.  **Clone the repository:**
    ```bash
    git clone [https://github.com/rjcts/ClaimWise.git](https://github.com/rjcts/ClaimWise.git)
    cd ClaimWise
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Start the development server:**
    ```bash
    npm run dev
    ```
    The application will be available at: **[http://localhost:5173](http://localhost:5173)**

---

## 🗺️ Application Routes & Components

The application utilizes `react-router-dom` to manage navigation between the Public (unauthenticated), Policyholder, and Admin portals.

### 1. Public / Authentication Routes

These routes are accessible before login.

| Path | Component | Description |
| :--- | :--- | :--- |
| `/` | `Login` | Main login page for Policyholders and Admin. |
| `/register` | `RegistrationForm` | Policyholder account registration. |
| `/forgot-password` | `ForgotPassword` | Initiate password reset process. |
| `/reset-password` | `ResetPassword` | Finalize password reset using a token/link. |
| `/settings/change-password` | `UpdatePassword` | Generic route for changing an existing password. |
| `/settings/notifications` | `NotificationSettings` | Global notification preferences. |

### 2. Policyholder Portal (`/policyholder/*`)

These routes require policyholder authentication and are nested under the `<PolicyholderHomepage />` layout.

| Path | Component | Description |
| :--- | :--- | :--- |
| `/policyholder` | `Dashboard` (Index) | Main dashboard: Summary of policies, claims, and limits. |
| `/policyholder/profile` | `Profile` | View and edit personal and account details. |
| `/policyholder/change-password` | `UpdatePassword` | Update the current user's password. |
| `/policyholder/notifications` | `NotificationList` | View all system notifications and alerts. |
| `/policy/:policyId` | `PolicyOverview` | Detailed view of a specific policy (linked externally from the Policyholder menu). |

### 3. Admin Portal (`/admin/*`)

These routes require admin authentication and are nested under the `<AdminHomepage />` layout.

| Path | Component | Description |
| :--- | :--- | :--- |
| `/admin` | `AdminDashboard` (Index) | Central administration dashboard (KPIs, workflow queue). |
| `/admin/policyholder` | `PolicyholderDashboard` | Manage, search, and view all policyholders. |
| `/admin/policy` | `PolicyDashboard` | Manage and configure policy product definitions. |
| `/admin/claims` | `ClaimsDashboard` | Queue for processing new claims, approvals, and denials. |
| `/admin/payouts` | `PayoutDashboard` | Monitor and manage financial transactions and claim settlements. |

---

## 🤝 Contributing Guidelines (Private Project)

We’re working together on this project, so please follow these steps when contributing:

1.  **Clone the repository directly** (no fork needed):
    ```bash
    git clone [https://github.com/rjcts/ClaimWise.git](https://github.com/rjcts/ClaimWise.git)
    ```

2.  **Create a new branch** for your work:
    ```bash
    git checkout -b feature-name
    ```

3.  **Make your changes** and **Add & commit** them following [Conventional Commits] standard (e.g., `feat:`, `fix:`):
    ```bash
    git add .
    git commit -m "feat: add new component"
    ```

4.  **Push your branch** to the remote repository:
    ```bash
    git push origin feature-name
    ```

5.  **Open a Pull Request** (PR) to merge your branch into `main`.

6.  **Request a review** from another collaborator.

7.  **Link the Pull Request** to any related Issue for clarity.

8.  **Merge the Pull Request** once approved.

### Happy Coding!