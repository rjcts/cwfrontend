import { createBrowserRouter } from "react-router-dom";

import ErrorBoundary from "./components/common/ErrorBoundary.jsx";
import Login from "./components/common/Login.jsx";
import UpdatePassword from "./components/common/UpdatePassword.jsx";
import ForgotPassword from "./components/common/ForgotPassword.jsx";
import ResetPassword from "./components/common/ResetPassword.jsx";
import NotificationList from "./components/common/notifications/NotificationList.jsx";
import NotificationSettings from "./components/common/notifications/NotificationSettings.jsx";

import PolicyholderHomepage from './components/policyholder/PolicyholderHomepage.jsx';
import Dashboard from './components/policyholder/dashboard/Dashboard.jsx';
import RegistrationForm from "./components/policyholder/registration/RegistrationPage.jsx"
import Profile from "./components/policyholder/profile/Profile.jsx";

import PolicyOverview from "./components/policyholder/policy/PolicyOverview.jsx";
import ClaimOverview from "./components/policyholder/claims/ClaimOverview.jsx";
import TransactionOverview from "./components/policyholder/transactions/TransactionOverview.jsx";

import AdminDashboard from "./components/admin/dashboard/AdminDashboard.jsx";
import AdminHomepage from "./components/admin/AdminHomepage.jsx";
import PolicyholderDashboard from "./components/admin/policyholder/PolicyholderDashboard.jsx";
import PolicyDashboard from "./components/admin/policy/PolicyDashboard.jsx";
import RuleCatalog from "./components/admin/policy/RuleCatalog.jsx";
import ClaimsDashboard from "./components/admin/claims/ClaimsDashboard.jsx";
import ClaimApprovalWorkflow from "./components/admin/claims/ClaimApprovalWorkflow.jsx";
import PayoutDashboard from "./components/admin/payouts/PayoutDashboard.jsx";
import ErrorPage from "./components/common/ErrorPage.jsx";
import ApplyClaimDashboard from "./components/policyholder/claim-submission/ApplyClaimDashboard.jsx";
import AdminClaimOverview from "./components/admin/claims/AdminClaimOverview.jsx";
import AdminPolicyholderOverview from "./components/admin/policyholder/AdminPolicyholderOverview.jsx";
import FraudDashboard from "./components/admin/fraud/FraudDashboard.jsx";
import OverallAnalyticsDashboard from "./components/admin/analytics/OverallAnalyticsDashboard.jsx";
import AdminProfile from "./components/admin/profile/AdminProfile.jsx";
import HelpSupport from "./components/common/HelpSupport.jsx";
import LegalInformation from "./components/common/LegalInformation.jsx";

const router = createBrowserRouter([
    // public routes
    { path: "/", element: <Login />, errorElement: <ErrorBoundary><ErrorPage /></ErrorBoundary> },
    { path: "/register", element: <RegistrationForm />, errorElement: <ErrorBoundary><ErrorPage /></ErrorBoundary> },
    { path: "/forgot-password", element: <ForgotPassword />, errorElement: <ErrorBoundary><ErrorPage /></ErrorBoundary> },
    { path: "/reset-password", element: <ResetPassword />, errorElement: <ErrorBoundary><ErrorPage /></ErrorBoundary> },


    // policyholder routes
    {
        path: "/policyholder",
        element: <ErrorBoundary><PolicyholderHomepage /></ErrorBoundary>,
        errorElement: <ErrorBoundary><ErrorPage /></ErrorBoundary>,
        children: [
            { index: true, element: <Dashboard />, errorElement: <ErrorPage /> },
            { path: "profile", element: <Profile />, errorElement: <ErrorPage /> },
            { path: "settings/notifications", element: <NotificationSettings />, errorElement: <ErrorPage /> },
            { path: "settings/change-password", element: <UpdatePassword />, errorElement: <ErrorPage /> },
            { path: "notifications", element: <NotificationList />, errorElement: <ErrorPage /> },
            // { path: "policies", element: <PolicyDashboard /> }, 
            { path: "policies/:policyNumber", element: <PolicyOverview />, errorElement: <ErrorPage /> },
            { path: "claims", element: <ClaimOverview />, errorElement: <ErrorPage /> },
            { path: "claims/new/:policyNumber", element: <ApplyClaimDashboard />, errorElement: <ErrorPage /> },
            { path: "claims/:claimId", element: <ClaimOverview />, errorElement: <ErrorPage /> },
            { path: "transactions/:transactionId", element: <TransactionOverview />, errorElement: <ErrorPage /> },
            { path: "help", element: <HelpSupport />, errorElement: <ErrorPage /> },
            { path: "privacy-policy", element: <LegalInformation />, errorElement: <ErrorPage /> },
            { path: "legal", element: <LegalInformation />, errorElement: <ErrorPage /> },
        ]
    },

    // admin routes
    {
        path: "/admin",
        element: <ErrorBoundary><AdminHomepage /></ErrorBoundary>,
        errorElement: <ErrorBoundary><ErrorPage /></ErrorBoundary>,
        children: [
            { index: true, element: <AdminDashboard />, errorElement: <ErrorPage /> },
            { path: "profile", element: <AdminProfile />, errorElement: <ErrorPage /> },
            { path: "policyholders", element: <PolicyholderDashboard />, errorElement: <ErrorPage /> },
            { path: "policyholders/:policyholderId", element: <AdminPolicyholderOverview />, errorElement: <ErrorPage /> },
            { path: "policies", element: <PolicyDashboard />, errorElement: <ErrorPage /> },
            { path: "policies/rulecatalog", element: <RuleCatalog />, errorElement: <ErrorPage /> },
            { path: "claims", element: <ClaimsDashboard />, errorElement: <ErrorPage /> },
            { path: "claims/:claimId", element: <AdminClaimOverview />, errorElement: <ErrorPage /> },
            { path: "claims/:claimId/approve", element: <ClaimApprovalWorkflow />, errorElement: <ErrorPage /> },
            { path: "payouts", element: <PayoutDashboard />, errorElement: <ErrorPage /> },
            { path: "fraud", element: <FraudDashboard />, errorElement: <ErrorPage /> },
            { path: "analytics", element: <OverallAnalyticsDashboard />, errorElement: <ErrorPage /> },
            { path: "settings/notifications", element: <NotificationSettings />, errorElement: <ErrorPage /> },
            { path: "settings/change-password", element: <UpdatePassword />, errorElement: <ErrorPage /> },
            { path: "notifications", element: <NotificationList />, errorElement: <ErrorPage /> },
            { path: "legal", element: <LegalInformation />, errorElement: <ErrorPage /> },
        ]
    },

    { path: "*", element: <ErrorPage /> }
]);

export default router;