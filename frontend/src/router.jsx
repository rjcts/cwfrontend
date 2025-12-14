import { createBrowserRouter } from "react-router-dom";

import Login from "./components/common/Login.jsx";
import UpdatePassword from "./components/common/UpdatePassword.jsx";
import ForgotPassword from "./components/common/ForgotPassword.jsx";
import ResetPassword from "./components/common/ResetPassword.jsx";

import PolicyholderHomepage from './components/policyholder/PolicyholderHomepage.jsx';

import Dashboard from './components/policyholder/dashboard/Dashboard.jsx';
import RegistrationForm from "./components/policyholder/registration/RegistrationPage.jsx"
import Profile from "./components/policyholder/profile/Profile.jsx";

import PolicyOverview from "./components/policyholder/policy/PolicyOverview.jsx";
import NotificationList from "./components/common/notifications/NotificationList.jsx";
import NotificationSettings from "./components/common/notifications/NotificationSettings.jsx";


const router = createBrowserRouter([
    {
        path: "/",
        element: <Login />
    },
    {
        path: "/register",
        element: <RegistrationForm />
    },
    {
        path: "/forgot-password",
        element: <ForgotPassword />
    },
    {
        path: "/reset-password",
        element: <ResetPassword />
    },
    {   
        path: "/settings/change-password",
        element: <UpdatePassword />
    },
    {
        path: "/settings/notifications",
        element: <NotificationSettings />
    },
    {
        path: "/policyholder",
        element: <PolicyholderHomepage />,
        children: [
            { 
                index: true, 
                element: <Dashboard /> 
            },
            { 
                path: "profile", 
                element: <Profile /> 
            },
            {
                path: "change-password",
                element: <UpdatePassword />
            },
            {
                path: "notifications",
                element: <NotificationList />
            },
        ]
    },

    {
        path: "/policy/:policyId",
        element: <PolicyOverview />
    }
]);

export default router;