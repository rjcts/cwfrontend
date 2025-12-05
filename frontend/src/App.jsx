
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import PolicyholderHomepage from './components/policyholder/PolicyholderHomepage.jsx';

import Dashboard from './components/policyholder/dashboard/Dashboard.jsx';
import Login from "./Components/common/Login.jsx";
import RegistrationForm from "./components/policyholder/registration/RegistrationPage.jsx"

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
    { path: "/policyholder", 
      element: <PolicyholderHomepage />,
      children: [
        { index: true, element: <Dashboard /> } 
      ]
     }
  ])

  return <RouterProvider router={router} />

  


}
export default App;

