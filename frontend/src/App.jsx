
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import PolicyholderHomepage from './components/policyholder/PolicyholderHomepage.jsx';

import Dashboard from './components/policyholder/dashboard/Dashboard.jsx';
import Login from "./components/common/Login.jsx";
import RegistrationForm from "./components/policyholder/registration/RegistrationPage.jsx"
import PolicyOverview from "./components/policyholder/policy/PolicyOverview.jsx";
import UpdatePassword from "./components/common/UpdatePassword.jsx";
import Profile from "./components/policyholder/profile/Profile.jsx";
import ForgotPassword from "./components/common/ForgotPassword.jsx";
import ResetPassword from "./components/common/ResetPassword.jsx";

function App() {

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
      path: "/change-password",
      element: <UpdatePassword />
    },
    {
      path: "/forgot-password",
      element: <ForgotPassword />
    },
    {
      path: "/reset-password",
      element: <ResetPassword />
    },
    { path: "/policyholder", 
      element: <PolicyholderHomepage />,
      children: [
        { index: true, element: <Dashboard /> },
        { path: "profile", element: <Profile /> }
      ]
     },
     {
      path: "/policy/:policyId",
      element: <PolicyOverview />
     }
  ])

  return <RouterProvider router={router} />

  


}
export default App;

