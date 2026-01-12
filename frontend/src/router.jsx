import { createBrowserRouter } from "react-router-dom";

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
import AnalyticsRouter from "./components/admin/analytics/AnalyticsRouter.jsx";
import AdminProfile from "./components/admin/profile/AdminProfile.jsx";
import HelpSupport from "./components/common/HelpSupport.jsx";
import LegalInformation from "./components/common/LegalInformation.jsx";

const router = createBrowserRouter([
    // public routes
    { path: "/", element: <Login /> },
    { path: "/register", element: <RegistrationForm /> },
    { path: "/forgot-password", element: <ForgotPassword /> },
    { path: "/reset-password", element: <ResetPassword /> },


    // policyholder routes
    {
        path: "/policyholder",
        element: <PolicyholderHomepage />,
        children: [
            { index: true, element: <Dashboard /> },
            { path: "profile", element: <Profile /> },
            { path: "settings/notifications", element: <NotificationSettings /> },
            { path: "settings/change-password", element: <UpdatePassword /> },
            { path: "notifications", element: <NotificationList /> },
            // { path: "policies", element: <PolicyDashboard /> }, 
            { path: "policies/:policyNumber", element: <PolicyOverview /> },
            { path: "claims", element: <ClaimOverview /> },
            { path: "claims/new/:policyNumber", element: <ApplyClaimDashboard /> },
            { path: "claims/:claimId", element: <ClaimOverview /> },
            { path: "transactions/:transactionId", element: <TransactionOverview /> },
            { path: "help", element: <HelpSupport /> },
            { path: "privacy-policy", element: <LegalInformation /> },
            { path: "legal", element: <LegalInformation /> },
        ]
    },

    // admin routes
    {
        path: "/admin",
        element: <AdminHomepage />,
        children: [
            { index: true, element: <AdminDashboard /> },
            { path: "profile", element: <AdminProfile /> },
            { path: "policyholders", element: <PolicyholderDashboard /> },
            { path: "policyholders/:policyholderId", element: <AdminPolicyholderOverview /> },
            { path: "policies", element: <PolicyDashboard /> },
            { path: "policies/rulecatalog", element: <RuleCatalog /> },
            { path: "claims", element: <ClaimsDashboard /> },
            { path: "claims/:claimId", element: <AdminClaimOverview /> },
            { path: "claims/:claimId/approve", element: <ClaimApprovalWorkflow /> },
            { path: "payouts", element: <PayoutDashboard /> },
            { path: "analytics", element: <AnalyticsRouter /> },
            { path: "settings/notifications", element: <NotificationSettings /> },
            { path: "settings/change-password", element: <UpdatePassword /> },
            { path: "notifications", element: <NotificationList /> },
            { path: "legal", element: <LegalInformation /> },
        ]
    },

    { path: "*", element: <ErrorPage /> }
]);

export default router;