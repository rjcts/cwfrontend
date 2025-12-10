
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import PolicyholderHomepage from './components/policyholder/PolicyholderHomepage.jsx';

import Dashboard from './components/policyholder/dashboard/Dashboard.jsx';
import Login from "./components/common/Login.jsx";
import RegistrationForm from "./components/policyholder/registration/RegistrationPage.jsx"
import PolicyOverview from "./components/policyholder/policy/PolicyOverview.jsx";
import UpdatePassword from "./components/common/UpdatePassword.jsx";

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
    { path: "/policyholder", 
      element: <PolicyholderHomepage />,
      children: [
        { index: true, element: <Dashboard /> } 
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

